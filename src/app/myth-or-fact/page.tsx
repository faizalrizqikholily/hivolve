import PageIntro from "../../components/page-intro";
import Quiz from "../../components/quiz";

export const metadata = { title: "Mitos atau Fakta?", description: "Kuis interaktif untuk mengenali mitos dan fakta tentang HIV." };

export default function MythOrFactPage() {
  return <main><PageIntro eyebrow="BELAJAR SAMBIL BERMAIN" title="Mitos atau fakta?" description="Jawab pertanyaan singkat, lihat penjelasannya, dan lanjutkan belajar dari sumber tepercaya." /><section className="container quiz-section"><Quiz /><aside className="notice-callout"><span aria-hidden="true">i</span><p>Kuis ini untuk edukasi umum. Setiap jawaban menyertakan penjelasan dan sumber; konten perlu ditinjau tenaga kesehatan sebelum publikasi.</p></aside></section></main>;
}
