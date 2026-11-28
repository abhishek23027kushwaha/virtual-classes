import { v2 as cloudinary } from "cloudinary";
import fs from "fs";

const configureCloudinary = (): void => {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
  });
};

export const thumbUrl = (publicId: string, width = 800): string => {
  configureCloudinary();
  return cloudinary.url(publicId, {
    fetch_format: "auto",
    quality: "auto",
    secure: true,
    crop: "fill",
    width,
  });
};

export const optimizeCloudinaryUrl = (
  url?: string | null,
  width = 800
): string | undefined | null => {
  if (!url) return url;
  try {
    const parsed = new URL(url);
    const marker = "/image/upload/";
    const markerIndex = parsed.pathname.indexOf(marker);
    if (parsed.hostname !== "res.cloudinary.com" || markerIndex === -1) {
      return url;
    }
    const prefix = parsed.pathname.slice(0, markerIndex + marker.length);
    const suffix = parsed.pathname.slice(markerIndex + marker.length);
    if (suffix.startsWith("f_auto,")) {
      return url;
    }
    parsed.protocol = "https:";
    parsed.pathname = `${prefix}f_auto,q_auto,c_fill,w_${width}/${suffix}`;
    return parsed.toString();
  } catch {
    return url;
  }
};

export const withOptimizedThumbnail = <
  T extends { toObject(): { thumbnail?: string } }
>(
  doc: T
) => {
  const obj = doc.toObject();
  if (obj.thumbnail) {
    obj.thumbnail = optimizeCloudinaryUrl(obj.thumbnail) ?? obj.thumbnail;
  }
  return obj;
};

const uploadOnCloudinary = async (
  filePath?: string | null
): Promise<string | null> => {
  configureCloudinary();
  try {
    if (!filePath) {
      return null;
    }
    const uploadResult = await cloudinary.uploader.upload(filePath, {
      resource_type: "auto",
    });
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    return uploadResult.secure_url;
  } catch (error: unknown) {
    if (filePath && fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    const errorMessage = error instanceof Error ? error.message : error;
    console.error("Cloudinary upload failed:", errorMessage);
    return null;
  }
};

export default uploadOnCloudinary;
