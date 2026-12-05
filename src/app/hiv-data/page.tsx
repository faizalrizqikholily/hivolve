import Image from "next/image";
import HivDataExplorer from "../../components/hiv-data-explorer";
import PageIntro from "../../components/page-intro";

export const metadata = {
  title: "HIV dalam Data",
  description: "Jelajahi estimasi HIV dari WHO Global Health Observatory dengan tren, tahun, dan rentang ketidakpastian.",
};

export default function HivDataPage() {
  return (
    <main>
      <PageIntro
        eyebrow="DATA PUBLIK · SUMBER RESMI WHO"
        title="Lihat gambaran. Pahami konteks."
        description="Jelajahi estimasi HIV lintas wilayah dan tahun—disajikan bersama definisi, sumber, dan rentang ketidakpastiannya."
      />
      <section className="container data-context-banner">
        <div>
          <p className="eyebrow">DATA DENGAN KONTEKS</p>
          <h2>Di balik setiap angka, ada kehidupan.</h2>
          <p>Statistik membantu menunjukkan kebutuhan layanan kesehatan. Angka ini adalah estimasi populasi—bukan label atau penilaian terhadap seseorang.</p>
        </div>
        <Image src="/illustrations/data-observatory.svg" alt="" width={640} height={360} priority />
      </section>
      <section className="container content-section data-page-content">
        <HivDataExplorer />
        <aside className="notice-callout">
          <span aria-hidden="true">i</span>
          <p>Data agregat tidak dapat digunakan untuk mendiagnosis atau memperkirakan status HIV seseorang. Tiap indikator dapat memiliki cakupan dan tahun pembaruan berbeda; baca definisi dan catatan sumber sebelum membandingkan.</p>
        </aside>
      </section>
    </main>
  );
}
