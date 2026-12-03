import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Catatan Kesehatan Keluarga",
    short_name: "Catatan Sehat",
    description:
      "Pencatatan gula darah, tekanan darah, berat badan, dan hasil lab ginjal untuk keluarga.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF9F6",
    theme_color: "#0F766E",
    lang: "id",
    icons: [
      {
        src: "/icon",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/apple-icon",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
