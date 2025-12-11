
import Expense from "../models/Expense.js";
import mongoose from "mongoose";


export const getExpenses = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const expenses = await Expense.find({ user: userId }).sort({ date: -1 });
    return res.json({ expenses });
  } catch (err) {
    next(err);
  }
};

export const getExpenseById = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "Invalid expense id" });

    const expense = await Expense.findById(id);
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    if (String(expense.user) !== String(req.user._id)) return res.status(403).json({ message: "Forbidden" });

    return res.json({ expense });
  } catch (err) {
    next(err);
  }
};


export const createExpense = async (req, res, next) => {
  try {
    const userId = req.user._id;
    const { title, amount, category, date, notes } = req.body;

    if (!title || amount === undefined || !category) {
      return res.status(400).json({ message: "title, amount and category are required" });
    }

    const expense = await Expense.create({
      user: userId,
      title,
      amount,
      category,
      date: date ? new Date(date) : new Date(),
      notes: notes || ""
    });

    return res.status(201).json({ expense });
  } catch (err) {
    next(err);
  }
};


export const updateExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "Invalid expense id" });

    const expense = await Expense.findById(id);
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    if (String(expense.user) !== String(req.user._id)) return res.status(403).json({ message: "Forbidden" });

    const { title, amount, category, date, notes } = req.body;
    expense.title = title ?? expense.title;
    expense.amount = amount ?? expense.amount;
    expense.category = category ?? expense.category;
    expense.date = date ? new Date(date) : expense.date;
    expense.notes = notes ?? expense.notes;

    await expense.save();
    return res.json({ expense });
  } catch (err) {
    next(err);
  }
};


export const deleteExpense = async (req, res, next) => {
  try {
    const { id } = req.params;
    if (!mongoose.isValidObjectId(id)) return res.status(400).json({ message: "Invalid expense id" });

    const expense = await Expense.findById(id);
    if (!expense) return res.status(404).json({ message: "Expense not found" });
    if (String(expense.user) !== String(req.user._id)) return res.status(403).json({ message: "Forbidden" });

    await expense.deleteOne();
    return res.json({ message: "Expense deleted" });
  } catch (err) {
    next(err);
  }
};


export const getExpensesByCategory = async (req, res, next) => {
  try {
    const { category } = req.params;
    const userId = req.user._id;
    const expenses = await Expense.find({ user: userId, category }).sort({ date: -1 });
    return res.json({ expenses });
  } catch (err) {
    next(err);
  }
};


export const getMonthlySummary = async (req, res, next) => {
  try {
    const { year, month } = req.params; // month 1-12
    const userId = req.user._id;

    const y = parseInt(year, 10);
    const m = parseInt(month, 10);

    if (Number.isNaN(y) || Number.isNaN(m) || m < 1 || m > 12) {
      return res.status(400).json({ message: "Invalid year or month" });
    }

 
    const start = new Date(y, m - 1, 1);
    const end = new Date(y, m, 1);

    const summary = await Expense.aggregate([
      { $match: { user: userId, date: { $gte: start, $lt: end } } },
      { $group: { _id: "$category", total: { $sum: "$amount" }, count: { $sum: 1 } } },
      { $project: { category: "$_id", total: 1, count: 1, _id: 0 } }
    ]);

    const total = summary.reduce((acc, s) => acc + s.total, 0);

    return res.json({ year: y, month: m, total, byCategory: summary });
  } catch (err) {
    next(err);
  }
};
