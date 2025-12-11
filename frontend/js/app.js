
const App = {

    expenses: [],
    currentExpenseId: null,
    deleteExpenseId: null,


    categories: {
        Food: { icon: '🍔', color: '#22c55e' },
        Travel: { icon: '✈️', color: '#3b82f6' },
        Bills: { icon: '📄', color: '#f59e0b' },
        Shopping: { icon: '🛒', color: '#a855f7' },
        Other: { icon: '📦', color: '#6b7280' }
    },


    init() {
        Auth.init();
        this.bindEvents();
        this.checkAuth();
        this.setDefaultDate();
    },


    checkAuth() {
        if (API.isAuthenticated()) {
            this.showDashboard();
        } else {
            this.showAuth();
        }
    },


    bindEvents() {

        document.getElementById('add-expense-btn').addEventListener('click', () => this.openAddExpenseModal());


        document.getElementById('close-modal').addEventListener('click', () => this.closeExpenseModal());
        document.getElementById('cancel-expense').addEventListener('click', () => this.closeExpenseModal());
        document.querySelector('#expense-modal .modal-overlay').addEventListener('click', () => this.closeExpenseModal());


        document.getElementById('expense-form').addEventListener('submit', (e) => this.handleExpenseSubmit(e));


        document.getElementById('category-filter').addEventListener('change', (e) => this.filterExpenses(e.target.value));


        document.getElementById('cancel-delete').addEventListener('click', () => this.closeDeleteModal());
        document.getElementById('confirm-delete').addEventListener('click', () => this.confirmDelete());
        document.querySelector('#delete-modal .modal-overlay').addEventListener('click', () => this.closeDeleteModal());


        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                this.closeExpenseModal();
                this.closeDeleteModal();
            }
        });
    },


    setDefaultDate() {
        const dateInput = document.getElementById('expense-date');
        dateInput.value = new Date().toISOString().split('T')[0];
    },



    showAuth() {
        document.getElementById('auth-section').classList.remove('hidden');
        document.getElementById('dashboard-section').classList.add('hidden');
    },

    showDashboard() {
        document.getElementById('auth-section').classList.add('hidden');
        document.getElementById('dashboard-section').classList.remove('hidden');


        const userName = localStorage.getItem('userName') || 'User';
        document.getElementById('user-name').textContent = userName;


        this.loadExpenses();
    },



    async loadExpenses() {
        this.showLoading();

        try {
            const data = await API.getExpenses();
            this.expenses = data.expenses || data || [];
            this.renderExpenses();
            this.updateSummary();
            this.renderCategoryBreakdown();
        } catch (error) {
            this.showToast('Failed to load expenses', 'error');
            console.error('Load expenses error:', error);
        } finally {
            this.hideLoading();
        }
    },

    renderExpenses(expensesToRender = null) {
        const expenses = expensesToRender || this.expenses;
        const listEl = document.getElementById('expenses-list');
        const emptyState = document.getElementById('empty-state');

        if (expenses.length === 0) {
            listEl.innerHTML = '';
            emptyState.classList.remove('hidden');
            return;
        }

        emptyState.classList.add('hidden');

        const sortedExpenses = [...expenses].sort((a, b) => new Date(b.date) - new Date(a.date));

        listEl.innerHTML = sortedExpenses.map(expense => this.createExpenseCard(expense)).join('');

        listEl.querySelectorAll('.edit-expense').forEach(btn => {
            btn.addEventListener('click', () => this.openEditExpenseModal(btn.dataset.id));
        });

        listEl.querySelectorAll('.delete-expense').forEach(btn => {
            btn.addEventListener('click', () => this.openDeleteModal(btn.dataset.id));
        });
    },

    createExpenseCard(expense) {
        const category = expense.category || 'Other';
        const icon = this.categories[category]?.icon || '📦';
        const formattedDate = new Date(expense.date).toLocaleDateString('en-IN', {
            day: 'numeric',
            month: 'short',
            year: 'numeric'
        });
        const formattedAmount = this.formatCurrency(expense.amount);

        return `
            <div class="expense-item" data-id="${expense._id}">
                <div class="expense-category-badge" data-category="${category}">
                    ${icon}
                </div>
                <div class="expense-details">
                    <div class="expense-title">${this.escapeHtml(expense.title)}</div>
                    <div class="expense-meta">
                        <span>${category}</span>
                        <span>•</span>
                        <span>${formattedDate}</span>
                    </div>
                </div>
                <div class="expense-amount" data-category="${category}">${formattedAmount}</div>
                <div class="expense-actions">
                    <button class="btn btn-ghost edit-expense" data-id="${expense._id}" title="Edit">✏️</button>
                    <button class="btn btn-ghost delete-expense" data-id="${expense._id}" title="Delete">🗑️</button>
                </div>
            </div>
        `;
    },

    updateSummary() {

        const total = this.expenses.reduce((sum, exp) => sum + (exp.amount || 0), 0);
        document.getElementById('total-amount').textContent = this.formatCurrency(total);


        const now = new Date();
        const thisMonth = this.expenses.filter(exp => {
            const date = new Date(exp.date);
            return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
        });
        const monthTotal = thisMonth.reduce((sum, exp) => sum + (exp.amount || 0), 0);
        document.getElementById('month-amount').textContent = this.formatCurrency(monthTotal);


        document.getElementById('expense-count').textContent = this.expenses.length;
    },

    renderCategoryBreakdown() {
        const container = document.getElementById('category-breakdown');


        const categoryTotals = {};
        Object.keys(this.categories).forEach(cat => categoryTotals[cat] = 0);

        this.expenses.forEach(exp => {
            const cat = exp.category || 'Other';
            categoryTotals[cat] = (categoryTotals[cat] || 0) + (exp.amount || 0);
        });

        container.innerHTML = Object.entries(this.categories)
            .map(([name, config]) => `
                <div class="category-item" data-category="${name}">
                    <span class="category-icon">${config.icon}</span>
                    <span class="category-name">${name}</span>
                    <span class="category-amount">${this.formatCurrency(categoryTotals[name])}</span>
                </div>
            `).join('');
    },

    filterExpenses(category) {
        if (!category) {
            this.renderExpenses();
        } else {
            const filtered = this.expenses.filter(exp => exp.category === category);
            this.renderExpenses(filtered);
        }
    },



    openAddExpenseModal() {
        this.currentExpenseId = null;
        document.getElementById('modal-title').textContent = 'Add New Expense';
        document.getElementById('submit-btn-text').textContent = 'Add Expense';
        document.getElementById('expense-form').reset();
        this.setDefaultDate();
        document.getElementById('expense-modal').classList.remove('hidden');
    },

    openEditExpenseModal(id) {
        const expense = this.expenses.find(exp => exp._id === id);
        if (!expense) return;

        this.currentExpenseId = id;
        document.getElementById('modal-title').textContent = 'Edit Expense';
        document.getElementById('submit-btn-text').textContent = 'Save Changes';

        document.getElementById('expense-id').value = id;
        document.getElementById('expense-title').value = expense.title || '';
        document.getElementById('expense-amount').value = expense.amount || '';
        document.getElementById('expense-category').value = expense.category || '';
        document.getElementById('expense-date').value = expense.date ? expense.date.split('T')[0] : '';
        document.getElementById('expense-notes').value = expense.notes || '';

        document.getElementById('expense-modal').classList.remove('hidden');
    },

    closeExpenseModal() {
        document.getElementById('expense-modal').classList.add('hidden');
        document.getElementById('expense-form').reset();
        this.currentExpenseId = null;
    },

    async handleExpenseSubmit(e) {
        e.preventDefault();

        const expense = {
            title: document.getElementById('expense-title').value.trim(),
            amount: parseFloat(document.getElementById('expense-amount').value),
            category: document.getElementById('expense-category').value,
            date: document.getElementById('expense-date').value,
            notes: document.getElementById('expense-notes').value.trim()
        };

        if (!expense.title || !expense.amount || !expense.category || !expense.date) {
            this.showToast('Please fill in all required fields', 'error');
            return;
        }

        this.showLoading();

        try {
            if (this.currentExpenseId) {
                await API.updateExpense(this.currentExpenseId, expense);
                this.showToast('Expense updated successfully! ✅', 'success');
            } else {
                await API.createExpense(expense);
                this.showToast('Expense added successfully! 🎉', 'success');
            }

            this.closeExpenseModal();
            await this.loadExpenses();
        } catch (error) {
            this.showToast(error.message || 'Failed to save expense', 'error');
        } finally {
            this.hideLoading();
        }
    },



    openDeleteModal(id) {
        this.deleteExpenseId = id;
        document.getElementById('delete-modal').classList.remove('hidden');
    },

    closeDeleteModal() {
        document.getElementById('delete-modal').classList.add('hidden');
        this.deleteExpenseId = null;
    },

    async confirmDelete() {
        if (!this.deleteExpenseId) return;

        this.showLoading();

        try {
            await API.deleteExpense(this.deleteExpenseId);
            this.showToast('Expense deleted successfully! 🗑️', 'success');
            this.closeDeleteModal();
            await this.loadExpenses();
        } catch (error) {
            this.showToast(error.message || 'Failed to delete expense', 'error');
        } finally {
            this.hideLoading();
        }
    },



    formatCurrency(amount) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 0,
            maximumFractionDigits: 2
        }).format(amount || 0);
    },

    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    },

    showLoading() {
        document.getElementById('loading-overlay').classList.remove('hidden');
    },

    hideLoading() {
        document.getElementById('loading-overlay').classList.add('hidden');
    },

    showToast(message, type = 'success') {
        const container = document.getElementById('toast-container');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        const icons = {
            success: '✅',
            error: '❌',
            warning: '⚠️'
        };

        toast.innerHTML = `
            <span class="toast-icon">${icons[type] || '📢'}</span>
            <span class="toast-message">${message}</span>
        `;

        container.appendChild(toast);

        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => toast.remove(), 300);
        }, 4000);
    }
};

document.addEventListener('DOMContentLoaded', () => App.init());
