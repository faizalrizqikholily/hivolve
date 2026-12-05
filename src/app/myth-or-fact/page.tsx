import Image from "next/image";
import PageIntro from "../../components/page-intro";
import Quiz from "../../components/quiz";
import { quizQuestions } from "../../lib/content";

export const metadata = {
  title: "Mitos atau Fakta?",
  description: "Kuis ringan dengan 12 pertanyaan, penjelasan singkat, dan sumber terpercaya.",
};

export default function MythOrFactPage() {
  const topicCount = new Set(quizQuestions.map((question) => question.category)).size;

  return (
    <main>
      <PageIntro
        eyebrow={`KUIS INTERAKTIF · ${quizQuestions.length} PERTANYAAN`}
        title="Seberapa kenal kamu dengan faktanya?"
        description="Pilih topik, jawab dengan santai, lalu lihat penjelasan singkat dari sumber tepercaya."
      />
      <section className="container quiz-section quiz-section-wide">
        <div className="quiz-experience-grid">
          <Quiz />
          <aside className="quiz-side-card">
            <div className="quiz-side-art">
              <Image src="/illustrations/quiz-challenge.svg" alt="" width={640} height={400} priority />
              <span className="quiz-side-sticker">FAKTA<br />FIRST</span>
            </div>
            <p className="eyebrow">BELAJAR TANPA TEKANAN</p>
            <h2>Satu jawaban bisa membuka pemahaman baru.</h2>
            <p>Pilih jawaban, baca alasan di baliknya, dan lanjutkan ke panduan kalau ingin tahu lebih jauh.</p>
            <div className="quiz-side-facts">
              <div><strong>{quizQuestions.length}</strong><span>pertanyaan singkat</span></div>
              <div><strong>{topicCount}</strong><span>topik untuk dipilih</span></div>
            </div>
          </aside>
        </div>
        <p className="quiz-editorial-note">Kuis ini untuk belajar, bukan untuk menilai seseorang. Skor tidak disimpan.</p>
      </section>
    </main>
  );
}
