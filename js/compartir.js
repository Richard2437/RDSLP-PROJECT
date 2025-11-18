class CompartirManager {
    constructor() {
        this.form = document.getElementById('uploadForm');
        this.contentGrid = document.getElementById('contentGrid');
        this.emptyMessage = document.getElementById('emptyMessage');
        this.uploadMessage = document.getElementById('uploadMessage');
        this.backBtn = document.getElementById('back-btn');
        
        // Radio buton
        this.resourceTypeRadios = document.querySelectorAll('input[name="resourceType"]');
        this.linkContainer = document.getElementById('linkContainer');
        this.fileContainer = document.getElementById('fileContainer');
        this.codigoContainer = document.getElementById('codigoContainer');
        
        // Filtros
        this.filterLanguage = document.getElementById('filterLanguage');
        this.filterType = document.getElementById('filterType');
        this.filterSort = document.getElementById('filterSort');
        
        // Inputs
        this.titleInput = document.getElementById('title');
        this.descInput = document.getElementById('description');
        
        // Contadores
        this.titleCount = document.getElementById('titleCount');
        this.descCount = document.getElementById('descCount');
        
        // Almacenamiento
        this.contents = this.loadContents();
        
        this.init();
    }

    init() {
        this.checkAuthentication();
        this.setupEventListeners();
        this.renderContents();
    }

    checkAuthentication() {
        const isLoggedIn = sessionStorage.getItem('isLoggedIn');
        if (!isLoggedIn) {
            window.location.href = 'index.html';
        }
    }

    setupEventListeners() {
        // Form submit
        this.form.addEventListener('submit', (e) => this.handleFormSubmit(e));
        
        // Back button
        this.backBtn.addEventListener('click', () => this.goBack());
        
        // Radio buttons - cambiar tipo de recurso
        this.resourceTypeRadios.forEach(radio => {
            radio.addEventListener('change', () => this.handleResourceTypeChange());
        });
        
        // Contadores de caracteres
        this.titleInput.addEventListener('input', () => this.updateCounter(this.titleInput, this.titleCount));
        this.descInput.addEventListener('input', () => this.updateCounter(this.descInput, this.descCount));
        
        // Filtros
        this.filterLanguage.addEventListener('change', () => this.applyFilters());
        this.filterType.addEventListener('change', () => this.applyFilters());
        this.filterSort.addEventListener('change', () => this.applyFilters());
        
        // File upload drag and drop
        this.setupFileDragDrop();
    }

    handleResourceTypeChange() {
        const selectedType = document.querySelector('input[name="resourceType"]:checked').value;
        
        // Ocultar todos
        this.linkContainer.style.display = 'none';
        this.fileContainer.style.display = 'none';
        this.codigoContainer.style.display = 'none';
        
        // Mostrar seleccionado
        if (selectedType === 'link') {
            this.linkContainer.style.display = 'flex';
        } else if (selectedType === 'file') {
            this.fileContainer.style.display = 'flex';
        } else if (selectedType === 'codigo') {
            this.codigoContainer.style.display = 'flex';
        }
    }

    updateCounter(input, counter) {
        const length = input.value.length;
        const max = input.maxLength;
        counter.textContent = `${length}/${max}`;
        
        if (length > max * 0.8) {
            counter.style.color = '#f56565';
        } else if (length > max * 0.5) {
            counter.style.color = '#ed8936';
        } else {
            counter.style.color = 'var(--text-muted)';
        }
    }

    setupFileDragDrop() {
        const fileUpload = document.querySelector('.file-upload');
        const fileInput = document.getElementById('file');
        
        ['dragenter', 'dragover', 'dragleave', 'drop'].forEach(eventName => {
            fileUpload.addEventListener(eventName, preventDefaults, false);
        });
        
        function preventDefaults(e) {
            e.preventDefault();
            e.stopPropagation();
        }
        
        ['dragenter', 'dragover'].forEach(eventName => {
            fileUpload.addEventListener(eventName, () => {
                fileUpload.style.borderColor = 'var(--primary-dark)';
                fileUpload.style.background = 'rgba(0, 212, 255, 0.15)';
            });
        });
        
        ['dragleave', 'drop'].forEach(eventName => {
            fileUpload.addEventListener(eventName, () => {
                fileUpload.style.borderColor = 'var(--primary)';
                fileUpload.style.background = 'rgba(0, 212, 255, 0.05)';
            });
        });
        
        fileUpload.addEventListener('drop', (e) => {
            const dt = e.dataTransfer;
            const files = dt.files;
            fileInput.files = files;
        });
        
        fileUpload.addEventListener('click', () => fileInput.click());
    }

    handleFormSubmit(e) {
        e.preventDefault();
        
        const contentType = document.getElementById('contentType').value;
        const language = document.getElementById('language').value;
        const title = this.titleInput.value.trim();
        const description = this.descInput.value.trim();
        const resourceType = document.querySelector('input[name="resourceType"]:checked').value;
        const tags = document.getElementById('tags').value.trim().split(',').filter(t => t);
        
        // Validaciones
        if (!contentType || !language || !title || !description) {
            this.showMessage('Completa todos los campos requeridos', 'error');
            return;
        }
        
        let resourceData = {};
        
        if (resourceType === 'link') {
            const link = document.getElementById('link').value.trim();
            if (!link) {
                this.showMessage('Ingresa un enlace válido', 'error');
                return;
            }
            resourceData = { type: 'link', url: link };
        } else if (resourceType === 'file') {
            const file = document.getElementById('file').files[0];
            if (!file) {
                this.showMessage('Selecciona un archivo', 'error');
                return;
            }
            resourceData = { type: 'file', fileName: file.name, size: file.size };
        } else if (resourceType === 'codigo') {
            const codigo = document.getElementById('codigo').value.trim();
            if (!codigo) {
                this.showMessage('Pega tu código', 'error');
                return;
            }
            resourceData = { type: 'codigo', code: codigo };
        }
        
        // Crear contenido
        const newContent = {
            id: Date.now(),
            contentType,
            language,
            title,
            description,
            resource: resourceData,
            tags,
            author: sessionStorage.getItem('username') || 'Anónimo',
            date: new Date().toISOString(),
            likes: 0
        };
        
        // Guardar
        this.contents.unshift(newContent);
        this.saveContents();
        
        // Mostrar mensaje
        this.showMessage('✅ Contenido compartido exitosamente', 'success');
        
        // Limpiar form
        this.form.reset();
        this.titleCount.textContent = '0/100';
        this.descCount.textContent = '0/500';
        
        // Renderizar
        this.renderContents();
        this.applyFilters();
    }

    renderContents() {
        this.contentGrid.innerHTML = '';
        
        this.contents.forEach((content, index) => {
            const card = this.createContentCard(content);
            card.style.animationDelay = `${index * 0.1}s`;
            this.contentGrid.appendChild(card);
        });
    }

    createContentCard(content) {
        const card = document.createElement('div');
        card.className = 'content-card';
        card.setAttribute('data-language', content.language);
        card.setAttribute('data-type', content.contentType);
        
        const date = new Date(content.date).toLocaleDateString('es-ES');
        
        let resourceButton = '';
        if (content.resource.type === 'link') {
            resourceButton = `<a href="${content.resource.url}" target="_blank" class="btn-access">🔗 Abrir</a>`;
        } else if (content.resource.type === 'file') {
            resourceButton = `<button class="btn-access" onclick="alert('Descargando: ${content.resource.fileName}')">📥 Descargar</button>`;
        } else if (content.resource.type === 'codigo') {
            resourceButton = `<button class="btn-access" onclick="copyCode('${content.id}')">📋 Copiar</button>`;
        }
        
        const tagsHTML = content.tags.length > 0 
            ? content.tags.map(tag => `<span class="tag">#${tag}</span>`).join('')
            : '';
        
        card.innerHTML = `
            <div class="content-header">
                <div class="content-meta">
                    <span class="badge badge-type">${content.contentType}</span>
                    <span class="badge badge-language">${content.language}</span>
                </div>
                <div class="content-author">Por: <strong>${content.author}</strong></div>
            </div>
            <div class="content-body">
                <h3 class="content-title">${content.title}</h3>
                <p class="content-description">${content.description}</p>
                ${tagsHTML ? `<div class="content-tags">${tagsHTML}</div>` : ''}
            </div>
            <div class="content-footer">
                <span class="content-date">📅 ${date}</span>
                ${resourceButton}
            </div>
        `;
        
        return card;
    }

    applyFilters() {
        const language = this.filterLanguage.value;
        const type = this.filterType.value;
        const sort = this.filterSort.value;
        
        let filtered = [...this.contents];
        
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
        }
        
        // Mostrar/ocultar
        this.contentGrid.innerHTML = '';
        
        if (filtered.length === 0) {
            this.emptyMessage.classList.remove('hidden');
        } else {
            this.emptyMessage.classList.add('hidden');
            filtered.forEach((content, index) => {
                const card = this.createContentCard(content);
                card.style.animationDelay = `${index * 0.1}s`;
                this.contentGrid.appendChild(card);
            });
        }
    }

    loadContents() {
        const stored = localStorage.getItem('rdslp_contents');
        return stored ? JSON.parse(stored) : [];
    }

    saveContents() {
        localStorage.setItem('rdslp_contents', JSON.stringify(this.contents));
    }

    showMessage(message, type) {
        this.uploadMessage.textContent = message;
        this.uploadMessage.className = `message ${type}`;
        this.uploadMessage.classList.remove('hidden');
        
        setTimeout(() => {
            this.uploadMessage.classList.add('hidden');
        }, 4000);
    }

    goBack() {
        window.location.href = 'dashboard.html';
    }
}

// Función global para copiar código
window.copyCode = function(contentId) {
    const contents = JSON.parse(localStorage.getItem('rdslp_contents'));
    const content = contents.find(c => c.id == contentId);
    
    if (content && content.resource.type === 'codigo') {
        navigator.clipboard.writeText(content.resource.code).then(() => {
            alert('✅ Código copiado al portapapeles');
        });
    }
};

// Inicializar
document.addEventListener('DOMContentLoaded', () => {
    new CompartirManager();
});