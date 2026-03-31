import express from "express";
import {
  getDashboardStats, getAllProducts,
  approveProduct, rejectProduct, toggleFeatured, adminDeleteProduct,
  getAllUsers, toggleBlockUser, changeUserRole, deleteUser
} from "../controllers/adminController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import asyncHandler from "express-async-handler";

const router = express.Router();

// All admin routes protected
router.use(protect, adminOnly);

// Dashboard
router.get("/dashboard", asyncHandler(getDashboardStats));

// Products
router.get("/products", asyncHandler(getAllProducts));
router.patch("/products/:id/approve", asyncHandler(approveProduct));
router.patch("/products/:id/reject", asyncHandler(rejectProduct));
router.patch("/products/:id/featured", asyncHandler(toggleFeatured));
router.delete("/products/:id", asyncHandler(adminDeleteProduct));

// Users
router.get("/users", asyncHandler(getAllUsers));
router.patch("/users/:id/block", asyncHandler(toggleBlockUser));
router.patch("/users/:id/role", asyncHandler(changeUserRole));
router.delete("/users/:id", asyncHandler(deleteUser));

export default router;
