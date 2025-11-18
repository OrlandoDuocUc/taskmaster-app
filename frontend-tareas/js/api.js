// Configuración de la API
const API_CONFIG = {
    BASE_URL: 'https://backend-tareas-flask.onrender.com',
    ENDPOINTS: {
        TASKS: '/tasks'
    }
};

// Clase para manejar las llamadas a la API
class TaskAPI {
    constructor() {
        this.baseURL = API_CONFIG.BASE_URL;
    }

    // Método genérico para hacer peticiones HTTP
    async request(endpoint, options = {}) {
        const url = `${this.baseURL}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        try {
            const response = await fetch(url, config);
            
            // Si no hay contenido (204), retornar objeto vacío
            if (response.status === 204) {
                return {};
            }

            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.error || `HTTP Error: ${response.status}`);
            }
            
            return data;
        } catch (error) {
            console.error('API Request Error:', error);
            throw error;
        }
    }

    // Obtener todas las tareas
    async getAllTasks() {
        return await this.request(API_CONFIG.ENDPOINTS.TASKS);
    }

    // Crear una nueva tarea
    async createTask(taskData) {
        return await this.request(API_CONFIG.ENDPOINTS.TASKS, {
            method: 'POST',
            body: JSON.stringify(taskData)
        });
    }

    // Actualizar una tarea
    async updateTask(taskId, taskData) {
        return await this.request(`${API_CONFIG.ENDPOINTS.TASKS}/${taskId}`, {
            method: 'PUT',
            body: JSON.stringify(taskData)
        });
    }

    // Eliminar una tarea
    async deleteTask(taskId) {
        return await this.request(`${API_CONFIG.ENDPOINTS.TASKS}/${taskId}`, {
            method: 'DELETE'
        });
    }
}

// Instancia global de la API
const taskAPI = new TaskAPI();

// Función auxiliar para manejar errores de red
function handleNetworkError(error) {
    if (error.message.includes('fetch')) {
        return 'Error de conexión. Verifica tu conexión a internet.';
    }
    return error.message || 'Ha ocurrido un error inesperado.';
}

// Función para verificar si el backend está disponible
async function checkBackendHealth() {
    try {
        await taskAPI.getAllTasks();
        return true;
    } catch (error) {
        console.warn('Backend no disponible:', error.message);
        return false;
    }
}