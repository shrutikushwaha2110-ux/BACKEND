
import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const createToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("JWT_SECRET is not defined");
  const expiresIn = process.env.TOKEN_EXPIRES_IN || "7d";
  return jwt.sign({ id: user._id, email: user.email }, secret, { expiresIn });
};

export const register = async (req, res, next) => {
  try {
    let { name, email, password } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "All fields are required." });

    email = email.toLowerCase().trim();

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: "Email already registered." });

    const saltRounds = parseInt(process.env.SALT_ROUNDS, 10) || 10;
    const salt = await bcrypt.genSalt(saltRounds);
    const hash = await bcrypt.hash(password, salt);

    const user = await User.create({ name, email, password: hash });

    const token = createToken(user);
    const safeUser = { id: user._id, name: user.name, email: user.email };

    return res.status(201).json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    let { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ message: "All fields are required." });

    email = email.toLowerCase().trim();

    const user = await User.findOne({ email }).select("+password");
    if (!user) return res.status(401).json({ message: "Invalid credentials." });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid credentials." });

    const token = createToken(user);
    const safeUser = { id: user._id, name: user.name, email: user.email };

    return res.json({ token, user: safeUser });
  } catch (err) {
    next(err);
  }
};
