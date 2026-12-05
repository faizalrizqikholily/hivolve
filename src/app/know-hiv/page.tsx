import Link from "next/link";
import PageIntro from "../../components/page-intro";
import { articles } from "../../lib/content";

export const metadata = { title: "Kenali HIV", description: "Informasi dasar tentang HIV, penularan, pencegahan, tes, dan perawatan." };

export default function KnowHivPage() {
  return (
    <main>
      <PageIntro eyebrow="PUSAT EDUKASI" title="Kenali HIV, mulai dari dasar." description="Informasi yang jelas dan tidak menghakimi untuk membantu kita memahami HIV." />
      <section className="container content-section">
        <div className="topic-grid">
          {articles.map((article, index) => <Link className="topic-card" href={`/know-hiv/${article.slug}`} key={article.slug}>
            <span className={`topic-icon topic-icon-${index % 3}`} aria-hidden="true">{["✳", "↔", "♡"][index % 3]}</span>
            <span className="topic-meta">{article.category} · {article.readingTime} menit baca</span>
            <h2>{article.title}</h2><p>{article.description}</p><span className="card-link">Pelajari topik <span aria-hidden="true">→</span></span>
          </Link>)}
        </div>
        <aside className="notice-callout"><span aria-hidden="true">i</span><p>Konten ini untuk edukasi umum, bukan pengganti konsultasi tenaga kesehatan. Materi perlu ditinjau sebelum publikasi.</p></aside>
      </section>
    </main>
  );
}
