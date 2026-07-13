import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { listCatalogProducts, listCategories } from "@/server/queries/catalog";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, categories] = await Promise.all([listCatalogProducts({ limit: 500 }), listCategories()]);
  const now = new Date();
  const staticRoutes = ["", "/shop", "/categories", "/about", "/contact", "/policies/delivery", "/policies/returns"];
  return [
    ...staticRoutes.map((path, index) => ({ url: `${siteConfig.url}${path}`, lastModified: now, changeFrequency: index === 0 ? "daily" as const : "weekly" as const, priority: index === 0 ? 1 : path === "/shop" ? 0.9 : 0.7 })),
    ...categories.map((category) => ({ url: `${siteConfig.url}/shop?category=${category.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.7 })),
    ...products.map((product) => ({ url: `${siteConfig.url}/shop/${product.slug}`, lastModified: now, changeFrequency: "weekly" as const, priority: 0.8, images: product.image.startsWith("http") ? [product.image] : undefined })),
  ];
}
