// Estado global de la aplicación
const appState = {
    tasks: [],
    isLoading: false,
    editingTask: null,
    tasksLoaded: false
};

// Elementos del DOM
let tasksContainer;
let taskForm;
let loadTasksButton;
let refreshButton;

// Inicialización de la aplicación
document.addEventListener('DOMContentLoaded', async () => {
    initializeElements();
    initializeEventListeners();
    initThemeToggle();
});

// Inicializar elementos del DOM
function initializeElements() {
    tasksContainer = document.getElementById('tasksContainer');
    taskForm = document.getElementById('taskForm');
    loadTasksButton = document.getElementById('loadTasks');
    refreshButton = document.getElementById('refreshTasks');
}

// Inicializar event listeners
function initializeEventListeners() {
    if (taskForm) {
        taskForm.addEventListener('submit', handleFormSubmit);
    }
    
    if (loadTasksButton) {
        loadTasksButton.addEventListener('click', () => loadTasksManually());
    }
    
    if (refreshButton) {
        refreshButton.addEventListener('click', () => refreshTasks());
    }
}

// Cargar tareas manualmente
async function loadTasksManually() {
    if (!loadTasksButton) return;
    
    try {
        showConnectingState();
        loadTasksButton.classList.add('loading');
        
        appState.tasks = await retryRequest(() => taskAPI.getAllTasks());
        appState.tasksLoaded = true;
        
        renderTasks(appState.tasks);
        
        // Mostrar botón de refresh y ocultar el de cargar
        loadTasksButton.style.display = 'none';
        if (refreshButton) refreshButton.style.display = 'block';
        
        toast.success('Tareas cargadas exitosamente');
        
    } catch (error) {
        console.error('Error al cargar tareas:', error);
        renderErrorState();
        toast.error(getErrorMessage(error));
    } finally {
        loadTasksButton.classList.remove('loading');
    }
}

// Actualizar tareas
async function refreshTasks() {
    if (!refreshButton || !appState.tasksLoaded) return;
    
    try {
        refreshButton.classList.add('loading');
        appState.tasks = await retryRequest(() => taskAPI.getAllTasks());
        renderTasks(appState.tasks);
        toast.success('Tareas actualizadas');
    } catch (error) {
        console.error('Error al actualizar tareas:', error);
        toast.error(getErrorMessage(error));
    } finally {
        refreshButton.classList.remove('loading');
    }
}

// Mostrar estado de conexión
function showConnectingState() {
    if (!tasksContainer) return;
    
    tasksContainer.innerHTML = `
        <div class="connecting-state">
            <i class="fas fa-satellite-dish"></i>
            <h3>Conectando con el servidor...</h3>
            <p>El servidor puede estar iniciándose, esto puede tomar unos segundos.</p>
        </div>
    `;
}

// Manejar envío del formulario con mejor feedback
async function handleFormSubmit(e) {
    e.preventDefault();
    
    const formData = new FormData(taskForm);
    const taskData = {
        title: formData.get('title').trim(),
        description: formData.get('description').trim()
    };
    
    // Validar datos
    const errors = validateForm(taskData);
    if (errors.length > 0) {
        showFormErrors(taskForm, errors);
        return;
    }
    
    // Limpiar errores previos
    showFormErrors(taskForm, []);
    
    try {
        const submitButton = taskForm.querySelector('button[type="submit"]');
        submitButton.classList.add('loading');
        
        // Mostrar mensaje de que se está guardando
        toast.info('Guardando tarea...');
        
        if (appState.editingTask) {
            await retryRequest(() => taskAPI.updateTask(appState.editingTask.id, taskData));
            toast.success('Tarea actualizada exitosamente');
            appState.editingTask = null;
            resetForm();
        } else {
            await retryRequest(() => taskAPI.createTask(taskData));
            toast.success('Tarea creada exitosamente');
        }
        
        taskForm.reset();
        
        // Solo actualizar si las tareas ya están cargadas
        if (appState.tasksLoaded) {
            await refreshTasks();
        }
        
    } catch (error) {
        console.error('Error al procesar tarea:', error);
        toast.error(getErrorMessage(error));
    } finally {
        const submitButton = taskForm.querySelector('button[type="submit"]');
        submitButton.classList.remove('loading');
    }
}

// Sistema de reintentos inteligente
async function retryRequest(requestFunction, maxRetries = 3) {
    let lastError;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
        try {
            return await requestFunction();
        } catch (error) {
            lastError = error;
            
            if (attempt < maxRetries) {
                // Esperar progresivamente más tiempo entre reintentos
                const delay = attempt * 3000; // 3s, 6s, 9s
                console.log(`Reintento ${attempt}/${maxRetries} en ${delay/1000} segundos...`);
                await new Promise(resolve => setTimeout(resolve, delay));
            }
        }
    }
    
    throw lastError;
}

