
import express from "express";
import auth from "../middleware/auth.js";
import {
  getExpenses,
  getExpenseById,
  createExpense,
  updateExpense,
  deleteExpense,
  getExpensesByCategory,
  getMonthlySummary
} from "../controllers/expenseController.js";

const router = express.Router();


router.use(auth);

router.get("/", getExpenses);
router.get("/category/:category", getExpensesByCategory);
router.get("/summary/:year/:month", getMonthlySummary); 
router.post("/", createExpense);
router.get("/:id", getExpenseById);
router.put("/:id", updateExpense);
router.delete("/:id", deleteExpense);

export default router;
