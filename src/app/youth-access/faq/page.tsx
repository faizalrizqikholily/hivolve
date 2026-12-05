import Image from "next/image";
import Link from "next/link";
import PageIntro from "../../../components/page-intro";
import FaqExplorer from "../../../components/faq-explorer";

export const metadata = {
  title: "FAQ HIV — Akses Muda",
  description: "Cari jawaban ringkas tentang HIV, tes, pencegahan, dan perawatan dengan sumber dan panduan lanjutan.",
};

export default function YouthFaqPage() {
  return (
    <main>
      <PageIntro
        eyebrow="JAWABAN CEPAT · SUMBER TERPERCAYA"
        title="Ada yang ingin kamu tahu?"
        description="Cari pertanyaan atau pilih topik. Setiap jawaban punya rujukan dan panduan singkat untuk dibaca lanjut."
        breadcrumb={[{ label: "Akses Muda", href: "/youth-access" }]}
      />
      <section className="container faq-section">
        <div className="faq-hero-card">
          <div>
            <p className="eyebrow">MULAI DARI PERTANYAANMU</p>
            <h2>Singkat, jelas, langsung ke intinya.</h2>
            <p>Gunakan pencarian untuk menemukan jawaban yang kamu perlukan. Buka sumber untuk memeriksa informasi lebih jauh.</p>
          </div>
          <Image src="/illustrations/faq-conversation.svg" alt="" width={640} height={400} priority />
        </div>
        <FaqExplorer />
        <div className="faq-chat-cta">
          <div><strong>Belum menemukan yang dicari?</strong><span>Tanya HIVOLVE dengan pertanyaanmu sendiri.</span></div>
          <Link className="button button-primary" href="/ask-hivolve">Tanya HIVOLVE <span aria-hidden="true">↗</span></Link>
        </div>
      </section>
    </main>
  );
}
