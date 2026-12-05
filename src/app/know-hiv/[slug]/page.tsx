import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import PageIntro from "../../../components/page-intro";
import { articles } from "../../../lib/content";

export function generateStaticParams() {
  return articles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  return article ? { title: article.title, description: article.description } : {};
}

export default async function ArticlePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const article = articles.find((item) => item.slug === slug);
  if (!article) notFound();

  return (
    <main>
      <PageIntro eyebrow={`${article.category} · ${article.readingTime} MENIT BACA`} title={article.title} description={article.description} breadcrumb={[{ label: "Beranda", href: "/" }, { label: "Kenali HIV", href: "/know-hiv" }]} />
      <article className="container article-content">
        <aside className="article-side">
          <strong>Di halaman ini</strong>
          <nav aria-label="Daftar isi">{article.sections.map((section, index) => <a href={`#section-${index + 1}`} key={section.heading}>{section.heading}</a>)}</nav>
          <p>Terakhir ditinjau<br /><strong>{article.lastReviewed}</strong></p>
        </aside>
        <div className="article-body">
          <div className="article-illustration"><Image src={article.illustration} alt="" fill sizes="(max-width: 720px) 100vw, 720px" priority /></div>
          <div className="notice-callout"><span aria-hidden="true">i</span><p>{article.reviewStatus}. Informasi ini bersifat edukasi umum, bukan pengganti konsultasi tenaga kesehatan.</p></div>
          {article.sections.map((section, index) => <section id={`section-${index + 1}`} key={section.heading}><h2>{section.heading}</h2>{section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}</section>)}
          <div className="article-sources"><h2>Sumber tepercaya</h2><ul>{article.references.map((reference) => <li key={reference.url}><a href={reference.url} target="_blank" rel="noreferrer">{reference.label} <span aria-hidden="true">↗</span></a></li>)}</ul></div>
          <Link className="text-link" href="/know-hiv">← Kembali ke semua topik</Link>
        </div>
      </article>
    </main>
  );
}
