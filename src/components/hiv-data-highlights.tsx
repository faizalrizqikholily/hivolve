"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { z } from "zod";

const highlightsSchema = z.object({
  countryName: z.string(),
  source: z.string(),
  sourceUrl: z.string().url(),
  indicators: z.array(z.object({
    key: z.string(),
    title: z.string(),
    unit: z.enum(["people", "percent"]),
    values: z.array(z.object({
      year: z.number().int(),
      value: z.number(),
      low: z.number().nullable(),
      high: z.number().nullable(),
    })),
  })),
});

const highlightKeys = ["peopleLivingWithHiv", "newInfections", "hivRelatedDeaths", "artCoverage"];

function formatHighlight(value: number, unit: "people" | "percent") {
  const formatted = new Intl.NumberFormat("id-ID", {
    notation: unit === "people" ? "compact" : "standard",
    maximumFractionDigits: unit === "percent" ? 1 : 1,
  }).format(value);
  return unit === "percent" ? `${formatted}%` : formatted;
}

export default function HivDataHighlights() {
  const [data, setData] = useState<z.infer<typeof highlightsSchema> | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const response = await fetch("/api/hiv-data?country=GLOBAL", { signal: controller.signal });
        if (!response.ok) throw new Error("Data global belum tersedia.");
        const parsed = highlightsSchema.safeParse(await response.json());
        if (!parsed.success) throw new Error("Format data global tidak valid.");
        setData(parsed.data);
      } catch (reason) {
        if (reason instanceof DOMException && reason.name === "AbortError") return;
        setError(true);
      }
    }
    void load();
    return () => controller.abort();
  }, []);

  const metrics = data?.indicators.filter((indicator) => highlightKeys.includes(indicator.key)) ?? [];

  return (
    <section className="global-data-section">
      <div className="container global-data-layout">
        <div className="global-data-copy">
          <p className="eyebrow">GAMBARAN GLOBAL · ESTIMASI WHO</p>
          <h2>Memahami angka. Melihat manusia.</h2>
          <p>Data membantu kita memahami tantangan HIV—dan pentingnya akses yang setara terhadap pencegahan, tes, serta perawatan.</p>
          <Link className="text-link" href="/hiv-data">Jelajahi data per wilayah <span aria-hidden="true">↗</span></Link>
        </div>
        <div className="global-data-content">
          {metrics.length > 0 ? (
            <>
              <div className="global-data-grid">
                {metrics.map((metric) => {
                  const latest = metric.values[metric.values.length - 1];
                  return (
                    <article className="global-data-card" key={metric.key}>
                      <span>{metric.title}</span>
                      {latest ? (
                        <>
                          <strong>{formatHighlight(latest.value, metric.unit)}</strong>
                          <small>Estimasi {latest.year}</small>
                          {latest.low !== null && latest.high !== null && (
                            <small className="global-data-range">
                              Rentang: {formatHighlight(latest.low, metric.unit)}–{formatHighlight(latest.high, metric.unit)}
                            </small>
                          )}
                        </>
                      ) : <strong className="global-data-missing">Belum tersedia</strong>}
                    </article>
                  );
                })}
              </div>
              <p className="global-data-source">Sumber: <a href={data?.sourceUrl} target="_blank" rel="noreferrer">{data?.source}</a>. Estimasi dapat diperbarui saat data baru tersedia.</p>
            </>
          ) : error ? (
            <div className="global-data-status" role="status">Ringkasan data global sementara tidak tersedia. Buka dashboard untuk mencoba kembali.</div>
          ) : (
            <div className="global-data-status" role="status">Memuat estimasi terbaru dari WHO…</div>
          )}
        </div>
      </div>
    </section>
  );
}
