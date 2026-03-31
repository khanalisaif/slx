import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User.js";

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRE || "30d" });

export const register = async (req, res) => {
  const { name, email, password, phone, role, city } = req.body;

  if (!name || !email || !password || !phone)
    return res.status(400).json({ message: "All fields required" });

  const exists = await User.findOne({ email });
  if (exists) return res.status(400).json({ message: "Email already registered" });

  const allowedRoles = ["user", "seller"];
  const userRole = allowedRoles.includes(role) ? role : "user";

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await User.create({
    name, email, password: hashedPassword, phone,
    role: userRole, city: city || "",
    isVerified: true,
  });

  res.status(201).json({
    _id: user._id, name: user.name, email: user.email,
    role: user.role, phone: user.phone, city: user.city,
    wishlist: user.wishlist,
    token: generateToken(user._id),
  });
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Email and password required" });

  const user = await User.findOne({ email });
  if (!user) return res.status(401).json({ message: "Invalid credentials" });
  if (user.isBlocked) return res.status(403).json({ message: "Account has been blocked" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ message: "Invalid credentials" });

  res.json({
    _id: user._id, name: user.name, email: user.email,
    role: user.role, phone: user.phone, city: user.city,
    wishlist: user.wishlist, avatar: user.avatar, token: generateToken(user._id),
  });
};

export const adminLogin = async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: "Email and password required" });

  const user = await User.findOne({ email, role: "admin" });
  if (!user) return res.status(401).json({ message: "Invalid admin credentials" });

  const match = await bcrypt.compare(password, user.password);
  if (!match) return res.status(401).json({ message: "Invalid admin credentials" });

  res.json({
    _id: user._id, name: user.name, email: user.email,
    role: user.role, token: generateToken(user._id),
  });
};

export const getProfile = async (req, res) => {
  const user = await User.findById(req.user._id).select("-password");
  res.json(user);
};

export const updateProfile = async (req, res) => {
  const user = await User.findById(req.user._id);
  const { name, phone, city } = req.body;
  if (name !== undefined) user.name = name;
  if (phone !== undefined) user.phone = phone;
  if (city !== undefined) user.city = city;
  await user.save();
  res.json({ _id: user._id, name: user.name, email: user.email, role: user.role, phone: user.phone, city: user.city });
};

export const changePassword = async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  const user = await User.findById(req.user._id);
  const match = await bcrypt.compare(currentPassword, user.password);
  if (!match) return res.status(400).json({ message: "Current password is incorrect" });
  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();
  res.json({ message: "Password changed successfully" });
};

export const toggleWishlist = async (req, res) => {
  const user = await User.findById(req.user._id);
  const productId = req.params.id;

  if (user.wishlist.includes(productId)) {
    user.wishlist = user.wishlist.filter(id => id.toString() !== productId);
  } else {
    user.wishlist.push(productId);
  }

  await user.save();
  res.json({ wishlist: user.wishlist });
};

export const getWishlist = async (req, res) => {
  const user = await User.findById(req.user._id).populate({
    path: 'wishlist',
    populate: { path: 'seller', select: 'name avatar' }
  });
  res.json(user.wishlist);
};

export const setupAdmin = async (req, res) => {
  const adminExists = await User.findOne({ role: "admin" });
  if (adminExists) return res.status(403).json({ message: "Admin already exists" });

  const adminEmail = process.env.ADMIN_EMAIL;
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminEmail || !adminPassword) {
    return res.status(500).json({ message: "Admin credentials not configured in environment variables" });
  }

  const hashedPassword = await bcrypt.hash(adminPassword, 10);
  const admin = await User.create({
    name: "Super Admin", 
    email: adminEmail, 
    password: hashedPassword,
    role: "admin", 
    phone: "0000000000", 
    isVerified: true,
  });

  res.status(201).json({
    _id: admin._id, name: admin.name, email: admin.email, role: admin.role,
    token: generateToken(admin._id),
  });
};
