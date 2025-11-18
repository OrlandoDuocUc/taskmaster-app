// Componente Toast para notificaciones
class Toast {
    constructor() {
        this.container = this.createContainer();
        document.body.appendChild(this.container);
    }

    createContainer() {
        const container = document.createElement('div');
        container.className = 'toast-container';
        return container;
    }

    show(message, type = 'info', duration = 5000) {
        const toast = this.createToast(message, type);
        this.container.appendChild(toast);

        // Mostrar toast
        setTimeout(() => toast.classList.add('show'), 100);

        // Auto-remover
        setTimeout(() => this.remove(toast), duration);

        return toast;
    }

    createToast(message, type) {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;

        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            info: 'fas fa-info-circle'
        };

        toast.innerHTML = `
            <div class="toast-icon">
                <i class="${icons[type] || icons.info}"></i>
            </div>
            <div class="toast-content">
                <div class="toast-message">${message}</div>
            </div>
            <button class="toast-close">
                <i class="fas fa-times"></i>
            </button>
        `;

        // Agregar evento de cierre
        const closeBtn = toast.querySelector('.toast-close');
        closeBtn.addEventListener('click', () => this.remove(toast));

        return toast;
    }

    remove(toast) {
        toast.classList.remove('show');
        setTimeout(() => {
            if (toast.parentNode) {
                toast.parentNode.removeChild(toast);
            }
        }, 300);
    }

    success(message) {
        return this.show(message, 'success');
    }

    error(message) {
        return this.show(message, 'error');
    }

    info(message) {
        return this.show(message, 'info');
    }
}

// Componente Modal
class Modal {
    constructor(title = '') {
        this.modal = this.createModal(title);
        document.body.appendChild(this.modal);
    }

    createModal(title) {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>${title}</h3>
                    <button class="modal-close">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="modal-body"></div>
            </div>
        `;

        // Event listeners
        const closeBtn = modal.querySelector('.modal-close');
        closeBtn.addEventListener('click', () => this.close());

        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                this.close();
            }
        });

        return modal;
    }

    setContent(content) {
        const body = this.modal.querySelector('.modal-body');
        if (typeof content === 'string') {
            body.innerHTML = content;
        } else {
            body.innerHTML = '';
            body.appendChild(content);
        }
    }

    show() {
        this.modal.classList.add('active');
        document.body.style.overflow = 'hidden';
    }

    close() {
        this.modal.classList.remove('active');
        document.body.style.overflow = '';
        setTimeout(() => {
            if (this.modal.parentNode) {
                this.modal.parentNode.removeChild(this.modal);
            }
        }, 300);
    }
}

// Componente TaskItem
function createTaskItem(task) {
    const taskElement = document.createElement('div');
    taskElement.className = 'task-item';
    taskElement.dataset.taskId = task.id;

    taskElement.innerHTML = `
        <div class="task-header">
            <h3 class="task-title">${escapeHtml(task.title)}</h3>
            <span class="task-id">#${task.id}</span>
        </div>
        <p class="task-description">${escapeHtml(task.description)}</p>
        <div class="task-actions">
            <button class="btn btn-edit" onclick="editTask(${task.id})">
                <i class="fas fa-edit"></i> Editar
            </button>
            <button class="btn btn-danger" onclick="deleteTask(${task.id})">
                <i class="fas fa-trash"></i> Eliminar
            </button>
        </div>
    `;

    return taskElement;
}

// Componente de estado vacío
function createEmptyState() {
    const emptyState = document.createElement('div');
    emptyState.className = 'empty-state';
    emptyState.innerHTML = `
        <i class="fas fa-clipboard-list"></i>
        <h3>No hay tareas</h3>
        <p>Crea tu primera tarea usando el formulario de arriba</p>
    `;
    return emptyState;
}

// Componente skeleton loading
function createSkeletonTasks(count = 3) {
    const container = document.createElement('div');
    
    for (let i = 0; i < count; i++) {
        const skeleton = document.createElement('div');
        skeleton.className = 'skeleton skeleton-task';
        container.appendChild(skeleton);
    }
    
    return container;
}

// Función para inicializar el toggle de tema
function initThemeToggle() {
    const themeToggle = document.getElementById('theme-icon');
    const currentTheme = localStorage.getItem('theme') || 'light';
    
    // Aplicar tema inicial
    document.documentElement.setAttribute('data-theme', currentTheme);
    updateThemeIcon(currentTheme);
    
    // Event listener para cambio de tema
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const currentTheme = document.documentElement.getAttribute('data-theme');
            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
            
            document.documentElement.setAttribute('data-theme', newTheme);
            localStorage.setItem('theme', newTheme);
            updateThemeIcon(newTheme);
        });
    }
}

// Función para actualizar el icono del tema
function updateThemeIcon(theme) {
    const themeIcon = document.getElementById('theme-icon');
    if (themeIcon) {
        themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
    }
}

// Validación de formularios
function validateForm(formData) {
    const errors = [];
    
    if (!formData.title || formData.title.trim().length === 0) {
        errors.push('El título es obligatorio');
    } else if (formData.title.trim().length > 100) {
        errors.push('El título no puede exceder 100 caracteres');
    }
    
    if (!formData.description || formData.description.trim().length === 0) {
        errors.push('La descripción es obligatoria');
    } else if (formData.description.trim().length > 500) {
        errors.push('La descripción no puede exceder 500 caracteres');
    }
    
    return errors;
}

// Función para mostrar errores de validación
function showFormErrors(form, errors) {
    // Limpiar errores previos
    form.querySelectorAll('.form-error').forEach(error => error.remove());
    form.querySelectorAll('.form-group').forEach(group => group.classList.remove('error'));
    
    // Mostrar nuevos errores
    errors.forEach(error => {
        const errorElement = document.createElement('div');
        errorElement.className = 'form-error';
        errorElement.innerHTML = `<i class="fas fa-exclamation-triangle"></i> ${error}`;
        
        if (error.includes('título')) {
            const titleGroup = form.querySelector('#taskTitle').closest('.form-group');
            titleGroup.classList.add('error');
            titleGroup.appendChild(errorElement);
        } else if (error.includes('descripción')) {
            const descGroup = form.querySelector('#taskDescription').closest('.form-group');
            descGroup.classList.add('error');
            descGroup.appendChild(errorElement);
        }
    });
}

// Función para escape HTML (prevenir XSS)
function escapeHtml(text) {
    const map = {
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#039;'
    };
    return text.replace(/[&<>"']/g, m => map[m]);
}

// Función para formatear fechas
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('es-ES', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

// Función para truncar texto
function truncateText(text, maxLength = 100) {
    if (text.length <= maxLength) return text;
    return text.substr(0, maxLength) + '...';
}

// Debounce function para optimizar búsquedas
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Instancia global del toast
const toast = new Toast();