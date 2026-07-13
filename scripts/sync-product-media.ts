import mongoose from "mongoose";
import { connectMongo } from "@/server/db/mongodb";
import { MediaAssetModel } from "@/server/db/models/media-asset";
import { ProductModel } from "@/server/db/models/product";
import { getCloudinary } from "@/server/integrations/cloudinary";

const productMedia = [
  {
    sku: "ME-1001",
    source: "https://www.stasonline.ro/image/cache/catalog/import/laptop-hp-elitebook-840-g8-14inch-intel-core-i5-1135g7-14inch-ram-8gb-ssd-256gb-intel-iris-xe-graphics-windows-10-pro-silver-idpn-336d5ea-abb-2-600x315-70.png",
    alt: "HP EliteBook 840 G8 business laptop",
  },
  {
    sku: "ME-1002",
    source: "https://api.samsungmobilepress.com/api/v1/file/FBE41F600B7917C199C01E3D15C17AFB3F1FD1C32B128A7A5EA9F2899425A7083AD1FBD7973313C9381AC2B68AEF04CB0898EBFEFA9E3B0E2ACC07FFD66B49CC05E613A5C397A05D30A0437BF30C314AE486D6C6C58B7F543331E18A09F97BA2D6E7B60474D759A8FB2711094C6D38714969BE4822A2642309065E24FB31E338",
    alt: "Samsung Galaxy A55 5G smartphone",
  },
  {
    sku: "ME-1003",
    source: "https://bluebreezestore.com/wp-content/uploads/2024/06/KD55X75K.jpeg",
    alt: "Sony Bravia 55 inch 4K smart television",
  },
  {
    sku: "ME-1004",
    source: "https://admin.js.qa/cdn-cgi/image/format=webp,quality=80/media/catalog/product/3/0/301001000000562.jpg",
    alt: "JBL Tune 770NC wireless headphones",
  },
  {
    sku: "ME-1005",
    source: "https://static.tp-link.com/upload/image-line/Archer_C6_EU_6.0_overview_01_large_20250919062247p.jpg",
    alt: "TP-Link Archer C6 wireless router",
  },
  {
    sku: "ME-1006",
    source: "https://cdn.shopify.com/s/files/1/0493/9834/9974/files/A1268013_1_1600x.png?v=1750823226",
    alt: "Anker PowerCore 20K portable power bank",
  },
] as const;

async function syncProductMedia() {
  await connectMongo();
  const cloudinary = getCloudinary();

  for (const item of productMedia) {
    const product = await ProductModel.findOne({ sku: item.sku });
    if (!product) throw new Error(`Product ${item.sku} does not exist. Run npm run db:seed first.`);

    const result = await cloudinary.uploader.upload(item.source, {
      public_id: item.sku.toLowerCase(),
      folder: "musema/products/catalog",
      overwrite: true,
      invalidate: true,
      resource_type: "image",
      transformation: [{ width: 1200, height: 900, crop: "limit", quality: "auto", fetch_format: "auto" }],
    });
    const image = {
      publicId: result.public_id,
      secureUrl: result.secure_url,
      alt: item.alt,
      width: result.width,
      height: result.height,
      format: result.format,
      bytes: result.bytes,
      sortOrder: 0,
    };

    product.set("images", [image]);
    await product.save();
    await MediaAssetModel.findOneAndUpdate(
      { publicId: result.public_id },
      { $set: { ...image, resourceType: "image", folder: "musema/products/catalog", ownerType: "PRODUCT", ownerId: product._id } },
      { upsert: true, returnDocument: "after", runValidators: true },
    );
    console.log(`Synced ${item.sku} media to Cloudinary.`);
  }
}

syncProductMedia()
  .catch((error) => { console.error(error); process.exitCode = 1; })
  .finally(async () => { await mongoose.disconnect(); });
