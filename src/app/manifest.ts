import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "HIVOLVE — Kenali Faktanya. Patahkan Stigmanya.",
    short_name: "HIVOLVE",
    description: "Edukasi HIV yang modern, inklusif, dan bebas stigma.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#faf8f9",
    theme_color: "#e51521",
    icons: [
      { src: "/brand/hivolve-icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/hivolve-icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
