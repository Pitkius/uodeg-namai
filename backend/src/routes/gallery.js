import express from "express";
import crypto from "crypto";
import multer from "multer";
import { asyncHandler } from "../utils/asyncHandler.js";
import { requireAuth, requireAdmin } from "../middleware/auth.js";
import { env } from "../config/env.js";
import { GalleryImage } from "../models/GalleryImage.js";
import { optimizePhotoBuffer } from "../utils/optimizePhoto.js";
import { badRequest, notFound } from "../utils/httpError.js";

export const galleryRouter = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: env.maxUploadMb * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!file.mimetype.startsWith("image/")) return cb(new Error("Only images allowed"));
    cb(null, true);
  }
});

const publicFields = "_id filename url caption sortOrder createdAt";

/** Drop DB rows whose image bytes were lost (e.g. old disk-only uploads after redeploy). */
export async function purgeOrphanGalleryImages() {
  const result = await GalleryImage.deleteMany({
    $or: [{ data: { $exists: false } }, { data: null }]
  });
  return result.deletedCount || 0;
}

/** Public list — only images that still have binary data. */
galleryRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    await purgeOrphanGalleryImages();

    const images = await GalleryImage.find({ data: { $exists: true, $ne: null } })
      .sort({ sortOrder: 1, createdAt: -1 })
      .select(publicFields)
      .lean();
    res.json({ images });
  })
);

/** Public image file — served from MongoDB (survives Hostinger redeploys). */
galleryRouter.get(
  "/file/:filename",
  asyncHandler(async (req, res) => {
    const filename = String(req.params.filename || "").trim();
    const base = filename.split(/[/\\]/).pop();
    if (!base || base !== filename) throw badRequest("Invalid path");

    const image = await GalleryImage.findOne({ filename: base }).select("+data contentType filename");
    if (!image?.data?.length) throw notFound("File not found");

    res.setHeader("Content-Type", image.contentType || "image/jpeg");
    res.setHeader("Cache-Control", "public, max-age=86400");
    res.setHeader("Cross-Origin-Resource-Policy", "same-site");
    return res.send(Buffer.from(image.data));
  })
);

/** Admin upload — bytes stored in MongoDB. */
galleryRouter.post(
  "/",
  requireAuth,
  requireAdmin,
  upload.single("photo"),
  asyncHandler(async (req, res) => {
    if (!req.file?.buffer?.length) throw badRequest("No file uploaded");

    const count = await GalleryImage.countDocuments({ data: { $exists: true, $ne: null } });
    if (count >= env.maxGalleryPhotos) {
      throw badRequest(`Galerijoje galima turėti daugiausia ${env.maxGalleryPhotos} nuotraukų`);
    }

    let jpegBuffer;
    try {
      jpegBuffer = await optimizePhotoBuffer(req.file.buffer);
    } catch {
      throw badRequest("Netinkamas paveikslėlis. Įkelkite tikras nuotraukas (JPG/PNG/WebP).");
    }

    const filename = `${Date.now()}_${crypto.randomBytes(8).toString("hex")}.jpg`;
    const caption = String(req.body?.caption || "").trim().slice(0, 200);
    const url = `/api/gallery/file/${filename}`;

    const image = await GalleryImage.create({
      filename,
      url,
      caption,
      sortOrder: count,
      contentType: "image/jpeg",
      data: jpegBuffer,
      uploadedBy: req.user._id
    });

    res.status(201).json({
      image: {
        _id: image._id,
        filename: image.filename,
        url: image.url,
        caption: image.caption,
        sortOrder: image.sortOrder,
        createdAt: image.createdAt
      }
    });
  })
);

/** Admin update caption. */
galleryRouter.patch(
  "/:id",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const caption = String(req.body?.caption || "").trim().slice(0, 200);
    const image = await GalleryImage.findByIdAndUpdate(
      req.params.id,
      { $set: { caption } },
      { new: true }
    ).select(publicFields);
    if (!image) throw notFound("Nuotrauka nerasta");
    res.json({ image });
  })
);

/** Admin delete. */
galleryRouter.delete(
  "/:id",
  requireAuth,
  requireAdmin,
  asyncHandler(async (req, res) => {
    const image = await GalleryImage.findById(req.params.id);
    if (!image) throw notFound("Nuotrauka nerasta");

    await GalleryImage.deleteOne({ _id: image._id });
    res.json({ ok: true });
  })
);
