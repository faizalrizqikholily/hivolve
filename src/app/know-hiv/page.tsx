import PageIntro from "../../components/page-intro";
import KnowHivExplorer from "../../components/know-hiv-explorer";
import { articles } from "../../lib/content";

export const metadata = {
  title: "Kenali HIV",
  description: "Panduan singkat tentang HIV: penularan, pencegahan, tes, ARV, dan dukungan.",
};

export default function KnowHivPage() {
  return (
    <main>
      <PageIntro
        eyebrow={`PUSAT EDUKASI · ${articles.length} PANDUAN`}
        title="Pilih topik. Dapatkan intinya."
        description="Penjelasan ringan dengan poin penting, ilustrasi, dan sumber yang bisa dibuka."
      />
      <section className="container content-section education-section">
        <KnowHivExplorer />
      </section>
    </main>
  );
}
