# 💰 ExpenseFlow - Smart Expense Tracker

A full-stack expense tracking application with a beautiful, modern UI built with pure CSS.

![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-green)
![License](https://img.shields.io/badge/License-MIT-blue)

---

## ✨ Features

- 🔐 **User Authentication** - Secure register/login with JWT
- 📊 **Dashboard** - Visual expense summary and analytics
- 💰 **Expense Management** - Full CRUD operations
- 🏷️ **Categories** - Food, Travel, Bills, Shopping, Other
- 📅 **Monthly Tracking** - View spending by month
- 🎨 **Modern UI** - Glassmorphism design with animations
- 📱 **Responsive** - Works on desktop and mobile

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd backend-project/backend\ project
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure environment**
   
   Create a `.env` file:
   ```env
   PORT=5000
   NODE_ENV=development
   MONGODB_URI=mongodb://localhost:27017/expenseflow
   JWT_SECRET=your_secret_key_here
   ```

4. **Start the server**
   ```bash
   npm run dev
   ```

5. **Open in browser**
   ```
   http://localhost:5000
   ```

---

## 📁 Project Structure

```
backend project/
├── config/
│   └── db.js              # MongoDB connection
├── controllers/
│   ├── authController.js  # Auth logic
│   └── expenseController.js
├── middleware/
│   ├── auth.js            # JWT verification
│   ├── errorHandler.js
│   └── rateLimiter.js
├── models/
│   ├── User.js
│   └── Expense.js
├── routes/
│   ├── auth.js
│   └── expenses.js
├── frontend/
│   ├── index.html         # SPA entry
│   ├── css/styles.css     # Design system
│   └── js/
│       ├── api.js         # API service
│       ├── auth.js        # Auth handling
│       └── app.js         # App controller
├── server.js              # Express app
└── package.json
```

---

## 🔌 API Endpoints

### Authentication
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Create account |
| POST | `/api/auth/login` | Login |

### Expenses (Protected)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/expenses` | Get all expenses |
| POST | `/api/expenses` | Create expense |
| GET | `/api/expenses/:id` | Get single expense |
| PUT | `/api/expenses/:id` | Update expense |
| DELETE | `/api/expenses/:id` | Delete expense |
| GET | `/api/expenses/category/:category` | Filter by category |
| GET | `/api/expenses/summary/:year/:month` | Monthly summary |

---

## 🎨 Design Features

- **Dark Theme** with elegant color palette
- **Glassmorphism** cards with blur effects
- **Animated gradient** background spheres
- **Category color coding** for visual clarity
- **Micro-animations** for better UX
- **Toast notifications** for feedback

---

## 🛠️ Tech Stack

**Backend:**
- Express.js
- MongoDB + Mongoose
- JWT Authentication
- Helmet, CORS, Morgan

**Frontend:**
-  HTML/CSS/JavaScript
- Google Fonts (Inter)
- No CSS frameworks

---

## 📝 License

MIT License - feel free to use for personal or commercial projects.

---

Made with ❤️ by ExpenseFlow Team
