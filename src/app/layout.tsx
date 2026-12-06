import type { Metadata } from "next";
import Script from "next/script";
import SiteHeader from "../components/site-header";
import SiteFooter from "../components/site-footer";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "HIVOLVE — Kenali Faktanya. Patahkan Stigmanya.",
    template: "%s | HIVOLVE",
  },
  description: "Ruang aman untuk belajar tentang HIV dengan informasi yang tepat, bahasa yang mudah, dan empati untuk semua.",
  icons: {
    icon: [
      { url: "/brand/hivolve-icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/brand/hivolve-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico",
    apple: { url: "/brand/hivolve-icon-180.png", sizes: "180x180", type: "image/png" },
  },
  openGraph: {
    title: "HIVOLVE — Kenali Faktanya. Patahkan Stigmanya.",
    description: "Edukasi HIV yang modern, inklusif, dan bebas stigma.",
    locale: "id_ID",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <Script id="hivolve-theme" strategy="beforeInteractive">{`try{var t=localStorage.getItem("hivolve-theme");if(t!=="light"&&t!=="dark")t="system";document.documentElement.dataset.theme=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches)?"dark":"light"}catch(e){document.documentElement.dataset.theme="light"}`}</Script>
      </head>
      <body>
        <a className="skip-link" href="#main-content">Lewati ke konten utama</a>
        <SiteHeader />
        <div id="main-content">{children}</div>
        <SiteFooter />
      </body>
    </html>
  );
}
