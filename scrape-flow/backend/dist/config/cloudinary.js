"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.configureCloudinary = configureCloudinary;
exports.createUploader = createUploader;
const cloudinary_1 = require("cloudinary");
const multer_storage_cloudinary_1 = require("multer-storage-cloudinary");
const multer_1 = __importDefault(require("multer"));
const logger_1 = __importDefault(require("./logger"));
function configureCloudinary() {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;
    if (!cloudName || !apiKey || !apiSecret) {
        logger_1.default.warn("Cloudinary not configured — file uploads will be disabled");
        return;
    }
    cloudinary_1.v2.config({ cloud_name: cloudName, api_key: apiKey, api_secret: apiSecret });
    logger_1.default.info("Cloudinary configured");
}
function createUploader(folder) {
    const storage = new multer_storage_cloudinary_1.CloudinaryStorage({
        cloudinary: cloudinary_1.v2,
        params: {
            folder: `supportdesk/${folder}`,
            allowed_formats: ["jpg", "jpeg", "png", "gif", "webp", "pdf", "docx", "txt"],
            resource_type: "auto",
        },
    });
    return (0, multer_1.default)({ storage, limits: { fileSize: 10 * 1024 * 1024 } });
}
//# sourceMappingURL=cloudinary.js.map