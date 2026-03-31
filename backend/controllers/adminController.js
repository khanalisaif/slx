import Product from "../models/Product.js";
import User from "../models/User.js";
import Message from "../models/Message.js";

export const getDashboardStats = async (req, res) => {
  const [
    totalUsers, totalSellers, totalProducts,
    pendingProducts, approvedProducts, rejectedProducts,
    soldProducts
  ] = await Promise.all([
    User.countDocuments({ role: "user" }),
    User.countDocuments({ role: "seller" }),
    Product.countDocuments(),
    Product.countDocuments({ status: "pending" }),
    Product.countDocuments({ status: "approved" }),
    Product.countDocuments({ status: "rejected" }),
    Product.countDocuments({ status: "sold" }),
  ]);

  const recentProducts = await Product.find({ status: "pending" })
    .populate("seller", "name email phone")
    .sort({ createdAt: -1 })
    .limit(5);

  const recentUsers = await User.find({ role: { $ne: "admin" } })
    .sort({ createdAt: -1 })
    .limit(5)
    .select("-password");

  const categoryStats = await Product.aggregate([
    { $group: { _id: "$category", count: { $sum: 1 } } },
    { $sort: { count: -1 } },
  ]);

  res.json({
    stats: {
      totalUsers, totalSellers, totalProducts,
      pendingProducts, approvedProducts, rejectedProducts,
      soldProducts,
    },
    recentProducts,
    recentUsers,
    categoryStats,
  });
};

export const getAllProducts = async (req, res) => {
  const { status, page = 1, limit = 10 } = req.query;
  const filter = {};
  if (status) filter.status = status;

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate("seller", "name email phone")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ products, total, pages: Math.ceil(total / limit) });
};

export const approveProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Not found" });
  product.status = "approved";
  product.adminNote = "";
  await product.save();

  const io = req.app.get("io");
  if (io) io.emit("product-approved", { productId: product._id, sellerId: product.seller });

  res.json({ message: "Product approved", product });
};

export const rejectProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Not found" });
  product.status = "rejected";
  product.adminNote = req.body.reason || "Does not meet guidelines";
  await product.save();

  const io = req.app.get("io");
  if (io) io.emit("product-rejected", { productId: product._id, sellerId: product.seller });

  res.json({ message: "Product rejected", product });
};

export const toggleFeatured = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Not found" });
  product.isFeatured = !product.isFeatured;
  await product.save();
  res.json({ message: `Product ${product.isFeatured ? "featured" : "unfeatured"}`, product });
};

export const adminDeleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Not found" });
  await product.deleteOne();
  res.json({ message: "Product deleted by admin" });
};

export const getAllUsers = async (req, res) => {
  const { role, page = 1, limit = 10, search } = req.query;
  const filter = { role: { $ne: "admin" } };
  if (role) filter.role = role;
  if (search) filter.$or = [
    { name: { $regex: search, $options: "i" } },
    { email: { $regex: search, $options: "i" } },
  ];

  const total = await User.countDocuments(filter);
  const users = await User.find(filter)
    .select("-password")
    .sort({ createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ users, total, pages: Math.ceil(total / limit) });
};

export const toggleBlockUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role === "admin") return res.status(404).json({ message: "Not found" });
  user.isBlocked = !user.isBlocked;
  await user.save();
  res.json({ message: `User ${user.isBlocked ? "blocked" : "unblocked"}`, user });
};

export const changeUserRole = async (req, res) => {
  const { role } = req.body;
  if (!["user", "seller"].includes(role)) return res.status(400).json({ message: "Invalid role" });
  const user = await User.findById(req.params.id);
  if (!user || user.role === "admin") return res.status(404).json({ message: "Not found" });
  user.role = role;
  await user.save();
  res.json({ message: "Role updated", user });
};

export const deleteUser = async (req, res) => {
  const user = await User.findById(req.params.id);
  if (!user || user.role === "admin") return res.status(404).json({ message: "Not found" });
  await Product.deleteMany({ seller: user._id });
  await user.deleteOne();
  res.json({ message: "User deleted" });
};
