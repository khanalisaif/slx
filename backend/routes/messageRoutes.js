import express from "express";
import {
  sendMessage, getConversation,
  getMyConversations, getUnreadCount
} from "../controllers/messageController.js";
import { protect } from "../middleware/authMiddleware.js";
import asyncHandler from "express-async-handler";

const router = express.Router();

router.use(protect);

router.post("/", asyncHandler(sendMessage));
router.get("/conversations", asyncHandler(getMyConversations));
router.get("/unread-count", asyncHandler(getUnreadCount));
router.get("/:userId/:productId", asyncHandler(getConversation));
router.get("/:userId", asyncHandler(getConversation));

export default router;
