import HivDataExplorer from "../../components/hiv-data-explorer";
import PageIntro from "../../components/page-intro";

export const metadata = { title: "HIV dalam Data", description: "Jelajahi indikator HIV dari sumber World Bank dengan transparansi sumber dan aksesibilitas." };

export default function HivDataPage() {
  return <main><PageIntro eyebrow="DATA PUBLIK · SUMBER RESMI" title="HIV dalam data." description="Jelajahi estimasi prevalensi HIV dan sumber aslinya. Angka hanya ditampilkan jika tersedia dari sumber resmi." /><section className="container content-section"><HivDataExplorer /><aside className="notice-callout"><span aria-hidden="true">i</span><p>Indikator: prevalensi HIV pada orang dewasa usia 15–49 tahun. Negara dan wilayah tidak selalu memiliki data untuk tahun yang sama. Jangan membandingkan seri yang berbeda seolah setara.</p></aside></section></main>;
}
