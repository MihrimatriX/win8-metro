// Absolute origin for canonical/OG/sitemap URLs. Set NEXT_PUBLIC_SITE_URL at build time (Docker: --build-arg).
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://mihrimatrix.github.io/win8-metro").replace(
  /\/$/,
  "",
);

export const SITE_NAME = "Windows 8.1 Metro";
export const SITE_DESCRIPTION =
  "Tarayıcıda çalışan Windows 8.1: Başlangıç ekranı, canlı kutucuklar, charm çubuğu, pencereli masaüstü ve çalışan uygulamalar.";
