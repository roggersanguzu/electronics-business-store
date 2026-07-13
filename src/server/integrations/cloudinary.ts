import { v2 as cloudinary } from "cloudinary";
import { requireEnv } from "@/server/config/env";

let configured = false;
export function getCloudinary() {
  if (!configured) {
    cloudinary.config({
      cloud_name: requireEnv("CLOUDINARY_CLOUD_NAME"),
      api_key: requireEnv("CLOUDINARY_API_KEY"),
      api_secret: requireEnv("CLOUDINARY_API_SECRET"),
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
}

export function createUploadSignature(folder = "musema/products") {
  const timestamp = Math.floor(Date.now() / 1000);
  const normalizedFolder = folder.startsWith("musema/") ? folder : "musema/products";
  const signature = getCloudinary().utils.api_sign_request(
    { timestamp, folder: normalizedFolder },
    requireEnv("CLOUDINARY_API_SECRET"),
  );
  return { timestamp, folder: normalizedFolder, signature, cloudName: requireEnv("CLOUDINARY_CLOUD_NAME"), apiKey: requireEnv("CLOUDINARY_API_KEY") };
}

export async function deleteCloudinaryAsset(publicId: string, resourceType: "image" | "video" | "raw" = "image") {
  return getCloudinary().uploader.destroy(publicId, { resource_type: resourceType, invalidate: true });
}
