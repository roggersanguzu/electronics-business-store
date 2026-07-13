import { NextRequest, NextResponse } from "next/server";
import { authorizeAdminApi } from "@/server/auth/admin-api";
import { connectMongo } from "@/server/db/mongodb";
import { MediaAssetModel } from "@/server/db/models/media-asset";
import { ProductModel } from "@/server/db/models/product";
import { invalidateCache, rateLimit } from "@/server/integrations/redis";
import { listCatalogProducts } from "@/server/queries/catalog";
import { productInputSchema } from "@/server/validation/catalog";

export async function GET(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0] || "unknown";
  const limit = await rateLimit(`products:${ip}`, 120, 60);
  if (!limit.allowed) return NextResponse.json({ error: "RATE_LIMITED" }, { status: 429 });
  try {
    const products = await listCatalogProducts({ query: request.nextUrl.searchParams.get("q") || undefined, category: request.nextUrl.searchParams.get("category") || undefined, featured: request.nextUrl.searchParams.get("featured") === "true" });
    return NextResponse.json({ data: products, meta: { total: products.length } });
  } catch (error) { return NextResponse.json({ error: "DATABASE_ERROR", message: error instanceof Error ? error.message : "Unable to load products" }, { status: 503 }); }
}

export async function POST(request: NextRequest) {
  const unauthorized = await authorizeAdminApi(request); if (unauthorized) return unauthorized;
  const parsed = productInputSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "VALIDATION_ERROR", details: parsed.error.flatten() }, { status: 400 });
  try {
    await connectMongo();
    const product = await ProductModel.create(parsed.data);
    if (parsed.data.images.length) await MediaAssetModel.updateMany({ publicId: { $in: parsed.data.images.map((image) => image.publicId) } }, { $set: { ownerType: "PRODUCT", ownerId: product._id } });
    await invalidateCache("categories");
    return NextResponse.json({ data: product }, { status: 201 });
  } catch (error) { const duplicate = error instanceof Error && error.message.includes("E11000"); return NextResponse.json({ error: duplicate ? "DUPLICATE_PRODUCT" : "DATABASE_ERROR", message: error instanceof Error ? error.message : "Unable to create product" }, { status: duplicate ? 409 : 500 }); }
}
