import { v2 as cloudinary } from "cloudinary";

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

/**
 * Extrai o public_id de uma URL do Cloudinary para deleção
 */
export function extractPublicId(url: string): string | null {
  if (!url || !url.includes("cloudinary.com")) return null;
  try {
    const parts = url.split("/upload/");
    if (parts.length < 2) return null;
    const afterUpload = parts[1];
    // Remove versão (ex: v1700000000/) se presente
    const cleanPath = afterUpload.replace(/^v\d+\//, "");
    // Remove extensão
    const lastDotIndex = cleanPath.lastIndexOf(".");
    return lastDotIndex !== -1 ? cleanPath.substring(0, lastDotIndex) : cleanPath;
  } catch {
    return null;
  }
}

/**
 * Remove com segurança um asset do Cloudinary para conformidade LGPD e economia de storage
 */
export async function deleteCloudinaryAsset(
  url: string,
  resourceType: "image" | "raw" | "video" = "image"
): Promise<boolean> {
  const publicId = extractPublicId(url);
  if (!publicId) return false;
  try {
    const result = await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
    return result.result === "ok";
  } catch (err) {
    console.warn(`[Cloudinary Cleanup] Falha ao deletar asset ${publicId}:`, err);
    return false;
  }
}

export default cloudinary;
