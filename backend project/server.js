import express from "express";
import dotenv from "dotenv";
import helmet from "helmet";
import cors from "cors";
import morgan from "morgan";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import expenseRoutes from "./routes/expenses.js";
import errorHandler from "./middleware/errorHandler.js";
import rateLimiter from "./middleware/rateLimiter.js";
import path from "path";

dotenv.config();

const PORT = process.env.PORT || 5000;
const NODE_ENV = process.env.NODE_ENV || "development";

const app = express();

app.use(express.json());
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:5000', 'http://127.0.0.1:3000', 'http://127.0.0.1:5000'],
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(morgan("dev"));

// connect to mongodb
connectDB();

// ❌ DISABLED RATE LIMITER FOR NOW (important)
app.use("/api/auth", rateLimiter);

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/expenses", expenseRoutes);

// IMPORTANT FIX: handles folder names with spaces
const __dirname = path.resolve();

// serve static frontend
app.use(express.static(path.resolve(__dirname, "frontend")));

// SPA fallback
app.get(/^(?!\/api).*/, (req, res) => {
  res.sendFile(path.resolve(__dirname, "frontend", "index.html"));
});

// 404 for API only
app.use((req, res, next) =>
  res.status(404).json({ message: "Route not found" })
);

// custom error handling
app.use(errorHandler);

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running in ${NODE_ENV} mode on port ${PORT}`);
});
