"use client";

import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { hivAreas } from "../lib/hiv-data";

const areaCodeSchema = z.enum(["IDN", "GLOBAL", "MYS", "THA", "PHL", "VNM"]);
const responseSchema = z.object({
  country: areaCodeSchema,
  countryName: z.string(),
  source: z.string(),
  sourceUrl: z.string().url(),
  retrievedAt: z.string(),
  indicators: z.array(z.object({
    key: z.string(),
    code: z.string(),
    title: z.string(),
    description: z.string(),
    unit: z.enum(["people", "percent"]),
    unitLabel: z.string(),
    values: z.array(z.object({
      year: z.number().int(),
      value: z.number(),
      low: z.number().nullable(),
      high: z.number().nullable(),
    })),
    error: z.string().optional(),
  })),
  warnings: z.array(z.string()),
});

type DashboardData = z.infer<typeof responseSchema>;
type Metric = DashboardData["indicators"][number];
type Range = "5" | "10" | "all";

const rangeOptions: { value: Range; label: string }[] = [
  { value: "5", label: "5 tahun terakhir" },
  { value: "10", label: "10 tahun terakhir" },
  { value: "all", label: "Semua tahun tersedia" },
];

function formatValue(value: number, unit: Metric["unit"], compact = false) {
  const formatted = new Intl.NumberFormat("id-ID", {
    notation: compact && unit === "people" ? "compact" : "standard",
    maximumFractionDigits: unit === "percent" ? 1 : compact ? 1 : 0,
  }).format(value);
  return unit === "percent" ? `${formatted}%` : formatted;
}

function getChartData(points: Metric["values"]) {
  if (points.length === 0) return null;

  const width = 960;
  const height = 340;
  const left = 78;
  const right = 920;
  const top = 24;
  const bottom = 278;
  const maxValue = Math.max(...points.map((point) => point.high ?? point.value), 0);
  const maxScale = maxValue > 0 ? maxValue * 1.12 : 1;
  const x = (index: number) => points.length === 1
    ? (left + right) / 2
    : left + (index / (points.length - 1)) * (right - left);
  const y = (value: number) => bottom - (value / maxScale) * (bottom - top);
  const coordinates = points.map((point, index) => ({
    ...point,
    x: x(index),
    y: y(point.value),
    lowY: y(point.low ?? point.value),
    highY: y(point.high ?? point.value),
  }));
  const line = coordinates.map((point, index) =>
    `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`,
  ).join(" ");
  const confidenceArea = [
    ...coordinates.map((point) => `${point.x},${point.highY}`),
    ...coordinates.slice().reverse().map((point) => `${point.x},${point.lowY}`),
  ].join(" ");
  const ticks = Array.from({ length: 5 }, (_, index) => {
    const value = maxScale * (1 - index / 4);
    return { value, y: y(value) };
  });
  const labelIndexes = new Set([0, Math.floor((points.length - 1) / 2), points.length - 1]);

  return { width, height, left, right, top, bottom, coordinates, line, confidenceArea, ticks, labelIndexes };
}

