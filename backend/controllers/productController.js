import Product from "../models/Product.js";

const bufferToBase64 = (file) => {
  const base64 = file.buffer.toString("base64");
  return `data:${file.mimetype};base64,${base64}`;
};

export const createProduct = async (req, res) => {
  const { title, description, price, category, condition, location } = req.body;
  if (!title || !description || !price || !category || !location)
    return res.status(400).json({ message: "All fields required" });

  let images = [];
  if (req.files && req.files.length > 0) {
    images = req.files.map((f) => bufferToBase64(f));
  } else if (req.body.images) {
    images = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
  }

  const product = await Product.create({
    title, description, price, category,
    condition: condition || "Good", location, images,
    seller: req.user._id, status: "pending",
  });

  const io = req.app.get("io");
  if (io) io.emit("new-product-pending", { product });
  res.status(201).json(product);
};

export const getApprovedProducts = async (req, res) => {
  const { category, search, minPrice, maxPrice, location, page = 1, limit = 12 } = req.query;
  const filter = { status: "approved" };

  if (category && category !== "All") filter.category = category;
  if (location) filter.location = { $regex: location, $options: "i" };
  if (minPrice || maxPrice) {
    filter.price = {};
    if (minPrice) filter.price.$gte = Number(minPrice);
    if (maxPrice) filter.price.$lte = Number(maxPrice);
  }
  if (search) filter.$text = { $search: search };

  const total = await Product.countDocuments(filter);
  const products = await Product.find(filter)
    .populate("seller", "name phone city avatar")
    .sort({ isFeatured: -1, createdAt: -1 })
    .skip((page - 1) * limit)
    .limit(Number(limit));

  res.json({ products, total, pages: Math.ceil(total / limit), currentPage: Number(page) });
};

export const getProductById = async (req, res) => {
  const product = await Product.findById(req.params.id).populate("seller", "name phone city avatar email createdAt");
  if (!product) return res.status(404).json({ message: "Product not found" });
  if (product.status !== "approved") {
    if (!req.user || (req.user._id.toString() !== product.seller._id.toString() && req.user.role !== "admin")) {
      return res.status(403).json({ message: "Product not available" });
    }
  }
  res.json(product);
};

export const getSellerProducts = async (req, res) => {
  const { status } = req.query;
  const filter = { seller: req.user._id };
  if (status) filter.status = status;
  const products = await Product.find(filter).sort({ createdAt: -1 });
  res.json(products);
};

export const updateProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  if (product.seller.toString() !== req.user._id.toString())
    return res.status(403).json({ message: "Not authorized" });

  const { title, description, price, category, condition, location } = req.body;
  if (title) product.title = title;
  if (description) product.description = description;
  if (price) product.price = price;
  if (category) product.category = category;
  if (condition) product.condition = condition;
  if (location) product.location = location;

  if (req.files && req.files.length > 0) {
    product.images = req.files.map((f) => bufferToBase64(f));
  } else if (req.body.images) {
    product.images = Array.isArray(req.body.images) ? req.body.images : [req.body.images];
  }

  if (product.status === "rejected") product.status = "pending";
  await product.save();
  res.json(product);
};

export const deleteProduct = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Product not found" });
  if (product.seller.toString() !== req.user._id.toString() && req.user.role !== "admin")
    return res.status(403).json({ message: "Not authorized" });
  await product.deleteOne();
  res.json({ message: "Product deleted" });
};

export const markAsSold = async (req, res) => {
  const product = await Product.findById(req.params.id);
  if (!product) return res.status(404).json({ message: "Not found" });
  if (product.seller.toString() !== req.user._id.toString())
    return res.status(403).json({ message: "Not authorized" });
  product.status = "sold";
  await product.save();
  res.json(product);
};
