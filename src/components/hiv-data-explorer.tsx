"use client";

import { useEffect, useMemo, useState } from "react";
import { z } from "zod";

type DataPoint = { year: number; value: number };
type DataResponse = {
  country: string;
  countryName: string;
  indicator: string;
  indicatorCode: string;
  source: string;
  sourceUrl: string;
  retrievedAt: string;
  values: DataPoint[];
};

const dataResponseSchema = z.object({
  country: z.string(),
  countryName: z.string(),
  indicator: z.string(),
  indicatorCode: z.string(),
  source: z.string(),
  sourceUrl: z.string().url(),
  retrievedAt: z.string(),
  values: z.array(z.object({ year: z.number().int(), value: z.number() })),
});

export default function HivDataExplorer() {
  const [country, setCountry] = useState("IDN");
  const [range, setRange] = useState("all");
  const [data, setData] = useState<DataResponse | null>(null);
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
        const response = await fetch(`/api/hiv-data?country=${country}`, { signal: controller.signal });
        const payload: unknown = await response.json();
        if (!response.ok) {
          const message = typeof payload === "object" && payload !== null && "error" in payload && typeof payload.error === "string"
            ? payload.error
            : "Data belum dapat dimuat.";
          throw new Error(message);
        }
        const parsed = dataResponseSchema.safeParse(payload);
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

  const points = useMemo(() => {
    if (!data) return [];
    const count = range === "10" ? 10 : range === "20" ? 20 : data.values.length;
    return data.values.slice(-count);
  }, [data, range]);
  const latest = points[points.length - 1];
  const coordinates = points.map((point, index) => {
    const max = Math.max(...points.map((item) => item.value), 0.01);
    const min = Math.min(...points.map((item) => item.value), 0);
    const spread = max - min || 1;
    return { x: points.length === 1 ? 400 : 46 + (index / (points.length - 1)) * 708, y: 244 - ((point.value - min) / spread) * 195, ...point };
  });
  const line = coordinates.map((point, index) => `${index === 0 ? "M" : "L"} ${point.x} ${point.y}`).join(" ");

  return (
    <div className="data-explorer">
      <div className="data-controls">
        <label>Wilayah<select value={country} onChange={(event) => setCountry(event.target.value)}><option value="IDN">Indonesia</option><option value="WLD">Dunia</option></select></label>
        <label>Rentang data<select value={range} onChange={(event) => setRange(event.target.value)}><option value="10">10 tahun terakhir tersedia</option><option value="20">20 tahun terakhir tersedia</option><option value="all">Semua tahun tersedia</option></select></label>
      </div>
      {loading && <div className="data-state" role="status"><span className="loading-dot" /> Mengambil data dari World Bank…</div>}
      {!loading && error && <div className="data-state data-error" role="alert"><strong>Data belum dapat dimuat.</strong><p>{error}</p><button className="text-button" type="button" onClick={() => setRetryKey((value) => value + 1)}>Coba lagi</button></div>}
      {!loading && !error && data && points.length === 0 && <div className="data-state"><strong>Data belum tersedia.</strong><p>Sumber tidak menyediakan nilai untuk wilayah atau rentang yang dipilih. Tidak ada angka yang diperkirakan atau dibuat.</p></div>}
      {!loading && !error && data && points.length > 0 && <>
        <div className="metric-row"><div className="metric-card"><span>ESTIMASI TERBARU · {data.countryName.toUpperCase()}</span><strong>{latest?.value.toLocaleString("id-ID", { maximumFractionDigits: 2 })}<small>%</small></strong><p>Tahun {latest?.year}</p></div><div className="metric-explainer"><span className="metric-badge">INDIKATOR WORLD BANK</span><h2>Prevalensi HIV pada orang dewasa usia 15–49 tahun.</h2><p>Nilai adalah estimasi indikator resmi. Definisi dan cakupan dapat berubah sesuai pembaruan sumber.</p></div></div>
        <div className="chart-card">
          <div className="chart-heading"><div><span className="eyebrow">TREN HISTORIS</span><h2>{data.countryName}</h2></div><span className="chart-unit">% populasi usia 15–49</span></div>
          <div className="chart-scroll"><svg className="data-chart" viewBox="0 0 800 300" role="img" aria-label={`Grafik tren ${data.indicator} untuk ${data.countryName}`}>
            {[50, 100, 150, 200, 245].map((y) => <line key={y} x1="46" x2="754" y1={y} y2={y} className="chart-gridline" />)}
            {line && <path d={line} className="chart-line" />}
            {coordinates.map((point) => <circle key={point.year} cx={point.x} cy={point.y} r="3.5" className="chart-point"><title>{point.year}: {point.value}%</title></circle>)}
            {coordinates.filter((_, index) => index === 0 || index === coordinates.length - 1 || index % Math.ceil(coordinates.length / 5) === 0).map((point) => <text key={`label-${point.year}`} x={point.x} y="276" textAnchor="middle" className="chart-label">{point.year}</text>)}
          </svg></div>
          <details className="table-details"><summary>Lihat data dalam tabel <span aria-hidden="true">＋</span></summary><div className="table-scroll"><table><caption>{data.indicator} — {data.countryName}</caption><thead><tr><th scope="col">Tahun</th><th scope="col">Nilai (%)</th><th scope="col">Indikator</th></tr></thead><tbody>{points.slice().reverse().map((point) => <tr key={point.year}><td>{point.year}</td><td>{point.value.toLocaleString("id-ID", { maximumFractionDigits: 3 })}</td><td>{data.indicatorCode}</td></tr>)}</tbody></table></div></details>
          <p className="source-note">Sumber: <a href={data.sourceUrl} target="_blank" rel="noreferrer">{data.source} ↗</a> · Diambil {new Date(data.retrievedAt).toLocaleString("id-ID")}. Estimasi dapat direvisi oleh organisasi sumber.</p>
        </div>
      </>}
    </div>
  );
}
