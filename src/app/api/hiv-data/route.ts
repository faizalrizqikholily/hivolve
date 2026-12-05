import { NextResponse } from "next/server";

const countries = {
  IDN: "Indonesia",
  WLD: "Dunia",
} as const;

export async function GET(request: Request) {
  const country = new URL(request.url).searchParams.get("country") ?? "IDN";
  if (!(country in countries)) {
    return NextResponse.json({ error: "Negara atau wilayah tidak didukung." }, { status: 400 });
  }

  const sourceUrl = `https://api.worldbank.org/v2/country/${country}/indicator/SH.DYN.AIDS.ZS?format=json&per_page=100`;
  let response: Response;
  try {
    response = await fetch(sourceUrl, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(10000) });
  } catch (reason) {
    if (reason instanceof Error && reason.name === "TimeoutError") {
      return NextResponse.json({ error: "Sumber data terlalu lama merespons. Coba lagi nanti." }, { status: 504 });
    }
    return NextResponse.json({ error: "Sumber data tidak dapat dijangkau. Coba lagi nanti." }, { status: 502 });
  }
  if (!response.ok) {
    return NextResponse.json({ error: `Sumber data merespons dengan status ${response.status}.` }, { status: 502 });
  }

  let payload: unknown;
  try {
    payload = await response.json();
  } catch {
    return NextResponse.json({ error: "Format data dari sumber tidak dapat dibaca." }, { status: 502 });
  }
  if (!Array.isArray(payload) || !Array.isArray(payload[1])) {
    return NextResponse.json({ error: "Sumber belum menyediakan data untuk indikator ini." }, { status: 502 });
  }

  const values = payload[1]
    .filter((record: unknown): record is { date: string; value: number } =>
      typeof record === "object" && record !== null &&
      "date" in record && typeof record.date === "string" &&
      "value" in record && typeof record.value === "number")
    .map((record) => ({ year: Number(record.date), value: record.value }))
    .filter((record: { year: number; value: number }) => Number.isInteger(record.year))
    .sort((a: { year: number }, b: { year: number }) => a.year - b.year);

  return NextResponse.json({
    country,
    countryName: countries[country as keyof typeof countries],
    indicator: "HIV prevalence among adults ages 15–49 (% of population ages 15–49)",
    indicatorCode: "SH.DYN.AIDS.ZS",
    source: "World Bank — World Development Indicators",
    sourceUrl: "https://data.worldbank.org/indicator/SH.DYN.AIDS.ZS",
    retrievedAt: new Date().toISOString(),
    values,
  });
}
