class LanguagesManager {
    constructor() {
        this.cards = document.querySelectorAll('.language-card');
        this.init();
    }

    init() {
        this.setupCardInteractions();
        this.setupAnimations();
    }

    setupCardInteractions() {
        this.cards.forEach((card, index) => {
            // Evento hover
            card.addEventListener('mouseenter', () => {
                this.animateCard(card, 'enter');
            });

            card.addEventListener('mouseleave', () => {
                this.animateCard(card, 'leave');
            });

            // Evento click para expansión
            card.addEventListener('click', () => {
                this.highlightCard(card);
            });

            // Delay en la aparición inicial
            card.style.animationDelay = `${index * 0.1}s`;
        });
    }

    animateCard(card, type) {
        if (type === 'enter') {
            card.style.transform = 'translateY(-10px)';
        } else {
            card.style.transform = 'translateY(0)';
        }
    }

    highlightCard(card) {
        // Remover highlight anterior
        this.cards.forEach(c => c.classList.remove('highlighted'));
        
        // Añadir highlight
        card.classList.add('highlighted');
        
        const language = card.getAttribute('data-language');
        console.log(`Seleccionado: ${language}`);
    }

    setupAnimations() {
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    observer.unobserve(entry.target);
                }
            });
        }, { threshold: 0.1 });

        this.cards.forEach(card => {
            card.style.opacity = '0';
            card.style.transition = 'opacity 0.6s ease';
            observer.observe(card);
        });
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new LanguagesManager();

    // Agregar animación destacada a la hoja de estilos
    if (!document.querySelector('style[data-languages]')) {
        const style = document.createElement('style');
        style.setAttribute('data-languages', 'true');
        style.textContent = `
            .language-card.highlighted {
                border-color: var(--primary) !important;
                background: rgba(30, 41, 59, 0.95) !important;
                box-shadow: 0 10px 40px rgba(0, 212, 255, 0.3) !important;
            }

            .language-card.highlighted .language-header {
                background: linear-gradient(135deg, rgba(0, 212, 255, 0.15), rgba(123, 47, 247, 0.15));
            }
        `;
        document.head.appendChild(style);
    }
});