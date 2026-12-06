import type { MetadataRoute } from "next";
import { siteUrl } from "@/utils/constants/site";
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: `${siteUrl}/`,
      changeFrequency: "monthly",
      priority: 1,
    },
    {
      url: `${siteUrl}/docflow`,
      changeFrequency: "weekly",
      priority: 0.9,
    },
    {
      url: `${siteUrl}/hosts-editor`,
      changeFrequency: "weekly",
      priority: 0.95,
    },
  ];
}
