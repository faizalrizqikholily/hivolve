import PageIntro from "../../../components/page-intro";
import { faqs } from "../../../lib/content";

export const metadata = { title: "FAQ — Akses Muda", description: "Jawaban atas pertanyaan umum tentang HIV." };

export default function YouthFaqPage() {
  return (
    <main>
      <PageIntro eyebrow="AKSES MUDA · FAQ" title="Pertanyaan yang sering muncul." description="Jawaban ringkas berbasis informasi umum. Untuk saran sesuai kondisi pribadi, hubungi tenaga kesehatan." breadcrumb={[{ label: "Akses Muda", href: "/youth-access" }]} />
      <section className="container faq-list">{faqs.map((item) => <details className="faq-item" key={item.question}><summary>{item.question}<span aria-hidden="true">+</span></summary><p>{item.answer}</p></details>)}</section>
    </main>
  );
}
