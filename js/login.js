class LoginManager {
    constructor() {
        this.form = document.getElementById('loginForm');
        this.usernameInput = document.getElementById('username');
        this.passwordInput = document.getElementById('password');
        this.errorMessage = document.getElementById('errorMessage');
        this.successMessage = document.getElementById('successMessage');
        this.submitBtn = this.form.querySelector('.btn-login');
        
        // Credenciales por defecto (mientras no se conecte a BD)
        this.validCredentials = {
            username: 'admin',
            password: '123'
        };
        
        this.init();
    }

    init() {
        this.form.addEventListener('submit', (e) => this.handleLogin(e));
        this.setupInputValidation();
    }

    setupInputValidation() {
        this.usernameInput.addEventListener('input', () => this.clearMessages());
        this.passwordInput.addEventListener('input', () => this.clearMessages());
    }

    handleLogin(e) {
        e.preventDefault();
        
        const username = this.usernameInput.value.trim();
        const password = this.passwordInput.value;

        // Validaciones
        if (!this.validateInputs(username, password)) {
            return;
        }

        // Verificar credenciales
        if (this.verifyCredentials(username, password)) {
            this.loginSuccess(username);
        } else {
            this.showError('Usuario o contraseña incorrectos');
        }
    }

    validateInputs(username, password) {
        if (!username) {
            this.showError('Ingresa tu usuario');
            this.usernameInput.focus();
            return false;
        }

        if (!password) {
            this.showError('Ingresa tu contraseña');
            this.passwordInput.focus();
            return false;
        }

        return true;
    }

    verifyCredentials(username, password) {
        return username === this.validCredentials.username && 
               password === this.validCredentials.password;
    }

    loginSuccess(username) {
        this.showSuccess('¡Iniciando sesión...');
        
        // Guardar en sessionStorage (local, sin servidor)
        sessionStorage.setItem('isLoggedIn', 'true');
        sessionStorage.setItem('username', username);
        
        this.submitBtn.disabled = true;
        this.submitBtn.innerHTML = 'Redirigiendo...';

        setTimeout(() => {
            window.location.href = 'dashboard.html';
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
    new LoginManager();
});