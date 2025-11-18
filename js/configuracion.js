// ========== CONFIGURACIÓN JAVASCRIPT ==========
class ConfiguracionManager {
    constructor() {
        this.backBtn = document.getElementById('back-btn');
        this.tabButtons = document.querySelectorAll('.tab-btn');
        this.tabContents = document.querySelectorAll('.tab-content');
        
        // Forms
        this.profileForm = document.getElementById('profileForm');
        this.privacyForm = document.getElementById('privacyForm');
        this.preferencesForm = document.getElementById('preferencesForm');
        this.passwordForm = document.getElementById('passwordForm');
        
        // Elementos
        this.profileName = document.getElementById('profileName');
        this.profileEmail = document.getElementById('profileEmail');
        this.joinDate = document.getElementById('joinDate');
        this.settingsMessage = document.getElementById('settingsMessage');
        this.myContentGrid = document.getElementById('myContentGrid');
        this.noContentMsg = document.getElementById('noContentMsg');
        
        // Botones peligrosos
        this.changePasswordBtn = document.getElementById('changePasswordBtn');
        this.deleteAccountBtn = document.getElementById('deleteAccountBtn');
        
        // User data
        this.username = sessionStorage.getItem('username') || 'Usuario';
        this.userSettings = this.loadUserSettings();
        
        this.init();
    }

    init() {
        this.checkAuthentication();
        this.setupEventListeners();
        this.loadUserData();
        this.loadStats();
        this.loadMyContent();
    }

    checkAuthentication() {
        const isLoggedIn = sessionStorage.getItem('isLoggedIn');
        if (!isLoggedIn) {
            window.location.href = 'index.html';
        }
    }

