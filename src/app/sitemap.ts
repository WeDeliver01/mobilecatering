import type { MetadataRoute } from "next";
import { POLICIES } from "@/lib/policies";
const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/book", "/about", "/gallery", "/legal", ...POLICIES.map((p) => `/legal/${p.slug}`)].map((p) => ({ url: `${SITE_URL}${p}` }));
}
