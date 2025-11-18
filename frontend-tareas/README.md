# TaskMaster Frontend

Interfaz web estática (HTML, CSS y JavaScript vanilla) para gestionar tareas contra el backend Flask desplegado en Render. Incluye formulario de creación/edición, listado con acciones, toasts, modales de confirmación, estados de carga y toggle de tema claro/oscuro.

## Proyecto y tecnologías
- UI en `index.html` y `about.html`.
- Estilos con `css/styles.css` y `css/components.css` (variables CSS, flex/grid, modo dark/light).
- Lógica en `js/main.js`, `js/api.js` (fetch/async-await, retry simple) y `js/components.js` (toasts, modales).
- Iconos: Font Awesome CDN.
- Backend esperado: Flask (`https://backend-tareas-flask.onrender.com`), expone `/tasks` para CRUD.

## Qué ofrece la app
- Crear, listar, editar y eliminar tareas.
- Estados de carga y mensajes de error en UI.
- Botón de carga inicial y refresh posterior.
- Modales para confirmar eliminaciones.
- Validación básica de formulario y limpieza de errores.
- Feedback con toasts y estados vacíos/conectando.
- Toggle de tema dark/light con persistencia en `localStorage`.

## Estructura rápida
```
frontend-tareas/
├─ index.html         # Home con formulario y listado de tareas
├─ about.html         # Descripción del proyecto/stack
├─ css/
│  ├─ styles.css      # Layout, tema, responsive
│  └─ components.css  # Toasts, modales, cards, botones
├─ js/
│  ├─ api.js          # Cliente fetch al backend Flask
│  ├─ main.js         # Lógica de UI/estado y eventos
│  └─ components.js   # Toast y modal reutilizables
└─ assets/            # Imágenes/recursos estáticos
```

## Cómo correrlo localmente
1) Ubícate en `frontend-tareas`.
2) Sirve el sitio estático (ejemplos):
   - `python -m http.server 8000`
   - Extensión Live Server en VS Code
3) Abre `http://localhost:8000` y usa la UI. Asegúrate de que el backend Flask esté activo (Render puede tardar unos segundos en despertar).
4) Si usas otro backend, cambia `API_CONFIG.BASE_URL` en `js/api.js`.

## Sobre el .gitignore
El `.gitignore` que existe está en `backend-tareas-flask/` y cubre entorno Python (`.env`, `venv/`, `__pycache__`, `.vscode`). Sirve para el backend, pero no ignora nada específico del frontend (no hay build ni `node_modules` aquí). Si el repositorio final combina frontend y backend, conviene tener un `.gitignore` en la raíz que incluya ambos (Python + herramientas que uses para el front).
