import Link from "next/link";
import { notFound } from "next/navigation";
import PageIntro from "../../components/page-intro";
import SupportWall from "../../components/support-wall";
import { supportMessages } from "../../lib/content";

const pageInfo: Record<string, { eyebrow: string; title: string; description: string }> = {
  "youth-access": { eyebrow: "RUANG RAMAH ANAK MUDA", title: "Informasi tepercaya, dengan cara yang mudah.", description: "Panduan untuk memahami HIV, mencari layanan, dan menemukan jawaban tanpa rasa takut dihakimi." },
  "wall-of-support": { eyebrow: "WALL OF SUPPORT", title: "Kita lebih kuat saat saling mendukung.", description: "Pesan hangat dari komunitas yang percaya setiap orang layak diterima dan dihormati." },
  "snap-for-hope": { eyebrow: "KAMPANYE HIVOLVE", title: "Bagikan harapan. Bantu ubah percakapan.", description: "Ikut sebarkan pesan dukungan dan bantu orang di sekitarmu menemukan informasi yang tepat." },
  about: { eyebrow: "TENTANG HIVOLVE", title: "Kenali. Peduli. Dukung.", description: "HIVOLVE adalah platform edukasi HIV yang ingin membuat informasi tepercaya terasa lebih dekat, mudah dipahami, dan bebas stigma." },
  privacy: { eyebrow: "PRIVASI & PENGGUNAAN", title: "Ruang belajar yang menjaga privasimu.", description: "Kami tidak meminta status HIV, hasil tes, atau informasi kesehatan pribadi untuk menggunakan situs ini." },
};

export function generateStaticParams() {
  return Object.keys(pageInfo).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = pageInfo[slug];
  return page ? { title: page.title, description: page.description } : {};
}

export default async function ContentPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const page = pageInfo[slug];
  if (!page) notFound();

  return (
    <main>
      <PageIntro eyebrow={page.eyebrow} title={page.title} description={page.description} breadcrumb={[{ label: "Beranda", href: "/" }]} />
      <section className="container content-section">
        {slug === "youth-access" && <div className="resource-layout">
          <div className="resource-card resource-feature"><span className="topic-icon topic-icon-0" aria-hidden="true">✳</span><p className="eyebrow">MULAI DARI YANG KAMU BUTUHKAN</p><h2>Informasi tanpa tekanan.</h2><p>Kamu berhak mendapatkan informasi yang jelas dan dukungan yang menghormati privasi. Tidak perlu membagikan detail pribadi untuk belajar di sini.</p><div className="resource-actions"><Link className="button button-primary" href="/know-hiv">Baca panduan HIV <span aria-hidden="true">↗</span></Link><Link className="text-link" href="/youth-access/faq">Lihat FAQ</Link></div></div>
          <div className="resource-list"><h2>Jelajahi panduan</h2>{[
            ["Informasi dasar HIV", "/know-hiv/apa-itu-hiv", "Pahami HIV dan bedanya dengan AIDS."],
            ["Pencegahan dan pilihan", "/know-hiv/pencegahan", "Pelajari pilihan pencegahan secara umum."],
            ["Tes dan layanan", "/know-hiv/tes-hiv", "Ketahui hal umum tentang tes HIV."],
            ["Pertanyaan yang sering ditanyakan", "/youth-access/faq", "Jawaban ringkas untuk pertanyaan umum."],
          ].map(([title, href, text]) => <Link className="resource-row" href={href} key={href}><span><strong>{title}</strong><small>{text}</small></span><span aria-hidden="true">↗</span></Link>)}</div>
          <aside className="notice-callout resource-notice"><span aria-hidden="true">i</span><p>Jika kamu merasa mungkin baru terpapar HIV, segera hubungi layanan kesehatan untuk membahas PEP. PEP perlu dimulai sesegera mungkin dan tidak lebih dari 72 jam setelah kemungkinan paparan.</p></aside>
        </div>}
        {slug === "wall-of-support" && <SupportWall initialMessages={supportMessages.map((item, index) => ({ ...item, id: `starter-${index}` }))} />}
        {slug === "snap-for-hope" && <div className="campaign-layout"><div className="campaign-poster"><span className="eyebrow">#SNAPFORHOPE</span><div className="poster-ribbon" aria-hidden="true">♡</div><strong>Harapan<br />menular.<br /><em>Stigma tidak.</em></strong><span>SEBARKAN DUKUNGAN, BUKAN PRASANGKA.</span></div><div className="campaign-info"><h2>Ikut serta dengan caramu.</h2><p>Mulai percakapan yang lebih suportif dengan membagikan informasi yang benar dan pesan yang menghargai semua orang.</p><ol><li><span>01</span><div><strong>Pilih pesan penuh harapan</strong><p>Gunakan bahasa yang menghormati dan tidak mengungkap informasi pribadi siapa pun.</p></div></li><li><span>02</span><div><strong>Bagikan dengan empati</strong><p>Jadikan percakapan sebagai ajakan untuk belajar, bukan untuk menghakimi.</p></div></li><li><span>03</span><div><strong>Arahkan ke sumber tepercaya</strong><p>Sertakan tautan edukasi dan sumber kesehatan yang dapat diperiksa.</p></div></li></ol><Link className="button button-primary" href="/know-hiv">Mulai dari fakta <span aria-hidden="true">↗</span></Link></div></div>}
        {slug === "about" && <div className="about-layout"><div><p className="eyebrow">MISI KAMI</p><h2>Membuat edukasi HIV lebih mudah diakses dan lebih manusiawi.</h2><p>HIVOLVE hadir sebagai ruang belajar digital yang membantu masyarakat memahami HIV melalui edukasi, sumber tepercaya, dan kampanye anti-stigma.</p></div><div className="about-principles"><div><span>01</span><strong>Akurat</strong><p>Informasi kesehatan harus punya sumber yang jelas dan bisa diperiksa.</p></div><div><span>02</span><strong>Inklusif</strong><p>Setiap orang berhak diperlakukan dengan hormat dan tanpa stigma.</p></div><div><span>03</span><strong>Aman</strong><p>Privasi pengunjung penting. Kami tidak meminta data kesehatan pribadi.</p></div></div></div>}
        {slug === "privacy" && <div className="privacy-content"><section><h2>Informasi yang kami minta</h2><p>Anda dapat menjelajahi konten edukasi tanpa membuat akun. Situs ini tidak meminta status HIV, hasil tes, nomor telepon, alamat, atau informasi kesehatan pribadi.</p></section><section><h2>Chat edukasi</h2><p>Pertanyaan dikirim ke server HIVOLVE untuk memilih jawaban kurasi dan tidak disimpan sebagai riwayat percakapan oleh aplikasi. Hindari memasukkan nama, nomor telepon, hasil laboratorium, atau detail pribadi lainnya.</p></section><section><h2>Wall of Support</h2><p>Pesan dukungan dikirim secara anonim, disimpan di Netlify Blobs, dan ditinjau sebelum ditampilkan. Pesan yang disetujui dapat dilihat semua pengunjung; pesan yang ditolak dihapus. Jangan masukkan nama, status HIV, informasi kontak, atau detail kesehatan siapa pun.</p></section><section><h2>Data dan tautan eksternal</h2><p>Halaman data mengambil informasi publik dari WHO Global Health Observatory. Tautan ke organisasi luar mengikuti kebijakan privasi masing-masing organisasi.</p></section></div>}
      </section>
    </main>
  );
}
