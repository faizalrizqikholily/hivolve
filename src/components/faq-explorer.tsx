"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { faqs } from "../lib/content";

export default function FaqExplorer() {
  const [query, setQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState("Semua topik");
  const categories = ["Semua topik", ...new Set(faqs.map((item) => item.category))];
  const filteredFaqs = useMemo(() => {
    const searchTerm = query.trim().toLocaleLowerCase("id-ID");
    return faqs.filter((item) => {
      const matchesCategory = activeCategory === "Semua topik" || item.category === activeCategory;
      const searchableText = `${item.question} ${item.answer} ${item.category}`.toLocaleLowerCase("id-ID");
      return matchesCategory && (!searchTerm || searchableText.includes(searchTerm));
    });
  }, [activeCategory, query]);

  return (
    <div className="faq-explorer">
      <label className="faq-search">
        <span aria-hidden="true">⌕</span>
        <span className="visually-hidden">Cari pertanyaan</span>
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Cari, misalnya: tes, penularan, PrEP…"
        />
        {query && <button type="button" onClick={() => setQuery("")} aria-label="Hapus pencarian">×</button>}
      </label>

      <div className="faq-category-row" aria-label="Filter pertanyaan berdasarkan topik">
        {categories.map((category) => (
          <button
            type="button"
            className={`faq-category-chip ${activeCategory === category ? "active" : ""}`}
            aria-pressed={activeCategory === category}
            key={category}
            onClick={() => setActiveCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <p className="faq-result-count" aria-live="polite">
        {filteredFaqs.length} jawaban{query.trim() ? ` untuk “${query.trim()}”` : ""}
      </p>

      {filteredFaqs.length > 0 ? (
        <div className="faq-results">
          {filteredFaqs.map((item, index) => (
            <details className="faq-item" key={item.question}>
              <summary>
                <span className="faq-item-index">{String(index + 1).padStart(2, "0")}</span>
                <span className="faq-item-question">{item.question}</span>
                <span className="faq-open-mark" aria-hidden="true">+</span>
              </summary>
              <div className="faq-answer">
                <p>{item.answer}</p>
                <div className="faq-answer-links">
                  <Link href={`/know-hiv/${item.relatedSlug}`}>Baca panduan terkait <span aria-hidden="true">↗</span></Link>
                  {item.references.map((reference) => (
                    <a href={reference.url} target="_blank" rel="noreferrer" key={reference.url}>
                      Sumber: {reference.label} <span aria-hidden="true">↗</span>
                    </a>
                  ))}
                </div>
              </div>
            </details>
          ))}
        </div>
      ) : (
        <div className="faq-empty-state">
          <strong>Belum ada jawaban yang cocok.</strong>
          <p>Coba kata kunci lain, atau lihat semua topik.</p>
          <button type="button" onClick={() => { setQuery(""); setActiveCategory("Semua topik"); }}>Tampilkan semua pertanyaan</button>
        </div>
      )}
    </div>
  );
}
