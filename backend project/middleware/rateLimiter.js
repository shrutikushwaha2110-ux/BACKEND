
import rateLimit from "express-rate-limit";

const windowMs = parseInt(process.env.RATE_LIMIT_WINDOW_MS, 10) || 60_000; // ms
const max = parseInt(process.env.RATE_LIMIT_MAX, 10) || 20;

const limiter = rateLimit({
  windowMs,
  max,
  message: { message: "Too many requests, please try again later." },
  standardHeaders: true,
  legacyHeaders: false
});

export default limiter;