export default function HivDataExplorer() {
  const [country, setCountry] = useState<z.infer<typeof areaCodeSchema>>("IDN");
  const [range, setRange] = useState<Range>("all");
  const [selectedKey, setSelectedKey] = useState("peopleLivingWithHiv");
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [retryKey, setRetryKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      setLoading(true);
      setError("");
      setData(null);
      try {
        const response = await fetch(`/api/hiv-data?country=${encodeURIComponent(country)}`, {
          signal: controller.signal,
        });
        const payload: unknown = await response.json();

        if (!response.ok) {
          const message = typeof payload === "object" && payload !== null &&
            "error" in payload && typeof payload.error === "string"
            ? payload.error
            : "Data belum dapat dimuat.";
          throw new Error(message);
        }

        const parsed = responseSchema.safeParse(payload);
        if (!parsed.success) throw new Error("Format data yang diterima tidak valid.");
        setData(parsed.data);
      } catch (reason) {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
        setError(reason instanceof Error ? reason.message : "Terjadi kesalahan saat memuat data.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    void load();
    return () => controller.abort();
  }, [country, retryKey]);

  const selected = data?.indicators.find((indicator) => indicator.key === selectedKey) ??
    data?.indicators.find((indicator) => indicator.values.length > 0);
  const points = useMemo(() => {
    if (!selected) return [];
    if (range === "all") return selected.values;
    return selected.values.slice(-Number(range));
  }, [range, selected]);
  const latest = selected?.values[selected.values.length - 1];
  const chart = useMemo(() => getChartData(points), [points]);

  return (
    <div className="data-dashboard">
      <div className="data-dashboard-controls">
        <label>
          <span>Wilayah</span>
          <select
            value={country}
            onChange={(event) => {
              const nextArea = areaCodeSchema.safeParse(event.target.value);
              if (nextArea.success) setCountry(nextArea.data);
            }}
          >
            {Object.entries(hivAreas).map(([code, name]) => (
              <option value={code} key={code}>{name}</option>
            ))}
          </select>
        </label>
        <p>Estimasi resmi terbaru yang tersedia; setiap indikator bisa memiliki tahun pembaruan berbeda.</p>
        {data && <span className="data-loaded-at">Diperiksa {new Date(data.retrievedAt).toLocaleDateString("id-ID")}</span>}
      </div>

      {loading && (
        <div className="data-state data-loading" role="status">
          <span className="loading-dot" />
          <div><strong>Mengambil data dari WHO</strong><p>Memuat estimasi dan rentang ketidakpastian untuk {hivAreas[country]}.</p></div>
        </div>
      )}

      {!loading && error && (
        <div className="data-state data-error" role="alert">
          <strong>Data belum dapat dimuat.</strong>
          <p>{error}</p>
          <button className="text-button" type="button" onClick={() => setRetryKey((value) => value + 1)}>Coba lagi</button>
        </div>
      )}

      {!loading && data && (
        <>
          {data.warnings.length > 0 && (
            <div className="data-warning" role="status">
              <strong>Beberapa indikator tidak tersedia.</strong>
              <ul>{data.warnings.map((warning) => <li key={warning}>{warning}</li>)}</ul>
            </div>
          )}

          <div className="data-metric-grid" aria-label="Pilih indikator untuk melihat trennya">
            {data.indicators.map((indicator) => {
              const latestValue = indicator.values[indicator.values.length - 1];
              const active = selected?.key === indicator.key;
              return (
                <button
                  className={`data-metric-card ${active ? "data-metric-active" : ""}`}
                  type="button"
                  key={indicator.key}
                  aria-pressed={active}
                  disabled={indicator.values.length === 0}
                  onClick={() => setSelectedKey(indicator.key)}
                >
                  <span className="data-metric-label">{indicator.title}</span>
                  {latestValue ? (
                    <>
                      <strong>{formatValue(latestValue.value, indicator.unit, true)}</strong>
                      <span className="data-metric-year">Estimasi {latestValue.year}</span>
                    </>
                  ) : (
                    <span className="data-metric-unavailable">Belum tersedia</span>
                  )}
                  <span className="data-metric-arrow" aria-hidden="true">↗</span>
                </button>
              );
            })}
          </div>

          {selected && latest && chart ? (
            <section className="data-chart-panel" aria-labelledby="data-chart-title">
              <div className="data-chart-header">
                <div>
                  <span className="data-section-kicker">TREN HISTORIS · {data.countryName.toUpperCase()}</span>
                  <h2 id="data-chart-title">{selected.title}</h2>
                  <p>{selected.description}</p>
                </div>
                <label className="data-range-select">
                  <span>Rentang</span>
                  <select value={range} onChange={(event) => setRange(event.target.value as Range)}>
                    {rangeOptions.map((option) => <option value={option.value} key={option.value}>{option.label}</option>)}
                  </select>
                </label>
              </div>

              <div className="data-latest-strip">
                <div><span>Estimasi terbaru</span><strong>{formatValue(latest.value, selected.unit)}</strong></div>
                <div><span>Tahun data</span><strong>{latest.year}</strong></div>
                {latest.low !== null && latest.high !== null && (
                  <div><span>Rentang estimasi WHO</span><strong>{formatValue(latest.low, selected.unit)}–{formatValue(latest.high, selected.unit)}</strong></div>
                )}
              </div>

              <div className="data-chart-scroll">
                <svg
                  className="data-chart-svg"
                  viewBox={`0 0 ${chart.width} ${chart.height}`}
                  role="img"
                  aria-label={`Grafik ${selected.title} di ${data.countryName} dari tahun ${points[0].year} sampai ${points[points.length - 1].year}`}
                >
                  {chart.ticks.map((tick) => (
                    <g key={tick.value}>
                      <line x1={chart.left} x2={chart.right} y1={tick.y} y2={tick.y} className="data-chart-gridline" />
                      <text x={chart.left - 13} y={tick.y + 4} textAnchor="end" className="data-chart-axis-label">
                        {formatValue(tick.value, selected.unit, true)}
                      </text>
                    </g>
                  ))}
                  {chart.confidenceArea && <polygon points={chart.confidenceArea} className="data-chart-confidence" />}
                  <path d={chart.line} className="data-chart-line" />
                  {chart.coordinates.map((point) => (
                    <circle key={point.year} cx={point.x} cy={point.y} r="4" className="data-chart-point">
                      <title>{`${point.year}: ${formatValue(point.value, selected.unit)}${point.low !== null && point.high !== null ? ` (rentang ${formatValue(point.low, selected.unit)}–${formatValue(point.high, selected.unit)})` : ""}`}</title>
                    </circle>
                  ))}
                  {chart.coordinates.map((point, index) => chart.labelIndexes.has(index) && (
                    <text key={`year-${point.year}`} x={point.x} y={chart.bottom + 27} textAnchor="middle" className="data-chart-year">
                      {point.year}
                    </text>
                  ))}
                </svg>
              </div>

              <div className="data-chart-legend">
                <span><i /> Estimasi utama</span>
                <span><i className="data-legend-band" /> Rentang estimasi rendah–tinggi WHO, bila tersedia</span>
              </div>
              <p className="data-chart-source">
                Kode indikator: <code>{selected.code}</code> · Satuan: {selected.unitLabel}
              </p>
            </section>
          ) : !loading && !error ? (
            <div className="data-state">
              <strong>Belum ada data untuk ditampilkan.</strong>
              <p>Pilih wilayah lain atau coba kembali nanti. Nilai yang tidak tersedia tidak diperkirakan.</p>
            </div>
          ) : null}

          <details className="data-methodology">
            <summary><span>Tentang sumber dan cara membaca data</span><span aria-hidden="true">＋</span></summary>
            <div>
              <p>Angka berasal dari WHO Global Health Observatory dan disajikan sebagai estimasi tahunan. Rentang rendah–tinggi menunjukkan ketidakpastian estimasi, bukan batas jumlah kasus yang pasti.</p>
              <p>“Infeksi baru” adalah estimasi infeksi yang terjadi pada tahun tersebut, bukan jumlah hasil tes positif atau diagnosis yang dilaporkan. Indikator yang berbeda tidak boleh dijumlahkan atau dibandingkan tanpa memperhatikan definisi dan satuannya.</p>
              <p>Sumber: <a href={data.sourceUrl} target="_blank" rel="noreferrer">{data.source} ↗</a>. Data diperiksa pada {new Date(data.retrievedAt).toLocaleString("id-ID")}.</p>
            </div>
          </details>
        </>
      )}
    </div>
  );
}
