class DashboardManager {
    constructor() {
        this.usernameDisplay = document.getElementById('username-display');
        this.logoutBtn = document.getElementById('logout-btn');
        this.profileBtn = document.getElementById('profile-btn');
        this.cards = document.querySelectorAll('.card');
        
        this.init();
    }

    init() {
        this.checkAuthentication();
        this.displayUsername();
        this.setupEventListeners();
    }

    checkAuthentication() {
        const isLoggedIn = sessionStorage.getItem('isLoggedIn');
        
        if (!isLoggedIn) {
            window.location.href = 'login.html';
            return false;
        }
        
        return true;
    }

    displayUsername() {
        const username = sessionStorage.getItem('username') || 'Usuario';
        this.usernameDisplay.textContent = username;
    }

    setupEventListeners() {
        this.logoutBtn.addEventListener('click', () => this.handleLogout());
        this.profileBtn.addEventListener('click', () => this.goToProfile());
        
        this.cards.forEach(card => {
            card.addEventListener('click', () => {
                const section = card.getAttribute('data-section');
                this.navigateToSection(section);
            });
        });
    }

    handleLogout() {
        if (confirm('¿Deseas cerrar sesión?')) {
            sessionStorage.removeItem('isLoggedIn');
            sessionStorage.removeItem('username');
            window.location.href = 'login.html';
        }
    }

    goToProfile() {
        window.location.href = 'configuracion.html';
    }

    navigateToSection(section) {
        // Guardamos la sección a la que queremos ir
        sessionStorage.setItem('currentSection', section);
        
        // Navegamos según la sección
        switch(section) {
            case 'logica':
                window.location.href = 'logica.html';
                break;
            case 'libros':
                window.location.href = 'libros.html';
                break;
            case 'lenguajes':
                window.location.href = 'lenguajes.html';
                break;
            case 'compartir':
                window.location.href = 'compartir.html';
                break;
            case 'comunidad':
                window.location.href = 'comunidad.html';
                break;
            default:
                console.log('Sección no reconocida');
        }
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new DashboardManager();
});