// Mejores mensajes de error
function getErrorMessage(error) {
    const message = error.message.toLowerCase();
    
    if (message.includes('fetch') || message.includes('network')) {
        return 'El servidor está iniciándose o no hay conexión. Intenta nuevamente en unos segundos.';
    }
    
    if (message.includes('timeout')) {
        return 'El servidor está tardando en responder. Esto es normal en el primer uso.';
    }
    
    if (message.includes('500')) {
        return 'Error interno del servidor. Intenta nuevamente.';
    }
    
    if (message.includes('404')) {
        return 'Endpoint no encontrado. Verifica la configuración.';
    }
    
    return 'Error de conexión. El servidor puede estar iniciándose.';
}

// Renderizar tareas
function renderTasks(tasks) {
    if (!tasksContainer) return;
    
    if (tasks.length === 0) {
        tasksContainer.innerHTML = '';
        tasksContainer.appendChild(createEmptyState());
        return;
    }
    
    const tasksGrid = document.createElement('div');
    tasksGrid.className = 'tasks-grid';
    
    tasks.forEach(task => {
        const taskElement = createTaskItem(task);
        tasksGrid.appendChild(taskElement);
    });
    
    tasksContainer.innerHTML = '';
    tasksContainer.appendChild(tasksGrid);
}

// Renderizar estado de error mejorado
function renderErrorState() {
    if (!tasksContainer) return;
    
    tasksContainer.innerHTML = `
        <div class="empty-state">
            <i class="fas fa-exclamation-triangle"></i>
            <h3>No se pudieron cargar las tareas</h3>
            <p>El servidor puede estar iniciándose. Esto es normal en servicios gratuitos.</p>
            <button class="btn btn-primary" onclick="loadTasksManually()">
                <i class="fas fa-refresh"></i> Intentar nuevamente
            </button>
        </div>
    `;
}

// Editar tarea (función global)
window.editTask = async function(taskId) {
    try {
        const task = appState.tasks.find(t => t.id === taskId);
        if (!task) {
            toast.error('Tarea no encontrada');
            return;
        }
        
        appState.editingTask = task;
        
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskDescription').value = task.description;
        
        const submitButton = taskForm.querySelector('button[type="submit"]');
        submitButton.innerHTML = '<i class="fas fa-save"></i> Actualizar Tarea';
        
        taskForm.scrollIntoView({ behavior: 'smooth' });
        toast.info('Editando tarea. Modifica los campos y guarda los cambios.');
        
    } catch (error) {
        console.error('Error al editar tarea:', error);
        toast.error('Error al cargar los datos de la tarea');
    }
};

// Eliminar tarea (función global)
window.deleteTask = async function(taskId) {
    const task = appState.tasks.find(t => t.id === taskId);
    if (!task) {
        toast.error('Tarea no encontrada');
        return;
    }
    
    const modal = new Modal('Confirmar eliminación');
    
    const confirmContent = document.createElement('div');
    confirmContent.innerHTML = `
        <p>¿Estás seguro de que deseas eliminar la tarea "<strong>${escapeHtml(task.title)}</strong>"?</p>
        <p class="text-secondary">Esta acción no se puede deshacer.</p>
        <div style="display: flex; gap: 1rem; justify-content: flex-end; margin-top: 1.5rem;">
            <button class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
            <button class="btn btn-danger" onclick="confirmDelete(${taskId})">
                <i class="fas fa-trash"></i> Eliminar
            </button>
        </div>
    `;
    
    modal.setContent(confirmContent);
    modal.show();
    
    window.closeModal = () => modal.close();
    
    window.confirmDelete = async (id) => {
        try {
            const deleteButton = document.querySelector('.btn-danger');
            deleteButton.classList.add('loading');
            
            await retryRequest(() => taskAPI.deleteTask(id));
            toast.success('Tarea eliminada exitosamente');
            
            modal.close();
            if (appState.tasksLoaded) {
                await refreshTasks();
            }
            
        } catch (error) {
            console.error('Error al eliminar tarea:', error);
            toast.error(getErrorMessage(error));
        } finally {
            const deleteButton = document.querySelector('.btn-danger');
            if (deleteButton) {
                deleteButton.classList.remove('loading');
            }
        }
    };
};

// Resetear formulario
function resetForm() {
    if (taskForm) {
        const submitButton = taskForm.querySelector('button[type="submit"]');
        submitButton.innerHTML = '<i class="fas fa-save"></i> Crear Tarea';
        showFormErrors(taskForm, []);
    }
}

// Función para búsqueda en tiempo real (si se implementa más adelante)
const searchTasks = debounce((searchTerm) => {
    const filteredTasks = appState.tasks.filter(task => 
        task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        task.description.toLowerCase().includes(searchTerm.toLowerCase())
    );
    renderTasks(filteredTasks);
}, 300);