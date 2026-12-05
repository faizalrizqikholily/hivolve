"use client";

import { useState } from "react";
import { quizQuestions } from "../lib/content";

export default function Quiz() {
  const [index, setIndex] = useState(0);
  const [answer, setAnswer] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [complete, setComplete] = useState(false);
  const question = quizQuestions[index];
  const correctCount = score;

  function choose(option: string) {
    if (answer !== null) return;
    setAnswer(option);
    if (option === question.correctAnswer) setScore((value) => value + 1);
  }

  function next() {
    if (index + 1 === quizQuestions.length) setComplete(true);
    else {
      setIndex((value) => value + 1);
      setAnswer(null);
    }
  }

  function restart() {
    setIndex(0);
    setAnswer(null);
    setScore(0);
    setComplete(false);
  }

  async function shareResult() {
    const text = `Aku menjawab ${correctCount} dari ${quizQuestions.length} pertanyaan di kuis HIVOLVE. Yuk belajar tentang HIV tanpa stigma!`;
    if (navigator.share) await navigator.share({ title: "HIVOLVE — Mitos atau Fakta", text });
    else if (navigator.clipboard) await navigator.clipboard.writeText(text);
  }

  if (complete) {
    const percentage = Math.round((correctCount / quizQuestions.length) * 100);
    return <section className="quiz-panel quiz-result" aria-live="polite"><span className="quiz-result-icon" aria-hidden="true">✳</span><p className="eyebrow">KUIS SELESAI</p><h2>{percentage >= 80 ? "Kamu punya pemahaman yang kuat." : percentage >= 50 ? "Langkah awal yang baik." : "Selalu ada hal baru untuk dipelajari."}</h2><div className="score-number">{percentage}<small>%</small></div><p>Kamu menjawab benar <strong>{correctCount} dari {quizQuestions.length}</strong> pertanyaan. Terus belajar dari sumber tepercaya dan bagikan informasi dengan empati.</p><div className="quiz-result-actions"><button className="button button-primary" type="button" onClick={restart}>Ulangi kuis</button><button className="button button-quiet" type="button" onClick={shareResult}>Bagikan hasil ↗</button></div></section>;
  }

  const isCorrect = answer === question.correctAnswer;
  return (
    <section className="quiz-panel" aria-live="polite">
      <div className="quiz-topline"><span>PERTANYAAN {index + 1} <span className="quiz-total">/ {quizQuestions.length}</span></span><span>{question.category}</span></div>
      <div className="quiz-progress" role="progressbar" aria-label="Progres kuis" aria-valuenow={index + 1} aria-valuemin={0} aria-valuemax={quizQuestions.length}><span style={{ width: `${((index + 1) / quizQuestions.length) * 100}%` }} /></div>
      <h2>{question.question}</h2>
      <div className="quiz-options">{question.options.map((option) => {
        const selected = answer === option;
        const correct = answer !== null && option === question.correctAnswer;
        return <button className={`quiz-option ${selected ? "selected" : ""} ${correct ? "answer-correct" : selected && !isCorrect ? "answer-wrong" : ""}`} type="button" key={option} disabled={answer !== null} onClick={() => choose(option)}><span className="option-mark">{option === "Mitos" ? "M" : "F"}</span><strong>{option}</strong><span className="option-select">{correct ? "✓" : selected ? "×" : "→"}</span></button>;
      })}</div>
      {answer !== null && <div className={`quiz-feedback ${isCorrect ? "feedback-correct" : "feedback-wrong"}`}><strong>{isCorrect ? "Betul sekali!" : "Belum tepat."}</strong><p>{question.explanation}</p><small>Sumber: {question.source}</small><button className="button button-primary" type="button" onClick={next}>{index + 1 === quizQuestions.length ? "Lihat hasil" : "Pertanyaan berikutnya"} <span aria-hidden="true">→</span></button></div>}
      <p className="quiz-privacy">Tanpa akun. Hasil kuis tidak disimpan.</p>
    </section>
  );
}
