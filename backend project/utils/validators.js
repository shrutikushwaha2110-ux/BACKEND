export const isValidEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const isValidPassword = (password) =>
  typeof password === "string" && password.length >= 6;

export const validCategories = ["Food", "Travel", "Bills", "Shopping", "Others"];
export const isValidCategory = (c) => validCategories.includes(c);
export const isValidAmount = (a) => typeof a === "number" && a > 0;
