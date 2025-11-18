class RegisterManager {
    constructor() {
        this.form = document.getElementById('registerForm');
        this.usernameInput = document.getElementById('username');
        this.emailInput = document.getElementById('email');
        this.passwordInput = document.getElementById('password');
        this.confirmPasswordInput = document.getElementById('confirmPassword');
        this.errorMessage = document.getElementById('errorMessage');
        this.successMessage = document.getElementById('successMessage');
        this.submitBtn = this.form.querySelector('.btn-register');
        this.strengthBar = document.getElementById('strengthBar');
        this.strengthText = document.getElementById('strengthText');
        
        // Almacenamiento local de usuarios (sin servidor)
        this.users = this.loadUsers();
        
        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleRegister(e));
        this.passwordInput.addEventListener('input', () => this.updatePasswordStrength());
        this.setupInputValidation();
    }

    setupInputValidation() {
        [this.usernameInput, this.emailInput, this.passwordInput, this.confirmPasswordInput]
            .forEach(input => {
                input.addEventListener('input', () => this.clearMessages());
            });
    }

    handleRegister(e) {
        e.preventDefault();
        
        const username = this.usernameInput.value.trim();
        const email = this.emailInput.value.trim();
        const password = this.passwordInput.value;
        const confirmPassword = this.confirmPasswordInput.value;

        // Validaciones
        if (!this.validateInputs(username, email, password, confirmPassword)) {
            return;
        }

        // Registrar usuario
        if (this.registerUser(username, email, password)) {
            this.registerSuccess();
        }
    }

    validateInputs(username, email, password, confirmPassword) {
        if (!username) {
            this.showError('Ingresa un usuario');
            this.usernameInput.focus();
            return false;
        }

        if (username.length < 3) {
            this.showError('El usuario debe tener mínimo 3 caracteres');
            this.usernameInput.focus();
            return false;
        }

        if (this.users.some(u => u.username === username)) {
            this.showError('El usuario ya está registrado');
            this.usernameInput.focus();
            return false;
        }

        if (!this.validateEmail(email)) {
            this.showError('Ingresa un correo válido');
            this.emailInput.focus();
            return false;
        }

        if (this.users.some(u => u.email === email)) {
            this.showError('Este correo ya está registrado');
            this.emailInput.focus();
            return false;
        }

        if (!password || password.length < 6) {
            this.showError('La contraseña debe tener mínimo 6 caracteres');
            this.passwordInput.focus();
            return false;
        }

        if (password !== confirmPassword) {
            this.showError('Las contraseñas no coinciden');
            this.confirmPasswordInput.focus();
            return false;
        }

        return true;
    }

    validateEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    registerUser(username,  password) {
        const newUser = {
            id: Date.now(),
            username,
            password, 
            createdAt: new Date().toISOString()
        };

        this.users.push(newUser);
        this.saveUsers();
        return true;
    }

    loadUsers() {
        const stored = localStorage.getItem('rdslp_users');
        return stored ? JSON.parse(stored) : [];
    }

    saveUsers() {
        localStorage.setItem('rdslp_users', JSON.stringify(this.users));
    }

    updatePasswordStrength() {
        const password = this.passwordInput.value;
        const strength = this.calculateStrength(password);

        this.strengthBar.className = `strength-bar ${strength.level}`;
        this.strengthText.textContent = strength.text;
    }

    calculateStrength(password) {
        let score = 0;

        if (password.length >= 6) score++;
        if (password.length >= 10) score++;
        if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
        if (/\d/.test(password)) score++;
        if (/[!@#$%^&*]/.test(password)) score++;

        if (score <= 1) {
            return { level: 'weak', text: 'Contraseña débil' };
        } else if (score <= 3) {
            return { level: 'medium', text: 'Contraseña regular' };
        } else {
            return { level: 'strong', text: 'Contraseña fuerte' };
        }
    }

    registerSuccess() {
        this.showSuccess('¡Registro exitoso! Redirigiendo...');
        this.submitBtn.disabled = true;
        this.submitBtn.innerHTML = 'Redirigiendo...';

        setTimeout(() => {
            window.location.href = 'index.html';
        }, 1500);
    }

    showError(message) {
        this.errorMessage.textContent = message;
        this.errorMessage.classList.remove('hidden');
        this.successMessage.classList.add('hidden');
    }

    showSuccess(message) {
        this.successMessage.textContent = message;
        this.successMessage.classList.remove('hidden');
        this.errorMessage.classList.add('hidden');
    }

    clearMessages() {
        this.errorMessage.classList.add('hidden');
        this.successMessage.classList.add('hidden');
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new RegisterManager();
});