import { NextResponse } from "next/server";
import { z } from "zod";
import {
  hivAreas,
  hivIndicatorDefinitions,
  whoGhoApiUrl,
  whoGhoSourceUrl,
  type HivAreaCode,
  type HivDataPoint,
  type HivIndicatorDefinition,
  type HivIndicatorSeries,
} from "../../../lib/hiv-data";

const numberLikeSchema = z.union([z.number(), z.string()]);
const ghoResponseSchema = z.object({
  value: z.array(z.object({
    TimeDim: numberLikeSchema,
    NumericValue: numberLikeSchema.nullable(),
    Low: numberLikeSchema.nullable().optional(),
    High: numberLikeSchema.nullable().optional(),
  }).passthrough()),
});

function toFiniteNumber(value: number | string | null | undefined): number | null {
  if (value === null || value === undefined) return null;
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

function toDataPoints(records: z.infer<typeof ghoResponseSchema>["value"]): HivDataPoint[] {
  return records
    .map((record) => {
      const year = toFiniteNumber(record.TimeDim);
      const value = toFiniteNumber(record.NumericValue);
      if (year === null || value === null || !Number.isInteger(year)) return null;
      return {
        year,
        value,
        low: toFiniteNumber(record.Low),
        high: toFiniteNumber(record.High),
      };
    })
    .filter((point): point is HivDataPoint => point !== null)
    .sort((a, b) => a.year - b.year);
}

async function loadIndicator(
  area: HivAreaCode,
  definition: HivIndicatorDefinition,
): Promise<HivIndicatorSeries> {
  const url = new URL(`${whoGhoApiUrl}/${definition.code}`);
  url.searchParams.set("$filter", `SpatialDim eq '${area}'`);

  let response: Response;
  try {
    response = await fetch(url, {
      next: { revalidate: 86400 },
      signal: AbortSignal.timeout(12000),
    });
  } catch (reason) {
    const message = reason instanceof Error && reason.name === "TimeoutError"
      ? "WHO GHO terlalu lama merespons."
      : "WHO GHO tidak dapat dijangkau.";
    return { ...definition, values: [], error: message };
  }

  if (!response.ok) {
    return {
      ...definition,
      values: [],
      error: `WHO GHO merespons dengan status ${response.status}.`,
    };
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return { ...definition, values: [], error: "Respons WHO GHO bukan JSON yang valid." };
  }

  const parsed = ghoResponseSchema.safeParse(payload);
  if (!parsed.success) {
    return { ...definition, values: [], error: "Format indikator dari WHO GHO berubah." };
  }

  return { ...definition, values: toDataPoints(parsed.data.value) };
}

export async function GET(request: Request) {
  const requestedArea = new URL(request.url).searchParams.get("country") ?? "IDN";
  const area = Object.keys(hivAreas).find((key): key is HivAreaCode => key === requestedArea);
  if (!area) {
    return NextResponse.json({ error: "Wilayah yang dipilih belum didukung." }, { status: 400 });
  }

  const indicators = await Promise.all(
    hivIndicatorDefinitions.map((definition) => loadIndicator(area, definition)),
  );
  const warnings = indicators.flatMap((indicator) =>
    indicator.error ? [`${indicator.title}: ${indicator.error}`] : [],
  );

  if (indicators.every((indicator) => indicator.error)) {
    return NextResponse.json({
      error: "Data HIV dari WHO GHO belum dapat dimuat.",
      details: warnings,
    }, { status: 502 });
  }

  return NextResponse.json({
    country: area,
    countryName: hivAreas[area],
    source: "World Health Organization — Global Health Observatory",
    sourceUrl: whoGhoSourceUrl,
    retrievedAt: new Date().toISOString(),
    indicators,
    warnings,
  });
}
