import type { MetadataRoute } from "next";
import { craftStudies } from "@/lib/craft";
import { siteConfig } from "@/lib/config";
import { workStudies } from "@/lib/work";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date("2026-12-02T00:00:00.000Z");
  const paths = [
    "/",
    "/craft",
    "/work",
    ...craftStudies.map((study) => `/craft/${study.slug}`),
    ...workStudies.map((study) => `/work/${study.slug}`),
  ];

  return paths.map((path) => ({
    url: new URL(path, siteConfig.url).toString(),
    lastModified,
  }));
}
