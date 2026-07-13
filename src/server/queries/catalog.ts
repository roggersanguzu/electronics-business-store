import { connectMongo } from "@/server/db/mongodb";
import { CategoryModel } from "@/server/db/models/category";
import { ProductModel } from "@/server/db/models/product";
import { cached } from "@/server/integrations/redis";
import type { CategorySummary, Product } from "@/types";
import { isMongoConfigured } from "@/server/config/env";

type LeanCategory = { _id: unknown; name: string; slug: string; image?: { secureUrl?: string } };
type LeanProduct = {
  _id: unknown; sku: string; slug: string; name: string; brand: string; price: number; compareAtPrice?: number;
  stockOnHand: number; stockReserved: number; lowStockThreshold: number; description: string; isFeatured: boolean;
  ratingAverage: number; images?: Array<{ secureUrl: string; sortOrder: number }>;
  categoryId?: { name?: string } | unknown;
};

function stockStatus(product: LeanProduct): Product["status"] {
  const available = product.stockOnHand - product.stockReserved;
  if (available <= 0) return "out-of-stock";
  if (available <= product.lowStockThreshold) return "low-stock";
  return "available";
}

export function toProduct(record: LeanProduct): Product {
  const category = record.categoryId && typeof record.categoryId === "object" && "name" in record.categoryId ? String(record.categoryId.name) : "Uncategorised";
  const images = [...(record.images ?? [])].sort((a, b) => a.sortOrder - b.sortOrder);
  return {
    id: String(record._id), sku: record.sku, slug: record.slug, name: record.name, category, brand: record.brand,
    price: record.price, previousPrice: record.compareAtPrice, stock: Math.max(0, record.stockOnHand - record.stockReserved),
    stockReserved: record.stockReserved, lowStockThreshold: record.lowStockThreshold,
    status: stockStatus(record), image: images[0]?.secureUrl || "/products/accessory.svg", description: record.description,
    featured: record.isFeatured, rating: record.ratingAverage || 0,
  };
}

export async function listCatalogProducts(input: { query?: string; category?: string; featured?: boolean; includeInactive?: boolean; limit?: number } = {}) {
  if (!isMongoConfigured()) return [];
  try {
  await connectMongo();
  const filter: Record<string, unknown> = input.includeInactive ? {} : { status: "ACTIVE" };
  if (input.query) filter.$text = { $search: input.query };
  if (input.featured) filter.isFeatured = true;
  if (input.category) {
    const category = await CategoryModel.findOne({ slug: input.category }).select("_id").lean();
    if (!category) return [];
    filter.categoryId = category._id;
  }
  const records = await ProductModel.find(filter).populate("categoryId", "name").sort({ isFeatured: -1, createdAt: -1 }).limit(input.limit ?? 100).lean();
  return (records as unknown as LeanProduct[]).map(toProduct);
  } catch { return []; }
}

export async function getProductBySlug(slug: string) {
  if (!isMongoConfigured()) return null;
  try {
  await connectMongo();
  const record = await ProductModel.findOne({ slug, status: "ACTIVE" }).populate("categoryId", "name").lean();
  return record ? toProduct(record as unknown as LeanProduct) : null;
  } catch { return null; }
}

export async function listCategories(): Promise<CategorySummary[]> {
  if (!isMongoConfigured()) return [];
  try { return await cached("categories", 300, async () => {
    await connectMongo();
    const [records, counts] = await Promise.all([
      CategoryModel.find({ isVisible: true }).sort({ sortOrder: 1, name: 1 }).lean(),
      ProductModel.aggregate<{ _id: unknown; count: number }>([{ $match: { status: "ACTIVE" } }, { $group: { _id: "$categoryId", count: { $sum: 1 } } }]),
    ]);
    const countMap = new Map(counts.map((item) => [String(item._id), item.count]));
    return (records as unknown as LeanCategory[]).map((item) => ({ id: String(item._id), name: item.name, slug: item.slug, count: countMap.get(String(item._id)) ?? 0, image: item.image?.secureUrl }));
  }); } catch { return []; }
}
