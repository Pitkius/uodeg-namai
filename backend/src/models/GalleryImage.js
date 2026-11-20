import mongoose from "mongoose";

const galleryImageSchema = new mongoose.Schema(
  {
    filename: { type: String, required: true, trim: true, unique: true },
    url: { type: String, required: true, trim: true },
    caption: { type: String, trim: true, maxlength: 200, default: "" },
    sortOrder: { type: Number, default: 0 },
    contentType: { type: String, default: "image/jpeg" },
    /** JPEG bytes — stored in Mongo so Hostinger redeploys don't wipe the gallery. */
    data: { type: Buffer, required: false, select: false },
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
  },
  { timestamps: true }
);

galleryImageSchema.index({ sortOrder: 1, createdAt: -1 });

export const GalleryImage = mongoose.model("GalleryImage", galleryImageSchema);
