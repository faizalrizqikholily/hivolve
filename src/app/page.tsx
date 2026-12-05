import Image from "next/image";
import Link from "next/link";
import HivDataHighlights from "../components/hiv-data-highlights";
import { articles, programs } from "../lib/content";

const shortcuts = [
  { icon: "01", title: "Kenali HIV", text: "Mulai dari dasar, pahami tanpa prasangka.", href: "/know-hiv", tone: "rose" },
  { icon: "02", title: "Mitos atau Fakta?", text: "Uji pengetahuanmu lewat kuis singkat.", href: "/myth-or-fact", tone: "yellow" },
  { icon: "03", title: "HIV dalam Data", text: "Lihat indikator dari sumber tepercaya.", href: "/hiv-data", tone: "green" },
];

export default function Home() {
  return (
    <>
      <main>
        <section className="hero container">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-line" /> EDUKASI HIV, TANPA STIGMA</div>
            <h1>Kenali faktanya.<br /><span>Patahkan</span> stigmanya.</h1>
            <p className="hero-description">
              Ruang aman untuk belajar tentang HIV dengan informasi yang tepat, bahasa yang mudah, dan empati untuk semua.
            </p>
            <div className="hero-actions">
              <Link className="button button-primary" href="/know-hiv">Mulai belajar <span aria-hidden="true">↗</span></Link>
              <Link className="button button-quiet" href="/ask-hivolve"><span className="button-icon" aria-hidden="true">✳</span> Tanya HIVOLVE</Link>
            </div>
            <div className="trust-note"><span className="trust-dot" /> Informasi berbasis sumber kesehatan tepercaya</div>
          </div>
          <div className="hero-art" aria-label="Ilustrasi pita merah sebagai simbol dukungan">
            <div className="art-orbit orbit-one" />
            <div className="art-orbit orbit-two" />
            <div className="art-sun" />
            <div className="art-ribbon"><span /></div>
            <div className="art-sticker sticker-top">EDUKASI<br />DENGAN EMPATI</div>
            <div className="art-sticker sticker-bottom"><span>♥</span> Bersama<br />lawan stigma</div>
            <div className="art-caption">Pengetahuan adalah<br /><strong>awal dari kepedulian.</strong></div>
            <span className="art-spark spark-one">✳</span><span className="art-spark spark-two">✳</span>
          </div>
        </section>

        <section className="quick-section">
          <div className="container">
            <div className="section-heading heading-inline">
              <div><p className="eyebrow">MULAI DARI SINI</p><h2>Belajar sesuai yang kamu butuhkan.</h2></div>
              <p>Pilih topik. Temukan jawaban. Bagikan pemahaman.</p>
            </div>
            <div className="shortcut-grid">
              {shortcuts.map((item) => (
                <Link className={`shortcut-card ${item.tone}`} href={item.href} key={item.title}>
                  <span className="shortcut-number">{item.icon}</span>
                  <span className="shortcut-arrow" aria-hidden="true">↗</span>
                  <strong>{item.title}</strong><span>{item.text}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <HivDataHighlights />

        <section className="section-pad container">
          <div className="section-heading">
            <p className="eyebrow">PENGETAHUAN TANPA PENGHAKIMAN</p>
            <div className="heading-inline"><h2>Mulai dari hal yang paling penting.</h2><Link className="text-link" href="/know-hiv">Lihat semua topik <span aria-hidden="true">↗</span></Link></div>
            <p>Informasi dasar yang membantu kita lebih memahami HIV dan mendukung satu sama lain.</p>
          </div>
          <div className="article-grid">
            {articles.slice(0, 3).map((article, index) => (
              <Link className="article-card" href={`/know-hiv/${article.slug}`} key={article.slug}>
                <div className={`article-art article-art-${index + 1}`}>
                  <Image src={article.illustration} alt="" fill sizes="(max-width: 720px) 100vw, 33vw" />
                  <span>{String(index + 1).padStart(2, "0")}</span>
                </div>
                <div className="article-meta"><span>{article.category}</span><span>{article.readingTime} menit baca</span></div>
                <h3>{article.title}</h3><p>{article.description}</p><span className="card-link">Baca selengkapnya <span aria-hidden="true">→</span></span>
              </Link>
            ))}
          </div>
        </section>

        <section className="myth-band">
          <div className="container myth-inner">
            <div className="myth-copy">
              <p className="eyebrow">MITOS ATAU FAKTA?</p>
              <h2>Informasi yang benar<br />mengubah cara kita peduli.</h2>
              <p>Berapa banyak yang sudah kamu tahu? Ikuti kuis singkat dan temukan penjelasan dari setiap jawabannya.</p>
              <Link className="button button-dark" href="/myth-or-fact">Coba kuisnya <span aria-hidden="true">↗</span></Link>
            </div>
            <div className="myth-visual" aria-hidden="true"><div className="myth-stamp">FAKTA<br /><span>≠</span><br />MITOS</div><span className="myth-star">✳</span><div className="myth-orbit" /></div>
          </div>
        </section>

        <section className="section-pad container">
          <div className="section-heading heading-inline"><div><p className="eyebrow">AKSI KECIL, DAMPAK BESAR</p><h2>Ruang untuk bergerak bersama.</h2><p>Setiap percakapan yang penuh empati bisa menjadi awal perubahan.</p></div><Link className="text-link" href="/youth-access">Jelajahi program <span aria-hidden="true">↗</span></Link></div>
          <div className="program-grid">
            {programs.map((program, index) => <Link className={`program-card program-${index + 1}`} href={program.href} key={program.title}><span className="program-kicker">{program.kicker}</span><span className="program-icon" aria-hidden="true">{["↗", "♡", "✳"][index]}</span><h3>{program.title}</h3><p>{program.description}</p><span className="program-link">Kenali lebih lanjut <span aria-hidden="true">→</span></span></Link>)}
          </div>
        </section>

        <section className="support-section">
          <div className="container support-inner"><span className="support-heart" aria-hidden="true">♡</span><div><p className="eyebrow">WALL OF SUPPORT</p><h2>Kita lebih kuat saat saling mendukung.</h2><p>Pesan-pesan hangat dari mereka yang percaya bahwa setiap orang layak diterima.</p></div><Link className="button button-outline" href="/wall-of-support">Baca pesannya <span aria-hidden="true">↗</span></Link></div>
        </section>
      </main>
    </>
  );
}
