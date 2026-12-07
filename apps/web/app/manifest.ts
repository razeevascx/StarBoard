import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "StartBoard — Your calm browser start page",
    short_name: "StartBoard",
    description:
      "A calm, customizable browser start page for bookmarks, quick links, and everything you need in a new tab.",
    start_url: "/sign-in",
    scope: "/",
    display: "standalone",
    background_color: "#181825",
    theme_color: "#181825",
    icons: [
      { src: "/icons/startboard-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icons/startboard-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icons/startboard-180.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
