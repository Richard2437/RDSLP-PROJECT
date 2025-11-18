class SectionManager {
    constructor() {
        this.backBtn = document.getElementById('back-btn');
        
        this.init();
    }

    init() {
        this.checkAuthentication();
        this.setupEventListeners();
    }

    checkAuthentication() {
        const isLoggedIn = sessionStorage.getItem('isLoggedIn');
        
        if (!isLoggedIn) {
            window.location.href = 'index.html';
            return false;
        }
        
        return true;
    }

    setupEventListeners() {
        this.backBtn.addEventListener('click', () => this.goBack());
        this.setupCodeBlockInteractions();
    }

    goBack() {
        window.location.href = 'dashboard.html';
    }

    setupCodeBlockInteractions() {
        const codeBlocks = document.querySelectorAll('.code-block');
        
        codeBlocks.forEach(block => {
            block.style.cursor = 'pointer';
            block.addEventListener('click', () => this.copyCode(block));
            
            // Mostrar tooltip al pasar el mouse
            block.addEventListener('mouseenter', () => {
                if (!block.querySelector('.copy-tooltip')) {
                    const tooltip = document.createElement('div');
                    tooltip.className = 'copy-tooltip';
                    tooltip.textContent = 'Clic para copiar';
                    tooltip.style.cssText = `
                        position: absolute;
                        top: 5px;
                        right: 5px;
                        background: var(--primary);
                        color: var(--dark-bg);
                        padding: 5px 10px;
                        border-radius: 4px;
                        font-size: 12px;
                        font-weight: 600;
                        z-index: 10;
                    `;
                    block.style.position = 'relative';
                    block.appendChild(tooltip);
                }
            });
        });
    }

    copyCode(block) {
        const code = block.querySelector('code').textContent;
        
        navigator.clipboard.writeText(code).then(() => {
            this.showNotification('Código copiado al portapapeles', 'success');
        }).catch(() => {
            this.showNotification('Error al copiar', 'error');
        });
    }

    showNotification(message, type) {
        const notification = document.createElement('div');
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 25px;
            background: ${type === 'success' ? '#48bb78' : '#f56565'};
            color: white;
            border-radius: 8px;
            font-weight: 600;
            z-index: 1000;
            animation: slideInNotification 0.3s ease;
            box-shadow: 0 5px 20px rgba(0, 0, 0, 0.3);
        `;
        
        document.body.appendChild(notification);
        
        // Añadir animación al documento si no existe
        if (!document.querySelector('style[data-notification]')) {
            const style = document.createElement('style');
            style.setAttribute('data-notification', 'true');
            style.textContent = `
                @keyframes slideInNotification {
                    from {
                        opacity: 0;
                        transform: translateX(100px);
                    }
                    to {
                        opacity: 1;
                        transform: translateX(0);
                    }
                }
                
                @keyframes slideOutNotification {
                    from {
                        opacity: 1;
                        transform: translateX(0);
                    }
                    to {
                        opacity: 0;
                        transform: translateX(100px);
                    }
                }
            `;
            document.head.appendChild(style);
        }
        
        setTimeout(() => {
            notification.style.animation = 'slideOutNotification 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 2000);
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new SectionManager();
});