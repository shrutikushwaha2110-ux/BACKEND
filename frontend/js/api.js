

const API_BASE = 'http://localhost:5000/api';


const API = {

    getToken() {
        return localStorage.getItem('token');
    },


    setToken(token) {
        localStorage.setItem('token', token);
    },


    removeToken() {
        localStorage.removeItem('token');
    },


    isAuthenticated() {
        return !!this.getToken();
    },


    getHeaders(includeAuth = true) {
        const headers = {
            'Content-Type': 'application/json'
        };

        if (includeAuth && this.getToken()) {
            headers['Authorization'] = `Bearer ${this.getToken()}`;
        }

        return headers;
    },

    async request(endpoint, options = {}) {
        const url = `${API_BASE}${endpoint}`;
        const config = {
            headers: this.getHeaders(options.auth !== false),
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Something went wrong');
            }

            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },



    async register(name, email, password) {
        return this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify({ name, email, password }),
            auth: false
        });
    },

    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password }),
            auth: false
        });

        if (data.token) {
            this.setToken(data.token);
        }

        return data;
    },

    logout() {
        this.removeToken();
    },



    async getExpenses() {
        return this.request('/expenses');
    },

    async getExpenseById(id) {
        return this.request(`/expenses/${id}`);
    },

    async createExpense(expense) {
        return this.request('/expenses', {
            method: 'POST',
            body: JSON.stringify(expense)
        });
    },

    async updateExpense(id, expense) {
        return this.request(`/expenses/${id}`, {
            method: 'PUT',
            body: JSON.stringify(expense)
        });
    },

    async deleteExpense(id) {
        return this.request(`/expenses/${id}`, {
            method: 'DELETE'
        });
    },

    async getExpensesByCategory(category) {
        return this.request(`/expenses/category/${category}`);
    },

    async getMonthlySummary(year, month) {
        return this.request(`/expenses/summary/${year}/${month}`);
    }
};
