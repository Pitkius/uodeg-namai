import path from "path";
import fs from "fs/promises";
import crypto from "crypto";
import sharp from "sharp";

async function toOptimizedJpeg(input) {
  const meta = await sharp(input).metadata();
  if (!meta.format || meta.format === "svg") {
    throw new Error("Unsupported or invalid image");
  }

  const buffer = await sharp(input)
    .rotate()
    .resize({
      width: 1920,
      height: 1920,
      fit: "inside",
      withoutEnlargement: true
    })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();

  return buffer;
}

/** Resize + JPEG compress from a Buffer; throws if not a real image. */
export async function optimizePhotoBuffer(inputBuffer) {
  return toOptimizedJpeg(inputBuffer);
}

/** Resize + JPEG compress; throws if file is not a real image. */
export async function optimizePhotoFile(inputPath) {
  const buffer = await toOptimizedJpeg(inputPath);
  const dir = path.dirname(inputPath);
  const finalFilename = `${path.basename(inputPath, path.extname(inputPath))}.jpg`;
  const finalPath = path.join(dir, finalFilename);
  const tmpPath = path.join(dir, `.opt-${Date.now()}-${crypto.randomBytes(4).toString("hex")}.jpg`);

  await fs.writeFile(tmpPath, buffer);
  await fs.unlink(inputPath).catch(() => {});
  await fs.rename(tmpPath, finalPath);

  return { path: finalPath, filename: finalFilename, buffer };
}
