"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { articles, quizQuestions } from "../lib/content";

export default function Quiz() {
  const [activeCategory, setActiveCategory] = useState("Semua topik");
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [missedSlugs, setMissedSlugs] = useState<string[]>([]);
  const [complete, setComplete] = useState(false);
  const [shareStatus, setShareStatus] = useState("");

  const categories = ["Semua topik", ...new Set(quizQuestions.map((question) => question.category))];
  const questions = useMemo(() => activeCategory === "Semua topik"
    ? quizQuestions
    : quizQuestions.filter((question) => question.category === activeCategory), [activeCategory]);
  const question = questions[index];
  const recommendedArticles = [...new Set(missedSlugs)]
    .map((slug) => articles.find((article) => article.slug === slug))
    .filter((article) => article !== undefined);
  const isCorrect = answer === question?.correctAnswer;

  function choose(option: string) {
    if (answer !== null || !question) return;
    setAnswer(option);
    if (option === question.correctAnswer) {
      setScore((value) => value + 1);
    } else {
      setMissedSlugs((slugs) => slugs.includes(question.relatedSlug)
        ? slugs
        : [...slugs, question.relatedSlug]);
    }
  }

  function next() {
    if (index + 1 >= questions.length) {
      setComplete(true);
      return;
    }
    setIndex((value) => value + 1);
    setAnswer(null);
  }

  function restart() {
    setIndex(0);
    setAnswer(null);
    setScore(0);
    setMissedSlugs([]);
    setShareStatus("");
    setComplete(false);
  }

  function selectCategory(category: string) {
    setActiveCategory(category);
    setIndex(0);
    setAnswer(null);
    setScore(0);
    setMissedSlugs([]);
    setShareStatus("");
    setComplete(false);
  }

  async function shareResult() {
    const text = `Aku menjawab ${score} dari ${questions.length} pertanyaan di kuis HIVOLVE. Yuk belajar tentang HIV tanpa stigma!`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "HIVOLVE — Mitos atau Fakta", text });
        setShareStatus("Hasil berhasil dibagikan.");
      } else if (navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setShareStatus("Ringkasan hasil disalin.");
      } else {
        setShareStatus("Fitur berbagi tidak tersedia di browser ini.");
      }
    } catch (reason) {
      if (reason instanceof DOMException && reason.name === "AbortError") return;
      setShareStatus(reason instanceof Error ? `Hasil belum bisa dibagikan: ${reason.message}` : "Hasil belum bisa dibagikan.");
    }
  }

  if (complete) {
    const percentage = Math.round((score / questions.length) * 100);
    const resultTitle = percentage >= 80
      ? "Kamu punya pemahaman yang kuat."
      : percentage >= 50
        ? "Langkah awal yang baik."
        : "Yuk lanjut belajar, satu fakta dalam satu waktu.";

    return (
      <section className="quiz-panel quiz-result" aria-live="polite">
        <div className="quiz-result-badge" aria-hidden="true">✦</div>
        <p className="eyebrow">SELESAI · {activeCategory.toUpperCase()}</p>
        <h2>{resultTitle}</h2>
        <div className="quiz-score-lockup">
          <strong>{score}<span>/{questions.length}</span></strong>
          <div className="quiz-result-meter" aria-hidden="true"><span style={{ width: `${percentage}%` }} /></div>
          <small>{percentage}% jawaban benar</small>
        </div>
        <p>Kuis ini latihan singkat—setiap jawaban bisa jadi awal untuk tahu lebih banyak.</p>
        {recommendedArticles.length > 0 && (
          <div className="quiz-review-links">
            <strong>Topik yang bisa kamu pelajari berikutnya</strong>
            <div>
              {recommendedArticles.map((article) => (
                <Link href={`/know-hiv/${article.slug}`} key={article.slug}>{article.title} <span aria-hidden="true">↗</span></Link>
              ))}
            </div>
          </div>
        )}
        <div className="quiz-result-actions">
          <button className="button button-primary" type="button" onClick={restart}>Ulangi kuis <span aria-hidden="true">↻</span></button>
          <button className="button button-quiet" type="button" onClick={() => void shareResult()}>Bagikan hasil <span aria-hidden="true">↗</span></button>
        </div>
        {shareStatus && <p className="quiz-share-status" role="status">{shareStatus}</p>}
      </section>
    );
  }

  return (
    <section className="quiz-panel" aria-live="polite">
      <div className="quiz-filter-header">
        <div><p className="eyebrow">PILIH TOPIK</p><p className="quiz-filter-caption">Bisa pilih satu tema atau coba semuanya.</p></div>
        <span className="quiz-duration">⏱ ±3 menit</span>
      </div>
      <div className="quiz-category-row" aria-label="Filter pertanyaan berdasarkan topik">
        {categories.map((category) => (
          <button
            type="button"
            className={`quiz-category-chip ${activeCategory === category ? "active" : ""}`}
            aria-pressed={activeCategory === category}
            key={category}
            onClick={() => selectCategory(category)}
          >
            {category}
          </button>
        ))}
      </div>

      <div className="quiz-question-topline">
        <span>PERTANYAAN {String(index + 1).padStart(2, "0")} <span className="quiz-total">/ {questions.length}</span></span>
        <span className="quiz-topic-pill">{question.category}</span>
      </div>
      <div className="quiz-progress" role="progressbar" aria-label="Progres kuis" aria-valuenow={index + 1} aria-valuemin={0} aria-valuemax={questions.length}>
        <span style={{ width: `${((index + 1) / questions.length) * 100}%` }} />
      </div>
      <p className="quiz-score-live" aria-live="polite">{score} benar sejauh ini</p>
      <h2 className="quiz-question">{question.question}</h2>

      <div className="quiz-options">
        {question.options.map((option) => {
          const selected = answer === option;
          const correct = answer !== null && option === question.correctAnswer;
          const mark = option === "Mitos" ? "M" : "F";
          return (
            <button
              className={`quiz-option ${selected ? "selected" : ""} ${correct ? "answer-correct" : selected && !isCorrect ? "answer-wrong" : ""}`}
              type="button"
              key={option}
              aria-pressed={selected}
              disabled={answer !== null}
              onClick={() => choose(option)}
            >
              <span className="option-mark">{mark}</span>
              <span className="quiz-option-copy">
                <strong>{option}</strong>
                <small>{option === "Mitos" ? "Pernyataan ini keliru" : "Pernyataan ini benar"}</small>
              </span>
              <span className="option-select" aria-hidden="true">{correct ? "✓" : selected ? "×" : "↗"}</span>
            </button>
          );
        })}
      </div>

      {answer !== null && (
        <div className={`quiz-feedback ${isCorrect ? "feedback-correct" : "feedback-wrong"}`}>
          <div className="quiz-feedback-heading"><span aria-hidden="true">{isCorrect ? "✓" : "↗"}</span><strong>{isCorrect ? "Betul sekali!" : "Belum tepat—ini faktanya."}</strong></div>
          <p>{question.explanation}</p>
          <div className="quiz-feedback-links">
            <a href={question.sourceUrl} target="_blank" rel="noreferrer">Sumber: {question.source} ↗</a>
            <Link href={`/know-hiv/${question.relatedSlug}`}>Baca panduan terkait ↗</Link>
          </div>
          <button className="button button-primary" type="button" onClick={next}>
            {index + 1 === questions.length ? "Lihat hasil" : "Lanjut"} <span aria-hidden="true">→</span>
          </button>
        </div>
      )}
      <div className="quiz-bottomline"><span>Tanpa akun</span><span>Skor hanya untuk sesi ini</span><span>Setiap jawaban ada sumber</span></div>
    </section>
  );
}
