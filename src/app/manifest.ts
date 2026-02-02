import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ka$h - Budget Simple",
    short_name: "Ka$h",
    description: "Gérez votre budget en 2 taps. Minimaliste. Efficace.",
    start_url: "/",
    display: "standalone",
    background_color: "#0d1117",
    theme_color: "#0d1117",
    orientation: "portrait",
    categories: ["finance", "productivity"],
    icons: [
      {
        src: "/icons/icon-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icons/icon-maskable-192.svg",
        sizes: "192x192",
        type: "image/svg+xml",
        purpose: "maskable",
      },
      {
        src: "/icons/icon-maskable-512.svg",
        sizes: "512x512",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
    screenshots: [
      {
        src: "/screenshots/home.png",
        sizes: "390x844",
        type: "image/png",
        form_factor: "narrow",
        label: "Ka$h Dashboard",
      },
    ],
    shortcuts: [
      {
        name: "Ajouter dépense",
        short_name: "Ajouter",
        url: "/?action=add",
        icons: [{ src: "/icons/shortcut-add.svg", sizes: "96x96" }],
      },
    ],
  };
}
