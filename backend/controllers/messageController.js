import Message from "../models/Message.js";
import User from "../models/User.js";

const makeConversationId = (a, b, productId) =>
  [a, b].sort().join("_") + (productId ? `_${productId}` : "");

export const sendMessage = async (req, res) => {
  const { receiverId, text, productId } = req.body;
  if (!receiverId || !text) return res.status(400).json({ message: "Receiver and text required" });

  const conversationId = makeConversationId(req.user._id.toString(), receiverId, productId);

  const message = await Message.create({
    conversationId, sender: req.user._id,
    receiver: receiverId, product: productId || null, text,
  });

  const populated = await message.populate("sender", "name avatar");

  const io = req.app.get("io");
  const onlineUsers = req.app.get("onlineUsers");
  
  if (io && onlineUsers) {
    const receiverSocketId = onlineUsers.get(receiverId.toString());
    if (receiverSocketId) {
      io.to(receiverSocketId).emit("receive-message", { ...populated.toObject(), receiverId });
    }
  }

  res.status(201).json(populated);
};

export const getConversation = async (req, res) => {
  const { userId, productId } = req.params;
  const conversationId = makeConversationId(req.user._id.toString(), userId, productId);

  const messages = await Message.find({ conversationId })
    .populate("sender", "name avatar")
    .sort({ createdAt: 1 });

  await Message.updateMany(
    { conversationId, receiver: req.user._id, isRead: false },
    { isRead: true }
  );

  res.json(messages);
};

export const getMyConversations = async (req, res) => {
  const messages = await Message.find({
    $or: [{ sender: req.user._id }, { receiver: req.user._id }],
  }).populate("sender receiver", "name avatar").populate("product", "title images").sort({ createdAt: -1 });

  const conversationMap = new Map();
  messages.forEach((msg) => {
    if (!conversationMap.has(msg.conversationId)) {
      conversationMap.set(msg.conversationId, msg);
    }
  });

  res.json(Array.from(conversationMap.values()));
};

export const getUnreadCount = async (req, res) => {
  const count = await Message.countDocuments({ receiver: req.user._id, isRead: false });
  res.json({ count });
};
