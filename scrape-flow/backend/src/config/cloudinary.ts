import { v2 as cloudinary } from "cloudinary";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import multer from "multer";
import logger from "./logger";

export function configureCloudinary(): void {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    logger.warn("Cloudinary not configured — file uploads will be disabled");
    return;
  }

  cloudinary.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
  logger.info("Cloudinary configured");
}

export function createUploader(folder: string) {
  const storage = new CloudinaryStorage({
    cloudinary,
    params: {
      folder: `supportdesk/${folder}`,
      allowed_formats: ["jpg", "jpeg", "png", "gif", "webp", "pdf", "docx", "txt"],
      resource_type: "auto",
    } as any,
  });

  return multer({ storage, limits: { fileSize: 10 * 1024 * 1024 } });
}
