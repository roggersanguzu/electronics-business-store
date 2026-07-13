import { hash } from "bcryptjs";
import mongoose from "mongoose";
import { connectMongo } from "@/server/db/mongodb";
import { CategoryModel } from "@/server/db/models/category";
import { ProductModel } from "@/server/db/models/product";
import { SystemSettingModel } from "@/server/db/models/system-setting";
import { UserModel } from "@/server/db/models/user";

const categorySeeds = [
  { name: "Computers", slug: "computers", sortOrder: 1 },
  { name: "Smartphones", slug: "smartphones", sortOrder: 2 },
  { name: "Televisions", slug: "televisions", sortOrder: 3 },
  { name: "Audio", slug: "audio", sortOrder: 4 },
  { name: "Networking", slug: "networking", sortOrder: 5 },
  { name: "Accessories", slug: "accessories", sortOrder: 6 },
];

const productSeeds = [
  { sku: "ME-1001", slug: "hp-elitebook-840-g8", name: "HP EliteBook 840 G8", category: "computers", brand: "HP", price: 2450000, compareAtPrice: 2700000, stockOnHand: 12, description: "14-inch business laptop, Intel Core i5, 16GB RAM and 512GB SSD.", isFeatured: true, ratingAverage: 4.8 },
  { sku: "ME-1002", slug: "samsung-galaxy-a55", name: "Samsung Galaxy A55 5G", category: "smartphones", brand: "Samsung", price: 1650000, stockOnHand: 7, description: "128GB storage, brilliant AMOLED display and dependable all-day battery.", isFeatured: true, ratingAverage: 4.7 },
  { sku: "ME-1003", slug: "sony-55-4k-smart-tv", name: 'Sony 55" 4K Smart TV', category: "televisions", brand: "Sony", price: 3200000, compareAtPrice: 3490000, stockOnHand: 3, description: "Crisp 4K HDR picture, Google TV and immersive Dolby Audio.", isFeatured: true, ratingAverage: 4.9 },
  { sku: "ME-1004", slug: "jbl-tune-770nc", name: "JBL Tune 770NC", category: "audio", brand: "JBL", price: 480000, stockOnHand: 18, description: "Wireless over-ear headphones with adaptive noise cancelling.", isFeatured: true, ratingAverage: 4.6 },
  { sku: "ME-1005", slug: "tp-link-archer-c6", name: "TP-Link Archer C6 Router", category: "networking", brand: "TP-Link", price: 235000, stockOnHand: 5, description: "Dual-band gigabit Wi-Fi router for reliable home and office coverage.", ratingAverage: 4.5 },
  { sku: "ME-1006", slug: "anker-powercore-20k", name: "Anker PowerCore 20K", category: "accessories", brand: "Anker", price: 265000, stockOnHand: 0, description: "High-capacity portable power bank with fast USB charging.", ratingAverage: 4.7 },
];

async function seed() {
  const email = process.env.PRIMARY_ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.PRIMARY_ADMIN_PASSWORD;
  if (!email || !password || password.length < 8) throw new Error("Set PRIMARY_ADMIN_EMAIL and PRIMARY_ADMIN_PASSWORD (at least 8 characters) in .env");
  if (!process.env.MONGODB_URI?.trim()) throw new Error("Add MONGODB_URI to .env before running npm run db:seed");
  await connectMongo();
  for (const category of categorySeeds) await CategoryModel.findOneAndUpdate({ slug: category.slug }, { $set: category }, { upsert: true, returnDocument: "after", runValidators: true });
  const categories = await CategoryModel.find({ slug: { $in: categorySeeds.map((item) => item.slug) } }).lean();
  const categoryIds = new Map(categories.map((item) => [item.slug, item._id]));
  for (const item of productSeeds) {
    const { category, ...product } = item;
    await ProductModel.findOneAndUpdate({ sku: product.sku }, { $set: { ...product, categoryId: categoryIds.get(category), status: "ACTIVE", lowStockThreshold: 5 }, $setOnInsert: { images: [] } }, { upsert: true, returnDocument: "after", runValidators: true });
  }
  const name = email.split("@")[0].split(/[._-]/);
  const passwordHash = await hash(password, 12);
  await UserModel.findOneAndUpdate(
    { email },
    {
      $set: {
        passwordHash,
        role: "SUPER_ADMIN",
        status: "ACTIVE",
        emailVerifiedAt: new Date(),
      },
      $setOnInsert: {
        email,
        firstName: name[0] || "Primary",
        lastName: name[1] || "Administrator",
      },
    },
    { upsert: true, returnDocument: "after", runValidators: true },
  );
  await SystemSettingModel.findOneAndUpdate(
    { key: "businessProfile" },
    { $set: { value: { businessName: "Musema Electronics", email: "support@musemaelectronics.com", phone: "+256753279874", address: "Kampala, Uganda", currency: "UGX", timezone: "Africa/Kampala", taxId: "", lowStockThreshold: 5 } } },
    { upsert: true },
  );
  await Promise.all([CategoryModel.syncIndexes(), ProductModel.syncIndexes(), UserModel.syncIndexes()]);
  console.log(`Seeded ${categorySeeds.length} categories, ${productSeeds.length} products, settings, and primary administrator ${email}.`);
}

seed().catch((error) => { console.error(error); process.exitCode = 1; }).finally(async () => { await mongoose.disconnect(); });
