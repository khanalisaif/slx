import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    price: { type: Number, required: true },
    category: {
      type: String,
      required: true,
      enum: [
        "Electronics", "Mobiles", "Cars", "Bikes", "Furniture",
        "Fashion", "Books", "Sports", "Home Appliances", "Other"
      ],
    },
    condition: { type: String, enum: ["New", "Like New", "Good", "Fair", "Poor"], default: "Good" },
    images: [{ type: String }],
    location: { type: String, required: true },
    seller: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected", "sold"],
      default: "pending",
    },
    adminNote: { type: String, default: "" },
    views: { type: Number, default: 0 },
    isFeatured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

productSchema.index({ title: "text", description: "text" });

export default mongoose.model("Product", productSchema);
