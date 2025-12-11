

const Auth = {

    init() {
        this.bindEvents();
    },


    bindEvents() {
        // Form submissions
        document.getElementById('login-form').addEventListener('submit', (e) => this.handleLogin(e));
        document.getElementById('register-form').addEventListener('submit', (e) => this.handleRegister(e));

        // Toggle between login/register
        document.getElementById('show-register').addEventListener('click', (e) => {
            e.preventDefault();
            this.showRegisterForm();
        });

        document.getElementById('show-login').addEventListener('click', (e) => {
            e.preventDefault();
            this.showLoginForm();
        });

        // Logout button
        document.getElementById('logout-btn').addEventListener('click', () => this.handleLogout());
    },

    // Show login form
    showLoginForm() {
        document.getElementById('login-form').classList.add('active');
        document.getElementById('register-form').classList.remove('active');
        this.clearError();
    },

    // Show register form
    showRegisterForm() {
        document.getElementById('register-form').classList.add('active');
        document.getElementById('login-form').classList.remove('active');
        this.clearError();
    },

    // Handle login form submission
    async handleLogin(e) {
        e.preventDefault();

        const email = document.getElementById('login-email').value.trim();
        const password = document.getElementById('login-password').value;

        if (!email || !password) {
            this.showError('Please fill in all fields');
            return;
        }

        App.showLoading();

        try {
            const data = await API.login(email, password);

            if (data.user) {
                localStorage.setItem('userName', data.user.name);
            }

            App.showDashboard();
            App.showToast('Welcome back! 👋', 'success');
        } catch (error) {
            this.showError(error.message || 'Login failed. Please try again.');
        } finally {
            App.hideLoading();
        }
    },

    // Handle registration form submission
    async handleRegister(e) {
        e.preventDefault();

        const name = document.getElementById('register-name').value.trim();
        const email = document.getElementById('register-email').value.trim();
        const password = document.getElementById('register-password').value;

        if (!name || !email || !password) {
            this.showError('Please fill in all fields');
            return;
        }

        if (password.length < 6) {
            this.showError('Password must be at least 6 characters');
            return;
        }

        App.showLoading();

        try {
            const data = await API.register(name, email, password);

            // Auto-login after registration
            if (data.token) {
                API.setToken(data.token);
                localStorage.setItem('userName', name);
                App.showDashboard();
                App.showToast('Account created successfully! 🎉', 'success');
            } else {
                this.showLoginForm();
                App.showToast('Registration successful! Please login.', 'success');
            }
        } catch (error) {
            this.showError(error.message || 'Registration failed. Please try again.');
        } finally {
            App.hideLoading();
        }
    },


    handleLogout() {
        API.logout();
        localStorage.removeItem('userName');
        App.showAuth();
        App.showToast('Logged out successfully', 'success');


        document.getElementById('login-form').reset();
        document.getElementById('register-form').reset();
        this.showLoginForm();
    },


    showError(message) {
        const errorEl = document.getElementById('auth-error');
        errorEl.textContent = message;
        errorEl.classList.add('show');
        errorEl.style.display = 'block';
    },


    clearError() {
        const errorEl = document.getElementById('auth-error');
        errorEl.textContent = '';
        errorEl.classList.remove('show');
        errorEl.style.display = 'none';
    }
};
