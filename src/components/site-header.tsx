"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";

const links = [
  { label: "Beranda", href: "/" },
  { label: "Kenali HIV", href: "/know-hiv" },
  { label: "Data HIV", href: "/hiv-data" },
  { label: "Mitos atau Fakta", href: "/myth-or-fact" },
  { label: "Akses Muda", href: "/youth-access" },
];

type Theme = "light" | "dark" | "system";
const themeListeners = new Set<() => void>();

function getThemeSnapshot(): Theme {
  const saved = window.localStorage.getItem("hivolve-theme") as Theme | null;
  return saved === "light" || saved === "dark" || saved === "system" ? saved : "system";
}

function getServerThemeSnapshot(): Theme {
  return "system";
}

function subscribeToTheme(listener: () => void) {
  themeListeners.add(listener);
  const handleStorage = () => listener();
  window.addEventListener("storage", handleStorage);
  return () => {
    themeListeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

function applyTheme(theme: Theme) {
  const dark = theme === "dark" || (theme === "system" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
}

export default function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const theme = useSyncExternalStore(subscribeToTheme, getThemeSnapshot, getServerThemeSnapshot);

  useEffect(() => {
    applyTheme(theme);
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      if (theme === "system") applyTheme("system");
    };
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, [theme]);

  function cycleTheme() {
    const next: Theme = theme === "system" ? "light" : theme === "light" ? "dark" : "system";
    window.localStorage.setItem("hivolve-theme", next);
    themeListeners.forEach((listener) => listener());
    applyTheme(next);
  }

  return (
    <header className="site-header">
      <div className="container header-inner">
        <Link className="brand" href="/" aria-label="HIVOLVE, beranda">
          <Image className="brand-logo brand-logo-light" src="/brand/hivolve-logo.png" alt="HIVOLVE" width={1168} height={431} priority />
          <Image className="brand-logo brand-logo-dark" src="/brand/hivolve-logo-light.png" alt="" aria-hidden="true" width={1030} height={381} priority />
        </Link>
        <button className="mobile-menu-toggle" type="button" aria-expanded={menuOpen} aria-label={menuOpen ? "Tutup menu" : "Buka menu"} onClick={() => setMenuOpen(!menuOpen)}>
          <span /><span />
        </button>
        <nav className={`main-nav ${menuOpen ? "nav-open" : ""}`} aria-label="Navigasi utama">
          {links.map((link) => (
            <Link className={pathname === link.href || (link.href !== "/" && pathname.startsWith(link.href)) ? "nav-link nav-active" : "nav-link"} href={link.href} key={link.href} onClick={() => setMenuOpen(false)}>{link.label}</Link>
          ))}
          <Link className="nav-ask" href="/ask-hivolve" onClick={() => setMenuOpen(false)}><span aria-hidden="true">✳</span> Tanya HIVOLVE</Link>
          <button className="theme-toggle" type="button" onClick={cycleTheme} aria-label={`Tema saat ini ${theme}. Klik untuk mengganti tema.`} title={`Tema: ${theme} (klik untuk mengganti)`}>
            <span aria-hidden="true">{theme === "dark" ? "☾" : theme === "light" ? "☼" : "◐"}</span><span className="theme-label">{theme === "system" ? "Sistem" : theme === "dark" ? "Gelap" : "Terang"}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