    setupEventListeners() {
        // Back button
        this.backBtn.addEventListener('click', () => this.goBack());
        
        // Tabs
        this.tabButtons.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchTab(e.target.dataset.tab));
        });
        
        // Forms
        this.profileForm.addEventListener('submit', (e) => this.handleProfileSubmit(e));
        this.privacyForm.addEventListener('submit', (e) => this.handlePrivacySubmit(e));
        this.preferencesForm.addEventListener('submit', (e) => this.handlePreferencesSubmit(e));
        
        // Contador de bio
        document.getElementById('bio').addEventListener('input', (e) => {
            document.getElementById('bioCount').textContent = `${e.target.value.length}/200`;
        });
        
        // Botones peligrosos
        this.changePasswordBtn.addEventListener('click', () => this.openPasswordModal());
        this.deleteAccountBtn.addEventListener('click', () => this.confirmDeleteAccount());
        
        // Password form
        this.passwordForm.addEventListener('submit', (e) => this.handlePasswordChange(e));
    }

    switchTab(tabName) {
        // Desactivar todos los tabs
        this.tabButtons.forEach(btn => btn.classList.remove('active'));
        this.tabContents.forEach(content => content.classList.remove('active'));
        
        // Activar tab seleccionado
        document.querySelector(`[data-tab="${tabName}"]`).classList.add('active');
        document.getElementById(tabName).classList.add('active');
    }

    loadUserData() {
        this.profileName.textContent = this.username;
        
        // Cargar datos del formulario
        document.getElementById('username').value = this.username;
        document.getElementById('email').value = this.userSettings.email || '';
        document.getElementById('bio').value = this.userSettings.bio || '';
        document.getElementById('specialty').value = this.userSettings.specialty || '';
        document.getElementById('lenguajeFav').value = this.userSettings.lenguajeFav || '';
        
        // Privacidad
        document.getElementById('publicProfile').checked = this.userSettings.publicProfile !== false;
        document.getElementById('publicContent').checked = this.userSettings.publicContent !== false;
        document.getElementById('notifications').checked = this.userSettings.notifications !== false;
        document.getElementById('newsletter').checked = this.userSettings.newsletter !== false;
        
        // Preferencias
        document.getElementById('theme').value = this.userSettings.theme || 'dark';
        document.getElementById('language').value = this.userSettings.language || 'es';
        document.getElementById('itemsPerPage').value = this.userSettings.itemsPerPage || '20';
        
        // Actualizar datos
        if (this.userSettings.email) {
            this.profileEmail.textContent = this.userSettings.email;
        }
        
        // Fecha de unión
        const joinDate = new Date(this.userSettings.joinDate || new Date());
        this.joinDate.textContent = `Se unió hace ${this.getTimeAgo(joinDate)}`;
    }

    loadStats() {
        const contents = JSON.parse(localStorage.getItem('rdslp_contents') || '[]');
        const userContents = contents.filter(c => c.author === this.username);
        
        document.getElementById('uploadCount').textContent = userContents.length;
        document.getElementById('likesCount').textContent = userContents.reduce((sum, c) => sum + (c.likes || 0), 0);
        document.getElementById('favCount').textContent = this.userSettings.favorites?.length || 0;
        document.getElementById('sectionCount').textContent = this.userSettings.sectionsVisited?.length || 0;
    }

    loadMyContent() {
        const contents = JSON.parse(localStorage.getItem('rdslp_contents') || '[]');
        const userContents = contents.filter(c => c.author === this.username);
        
        if (userContents.length === 0) {
            this.noContentMsg.classList.remove('hidden');
            this.myContentGrid.innerHTML = '';
            return;
        }
        
        this.noContentMsg.classList.add('hidden');
        this.myContentGrid.innerHTML = userContents.map(content => `
            <div class="content-item">
                <div class="content-item-title">${content.title}</div>
                <div class="content-item-meta">
                    <span class="content-item-badge">${content.contentType}</span>
                    <span class="content-item-badge">${content.language}</span>
                </div>
                <small>${new Date(content.date).toLocaleDateString('es-ES')}</small>
                <button class="btn-small" onclick="deleteContent(${content.id})">Eliminar</button>
            </div>
        `).join('');
    }

    handleProfileSubmit(e) {
        e.preventDefault();
        
        this.userSettings.email = document.getElementById('email').value;
        this.userSettings.bio = document.getElementById('bio').value;
        this.userSettings.specialty = document.getElementById('specialty').value;
        this.userSettings.lenguajeFav = document.getElementById('lenguajeFav').value;
        
        this.saveUserSettings();
        this.showMessage('✅ Perfil actualizado correctamente', 'success');
    }

    handlePrivacySubmit(e) {
        e.preventDefault();
        
        this.userSettings.publicProfile = document.getElementById('publicProfile').checked;
        this.userSettings.publicContent = document.getElementById('publicContent').checked;
        this.userSettings.notifications = document.getElementById('notifications').checked;
        this.userSettings.newsletter = document.getElementById('newsletter').checked;
        
        this.saveUserSettings();
        this.showMessage('✅ Configuración de privacidad actualizada', 'success');
    }

    handlePreferencesSubmit(e) {
        e.preventDefault();
        
        this.userSettings.theme = document.getElementById('theme').value;
        this.userSettings.language = document.getElementById('language').value;
        this.userSettings.itemsPerPage = document.getElementById('itemsPerPage').value;
        
        this.saveUserSettings();
        this.showMessage('✅ Preferencias guardadas', 'success');
    }

    openPasswordModal() {
        document.getElementById('passwordModal').classList.remove('hidden');
        document.getElementById('passwordModal').classList.add('active');
    }

    handlePasswordChange(e) {
        e.preventDefault();
        
        const currentPassword = document.getElementById('currentPassword').value;
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmNewPassword').value;
        
        // Validaciones
        if (newPassword !== confirmPassword) {
            alert('❌ Las contraseñas no coinciden');
            return;
        }
        
        if (newPassword.length < 6) {
            alert('❌ La contraseña debe tener mínimo 6 caracteres');
            return;
        }
        
        // Guardar contraseña (en producción sería hash)
        this.userSettings.password = newPassword;
        this.saveUserSettings();
        
        alert('✅ Contraseña cambiada exitosamente');
        this.passwordForm.reset();
        this.closePasswordModal();
    }

    closePasswordModal() {
        const modal = document.getElementById('passwordModal');
        modal.classList.add('hidden');
        modal.classList.remove('active');
    }

    confirmDeleteAccount() {
        const confirm = prompt('⚠️ Esta acción no se puede deshacer. Escribe "ELIMINAR" para confirmar:');
        
        if (confirm === 'ELIMINAR') {
            if (confirm('¿Estás completamente seguro? Se perderán todos tus datos.')) {
                this.deleteAccount();
            }
        }
    }

    deleteAccount() {
        const users = JSON.parse(localStorage.getItem('rdslp_users') || '[]');
        const userIndex = users.findIndex(u => u.username === this.username);
        
        if (userIndex !== -1) {
            users.splice(userIndex, 1);
            localStorage.setItem('rdslp_users', JSON.stringify(users));
        }
        
        // Eliminar contenido del usuario
        const contents = JSON.parse(localStorage.getItem('rdslp_contents') || '[]');
        const filtered = contents.filter(c => c.author !== this.username);
        localStorage.setItem('rdslp_contents', JSON.stringify(filtered));
        
        // Limpiar sesión
        sessionStorage.clear();
        localStorage.removeItem(`user_settings_${this.username}`);
        
        alert('✅ Cuenta eliminada');
        window.location.href = 'index.html';
    }

    loadUserSettings() {
        const stored = localStorage.getItem(`user_settings_${this.username}`);
        return stored ? JSON.parse(stored) : {
            email: '',
            bio: '',
            specialty: '',
            lenguajeFav: '',
            publicProfile: true,
            publicContent: true,
            notifications: true,
            newsletter: true,
            theme: 'dark',
            language: 'es',
            itemsPerPage: '20',
            favorites: [],
            sectionsVisited: [],
            joinDate: new Date().toISOString()
        };
    }

    saveUserSettings() {
        localStorage.setItem(`user_settings_${this.username}`, JSON.stringify(this.userSettings));
    }

    showMessage(message, type) {
        this.settingsMessage.textContent = message;
        this.settingsMessage.className = `message ${type}`;
        this.settingsMessage.classList.remove('hidden');
        
        setTimeout(() => {
            this.settingsMessage.classList.add('hidden');
        }, 4000);
    }

    getTimeAgo(date) {
        const now = new Date();
        const diff = now - date;
        const days = Math.floor(diff / (1000 * 60 * 60 * 24));
        
        if (days === 0) return 'hoy';
        if (days === 1) return '1 día';
        if (days < 7) return `${days} días`;
        if (days < 30) return `${Math.floor(days / 7)} semanas`;
        if (days < 365) return `${Math.floor(days / 30)} meses`;
        return `${Math.floor(days / 365)} años`;
    }

    goBack() {
        window.location.href = 'dashboard.html';
    }
}

// Funciones globales
window.closeModal = function(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.add('hidden');
    modal.classList.remove('active');
};

window.deleteContent = function(contentId) {
    if (confirm('¿Eliminar este contenido?')) {
        const contents = JSON.parse(localStorage.getItem('rdslp_contents') || '[]');
        const filtered = contents.filter(c => c.id !== contentId);
        localStorage.setItem('rdslp_contents', JSON.stringify(filtered));
        location.reload();
    }
};

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    new ConfiguracionManager();
});