import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "De Aquí a Tu Mesa",
    short_name: "De Aquí",
    description: "Delivery local de La Grita, Táchira",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0F0D0B",
    theme_color: "#0F0D0B",
    lang: "es-VE",
    categories: ["food", "shopping"],
    icons: [
      { src: "/icons/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" },
      { src: "/icons/icon-maskable.svg", sizes: "any", type: "image/svg+xml", purpose: "maskable" },
    ],
  };
}
