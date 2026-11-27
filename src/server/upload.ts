import { v2 as cloudinary } from "cloudinary";
import { mkdir, writeFile } from "fs/promises";
import path from "path";
import { randomUUID } from "crypto";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

/** Identify the real image type from magic bytes instead of trusting the client's MIME type. */
export function sniffImage(buf: Buffer): { ext: "jpg" | "png" | "webp" } | null {
  if (buf.length > 12 && buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return { ext: "jpg" };
  if (buf.length > 8 && buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { ext: "png" };
  if (buf.length > 12 && buf.subarray(0, 4).toString() === "RIFF" && buf.subarray(8, 12).toString() === "WEBP") return { ext: "webp" };
  return null;
}

const cloudinaryConfigured = () =>
  Boolean(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET);

/** Returns a public URL. Cloudinary when configured; local public/uploads in development only. */
export async function storeImage(buf: Buffer, ext: string): Promise<string> {
  if (cloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    return new Promise((resolve, reject) => {
      cloudinary.uploader
        .upload_stream(
          { folder: "clothing-store/products", resource_type: "image", transformation: [{ width: 2000, height: 2000, crop: "limit" }, { quality: "auto" }] },
          (err, result) => (err || !result ? reject(err ?? new Error("Upload failed")) : resolve(result.secure_url)),
        )
        .end(buf);
    });
  }
  if (process.env.NODE_ENV === "production") throw new Error("Image storage is not configured (Cloudinary variables missing)");

  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  const name = `${randomUUID()}.${ext}`;
  await writeFile(path.join(dir, name), buf);
  return `/uploads/${name}`;
}
