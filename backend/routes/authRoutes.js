import express from "express";
import {
  register, login, adminLogin,
  getProfile, updateProfile, changePassword,
  getWishlist, toggleWishlist, setupAdmin
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";
import asyncHandler from "express-async-handler";

const router = express.Router();

router.post("/register", asyncHandler(register));
router.post("/login", asyncHandler(login));
router.post("/admin-login", asyncHandler(adminLogin));
router.post("/setup-admin", asyncHandler(setupAdmin));
router.get("/profile", protect, asyncHandler(getProfile));
router.put("/profile", protect, asyncHandler(updateProfile));
router.put("/change-password", protect, asyncHandler(changePassword));

router.get("/wishlist", protect, asyncHandler(getWishlist));
router.post("/wishlist/:id", protect, asyncHandler(toggleWishlist));

export default router;
