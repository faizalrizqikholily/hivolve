import Link from "next/link";
import Image from "next/image";

export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container footer-main">
        <div className="footer-brand">
          <Link className="brand brand-footer" href="/" aria-label="HIVOLVE, beranda"><Image className="brand-logo" src="/brand/hivolve-logo-light.png" alt="HIVOLVE" width={1030} height={381} /></Link>
          <p>Informasi yang tepat. Percakapan yang lebih baik. Ruang yang bebas stigma.</p>
        </div>
        <div className="footer-column"><strong>Jelajahi</strong><Link href="/know-hiv">Kenali HIV</Link><Link href="/hiv-data">Data HIV</Link><Link href="/myth-or-fact">Mitos atau Fakta</Link><Link href="/youth-access">Akses Muda</Link></div>
        <div className="footer-column"><strong>Terhubung</strong><Link href="/ask-hivolve">Tanya HIVOLVE</Link><Link href="/wall-of-support">Wall of Support</Link><Link href="/snap-for-hope">Snap for Hope</Link><Link href="/about">Tentang kami</Link></div>
        <div className="footer-note"><span className="footer-heart" aria-hidden="true">♡</span><strong>Belajar dengan empati.</strong><p>Website ini menyediakan edukasi umum, bukan diagnosis atau pengganti konsultasi tenaga kesehatan.</p><Link href="/privacy">Privasi & penggunaan</Link></div>
      </div>
      <div className="container footer-bottom"><span>HIVOLVE. Dibuat dengan kepedulian.</span><span>Informasi kesehatan harus selalu bersumber tepercaya.</span></div>
    </footer>
  );
}
