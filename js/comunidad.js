class ComunidadManager {
    constructor() {
        this.backBtn = document.getElementById('back-btn');
        this.searchInput = document.getElementById('searchInput');
        this.filterLanguage = document.getElementById('communityLanguage');
        this.filterType = document.getElementById('communityType');
        this.filterSort = document.getElementById('communitySort');
        this.clearFiltersBtn = document.getElementById('clearFilters');
        
        this.communityGrid = document.getElementById('communityGrid');
        this.emptyState = document.getElementById('emptyState');
        this.resultCount = document.getElementById('resultCount');
        
        // Stats
        this.totalContents = document.getElementById('totalContents');
        this.totalAuthors = document.getElementById('totalAuthors');
        this.totalLikes = document.getElementById('totalLikes');
        
        // Top authors
        this.topAuthors = document.getElementById('topAuthors');
        
        // Languages
        this.languageStats = document.getElementById('languageStats');
        
        // Contenidos
        this.allContents = this.loadAllContents();
        
        this.init();
    }

    init() {
        this.checkAuthentication();
        this.setupEventListeners();
        this.renderCommunityContent();
        this.updateStats();
        this.updateTopAuthors();
        this.updateLanguageStats();
    }

    checkAuthentication() {
        const isLoggedIn = sessionStorage.getItem('isLoggedIn');
        if (!isLoggedIn) {
            window.location.href = 'index.html';
        }
    }

    setupEventListeners() {
        this.backBtn.addEventListener('click', () => this.goBack());
        this.searchInput.addEventListener('input', () => this.applyFiltersAndSearch());
        this.filterLanguage.addEventListener('change', () => this.applyFiltersAndSearch());
        this.filterType.addEventListener('change', () => this.applyFiltersAndSearch());
        this.filterSort.addEventListener('change', () => this.applyFiltersAndSearch());
        this.clearFiltersBtn.addEventListener('click', () => this.clearAllFilters());
    }

    loadAllContents() {
        const stored = localStorage.getItem('rdslp_contents') || '[]';
        return JSON.parse(stored);
    }

    applyFiltersAndSearch() {
        const searchTerm = this.searchInput.value.toLowerCase();
        const language = this.filterLanguage.value;
        const type = this.filterType.value;
        const sort = this.filterSort.value;
        
        let filtered = [...this.allContents];
        
        // Buscar por título y tags
        if (searchTerm) {
            filtered = filtered.filter(c => 
                c.title.toLowerCase().includes(searchTerm) ||
                c.description.toLowerCase().includes(searchTerm) ||
                c.tags.some(t => t.toLowerCase().includes(searchTerm))
            );
        }
        
        // Filtrar por lenguaje
        if (language) {
            filtered = filtered.filter(c => c.language === language);
        }
        
        // Filtrar por tipo
        if (type) {
            filtered = filtered.filter(c => c.contentType === type);
        }
        
        // Ordenar
        if (sort === 'antiguo') {
            filtered.sort((a, b) => new Date(a.date) - new Date(b.date));
        } else if (sort === 'popular') {
            filtered.sort((a, b) => b.likes - a.likes);
        } else if (sort === 'recomendado') {
            filtered.sort((a, b) => (b.likes || 0) - (a.likes || 0));
        } else {
            filtered.sort((a, b) => new Date(b.date) - new Date(a.date));
        }
        
        this.renderFilteredContent(filtered);
    }

    renderCommunityContent() {
        // Ordenar por más reciente por defecto
        const sorted = [...this.allContents].sort((a, b) => 
            new Date(b.date) - new Date(a.date)
        );
        this.renderFilteredContent(sorted);
    }

    renderFilteredContent(contents) {
        this.communityGrid.innerHTML = '';
        this.resultCount.textContent = `${contents.length} resultado${contents.length !== 1 ? 's' : ''}`;
        
        if (contents.length === 0) {
            this.emptyState.classList.remove('hidden');
            return;
        }
        
        this.emptyState.classList.add('hidden');
        
        contents.forEach((content, index) => {
            const card = this.createCommunityCard(content);
            card.style.animationDelay = `${index * 0.05}s`;
            this.communityGrid.appendChild(card);
        });
    }

    createCommunityCard(content) {
        const card = document.createElement('div');
        card.className = 'community-card';
        
        const date = new Date(content.date).toLocaleDateString('es-ES');
        const tagsHTML = content.tags.length > 0
            ? content.tags.map(tag => `<span class="card-tag">#${tag}</span>`).join('')
            : '';
        
        const resourceButton = this.getResourceButton(content);
        
        card.innerHTML = `
            <div class="card-header">
                <div class="card-badges">
                    <span class="card-badge">${content.contentType}</span>
                    <span class="card-badge">${content.language}</span>
                </div>
                <div class="card-author-date">
                    <div class="card-author">Por: <strong>${content.author}</strong></div>
                    <div class="card-date">${date}</div>
                </div>
            </div>
            <div class="card-body">
                <h3 class="card-title">${content.title}</h3>
                <p class="card-description">${content.description}</p>
                ${tagsHTML ? `<div class="card-tags">${tagsHTML}</div>` : ''}
            </div>
            <div class="card-footer">
                <div class="card-stats">
                    <span class="card-stat">❤️ ${content.likes || 0}</span>
                    <span class="card-stat">👁️ 0</span>
                </div>
                <div class="card-actions">
                    ${resourceButton}
                    <button class="action-btn secondary" onclick="toggleLike(${content.id})">♥️</button>
                </div>
            </div>
        `;
        
        return card;
    }

    getResourceButton(content) {
        if (content.resource.type === 'link') {
            return `<a href="${content.resource.url}" target="_blank" class="action-btn">🔗 Abrir</a>`;
        } else if (content.resource.type === 'file') {
            return `<button class="action-btn" onclick="alert('Descargando: ${content.resource.fileName}')">📥 Descargar</button>`;
        } else if (content.resource.type === 'codigo') {
            return `<button class="action-btn" onclick="copyCode(${content.id})">📋 Copiar</button>`;
        }
        return '';
    }

    updateStats() {
        const totalContents = this.allContents.length;
        const authors = new Set(this.allContents.map(c => c.author)).size;
        const totalLikes = this.allContents.reduce((sum, c) => sum + (c.likes || 0), 0);
        
        this.totalContents.textContent = totalContents;
        this.totalAuthors.textContent = authors;
        this.totalLikes.textContent = totalLikes;
    }

    updateTopAuthors() {
        // Agrupar por autor y contar contenido
        const authorStats = {};
        
        this.allContents.forEach(content => {
            if (!authorStats[content.author]) {
                authorStats[content.author] = {
                    author: content.author,
                    count: 0,
                    likes: 0
                };
            }
            authorStats[content.author].count++;
            authorStats[content.author].likes += content.likes || 0;
        });
        
        // Ordenar por cantidad de contenido
        const topAuthorsArray = Object.values(authorStats)
            .sort((a, b) => b.count - a.count)
            .slice(0, 6);
        
        this.topAuthors.innerHTML = topAuthorsArray.map(author => `
            <div class="author-card">
                <div class="author-avatar">👤</div>
                <div class="author-name">${author.author}</div>
                <div class="author-specialty">Contributor</div>
                <div class="author-stats">
                    <div class="author-stat">
                        <div class="author-stat-number">${author.count}</div>
                        <div class="author-stat-label">Posts</div>
                    </div>
                    <div class="author-stat">
                        <div class="author-stat-number">${author.likes}</div>
                        <div class="author-stat-label">Likes</div>
                    </div>
                </div>
            </div>
        `).join('');
    }

    updateLanguageStats() {
        // Contar por lenguaje
        const languageCounts = {};
        
        this.allContents.forEach(content => {
            if (!languageCounts[content.language]) {
                languageCounts[content.language] = 0;
            }
            languageCounts[content.language]++;
        });
        
        // Ordenar por cantidad
        const sorted = Object.entries(languageCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 8);
        
        if (sorted.length === 0) {
            this.languageStats.innerHTML = '<p style="color: var(--text-muted); text-align: center;">Sin datos</p>';
            return;
        }
        
        const maxCount = Math.max(...sorted.map(s => s[1]));
        
        this.languageStats.innerHTML = sorted.map(([lang, count]) => {
            const percentage = (count / maxCount) * 100;
            const languages = {
                'python': ' Python',
                'javascript': ' JavaScript',
                'java': ' Java',
                'cpp': ' C++',
                'c': ' C',
                'sql': ' SQL',
                'go': ' Go',
                'rust': ' Rust',
                'otro': ' Otro'
            };
            
            return `
                <div class="language-bar">
                    <div class="language-name">${languages[lang] || lang}</div>
                    <div class="language-bar-container">
                        <div class="language-bar-fill" style="width: ${percentage}%">
                            ${count}
                        </div>
                    </div>
                    <div class="language-count">${count}</div>
                </div>
            `;
        }).join('');
    }

    clearAllFilters() {
        this.searchInput.value = '';
        this.filterLanguage.value = '';
        this.filterType.value = '';
        this.filterSort.value = 'reciente';
        this.applyFiltersAndSearch();
    }

    goBack() {
        window.location.href = 'dashboard.html';
    }
}

// Funciones globales
window.toggleLike = function(contentId) {
    const contents = JSON.parse(localStorage.getItem('rdslp_contents'));
    const content = contents.find(c => c.id === contentId);
    
    if (content) {
        content.likes = (content.likes || 0) + 1;
        localStorage.setItem('rdslp_contents', JSON.stringify(contents));
        alert('❤️ ¡Te gustó este contenido!');
        location.reload();
    }
};

window.copyCode = function(contentId) {
    const contents = JSON.parse(localStorage.getItem('rdslp_contents'));
    const content = contents.find(c => c.id === contentId);
    
    if (content && content.resource.type === 'codigo') {
        navigator.clipboard.writeText(content.resource.code).then(() => {
            alert(' Código copiado');
        });
    }
};

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    new ComunidadManager();
});