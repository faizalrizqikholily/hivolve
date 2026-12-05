export const whoGhoApiUrl = "https://ghoapi.azureedge.net/api";
export const whoGhoSourceUrl = "https://www.who.int/data/gho";

export const hivAreas = {
  IDN: "Indonesia",
  GLOBAL: "Dunia",
  MYS: "Malaysia",
  THA: "Thailand",
  PHL: "Filipina",
  VNM: "Vietnam",
} as const;

export type HivAreaCode = keyof typeof hivAreas;

export const hivIndicatorDefinitions = [
  {
    key: "peopleLivingWithHiv",
    code: "HIV_0000000001",
    title: "Orang yang hidup dengan HIV",
    description: "Estimasi jumlah orang yang hidup dengan HIV pada tahun tersebut.",
    unit: "people",
    unitLabel: "orang",
  },
  {
    key: "newInfections",
    code: "HIV_0000000026",
    title: "Infeksi HIV baru",
    description: "Estimasi infeksi baru selama tahun tersebut, bukan jumlah diagnosis baru.",
    unit: "people",
    unitLabel: "orang per tahun",
  },
  {
    key: "hivRelatedDeaths",
    code: "HIV_0000000006",
    title: "Kematian terkait HIV",
    description: "Estimasi kematian terkait HIV selama tahun tersebut.",
    unit: "people",
    unitLabel: "orang per tahun",
  },
  {
    key: "artCoverage",
    code: "HIV_ARTCOVERAGE",
    title: "Cakupan terapi ARV",
    description: "Estimasi persentase orang yang hidup dengan HIV dan menerima terapi antiretroviral.",
    unit: "percent",
    unitLabel: "% dari orang yang hidup dengan HIV",
  },
  {
    key: "adultPrevalence",
    code: "MDG_0000000029",
    title: "Prevalensi HIV usia 15–49",
    description: "Estimasi proporsi orang dewasa usia 15–49 tahun yang hidup dengan HIV.",
    unit: "percent",
    unitLabel: "% populasi usia 15–49",
  },
] as const;

export type HivIndicatorDefinition = (typeof hivIndicatorDefinitions)[number];
export type HivIndicatorKey = HivIndicatorDefinition["key"];

export type HivDataPoint = {
  year: number;
  value: number;
  low: number | null;
  high: number | null;
};

export type HivIndicatorSeries = HivIndicatorDefinition & {
  values: HivDataPoint[];
  error?: string;
};

export type HivDataResponse = {
  country: HivAreaCode;
  countryName: string;
  source: string;
  sourceUrl: string;
  retrievedAt: string;
  indicators: HivIndicatorSeries[];
  warnings: string[];
};
