"use client";

import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { articles } from "../lib/content";

export default function KnowHivExplorer() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Semua topik");
  const categories = ["Semua topik", ...new Set(articles.map((article) => article.category))];
  const filteredArticles = useMemo(() => {
    const searchTerm = query.trim().toLocaleLowerCase("id-ID");
    return articles.filter((article) => {
      const matchesCategory = activeCategory === "Semua topik" || article.category === activeCategory;
      const searchableText = [
        article.title,
        article.category,
        article.description,
        ...article.keyPoints,
        ...article.sections.map((section) => section.heading),
      ].join(" ").toLocaleLowerCase("id-ID");
      return matchesCategory && (!searchTerm || searchableText.includes(searchTerm));
    });
  }, [activeCategory, query]);

  return (
    <div className="education-explorer">
      <div className="education-controls">
        <label className="education-search">
          <span aria-hidden="true">⌕</span>
          <span className="visually-hidden">Cari topik edukasi</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cari topik: tes, penularan, pengobatan…"
          />
          {query && <button type="button" onClick={() => setQuery("")} aria-label="Hapus pencarian">×</button>}
        </label>
        <div className="education-category-row" aria-label="Filter artikel berdasarkan topik">
          {categories.map((category) => (
            <button
              type="button"
              className={`education-category-chip ${activeCategory === category ? "active" : ""}`}
              aria-pressed={activeCategory === category}
              key={category}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>
        <p className="education-result-count" aria-live="polite">
          {filteredArticles.length} panduan singkat
        </p>
      </div>

      {filteredArticles.length > 0 ? (
        <div className="topic-grid education-topic-grid">
          {filteredArticles.map((article, index) => (
            <Link className="topic-card education-topic-card" href={`/know-hiv/${article.slug}`} key={article.slug}>
              <div className="education-card-art">
                <Image src={article.illustration} alt="" fill sizes="(max-width: 720px) 100vw, 33vw" />
                <span>{String(index + 1).padStart(2, "0")}</span>
                <span className="education-card-readtime">{article.readingTime} menit baca</span>
              </div>
              <div className="education-topic-copy">
                <span className="topic-meta">{article.category}</span>
                <h2>{article.title}</h2>
                <p>{article.keyPoints[0]}</p>
                <span className="card-link">Buka panduan <span aria-hidden="true">→</span></span>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="faq-empty-state">
          <strong>Topik belum ditemukan.</strong>
          <p>Coba kata kunci atau kategori lain.</p>
          <button type="button" onClick={() => { setQuery(""); setActiveCategory("Semua topik"); }}>Tampilkan semua panduan</button>
        </div>
      )}

      <div className="education-faq-link">
        <div><strong>Masih ada yang ingin ditanyakan?</strong><span>Temukan jawaban singkat di FAQ.</span></div>
        <Link href="/youth-access/faq">Buka FAQ <span aria-hidden="true">↗</span></Link>
      </div>
    </div>
  );
}
