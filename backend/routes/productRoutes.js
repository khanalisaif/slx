import express from "express";
import {
  createProduct, getApprovedProducts, getProductById,
  getSellerProducts, updateProduct, deleteProduct, markAsSold
} from "../controllers/productController.js";
import { protect, sellerOrAdmin, optionalProtect } from "../middleware/authMiddleware.js";
import { upload } from "../config/multer.js";
import asyncHandler from "express-async-handler";

const router = express.Router();

// Public / Optional Auth
router.get("/", asyncHandler(getApprovedProducts));
router.get("/:id", optionalProtect, asyncHandler(getProductById));

// Seller / Admin protected
router.post("/", protect, sellerOrAdmin, upload.array("images", 6), asyncHandler(createProduct));
router.get("/seller/my-products", protect, sellerOrAdmin, asyncHandler(getSellerProducts));
router.put("/:id", protect, sellerOrAdmin, upload.array("images", 6), asyncHandler(updateProduct));
router.delete("/:id", protect, sellerOrAdmin, asyncHandler(deleteProduct));
router.patch("/:id/sold", protect, sellerOrAdmin, asyncHandler(markAsSold));

export default router;
