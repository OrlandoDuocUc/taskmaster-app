# Proyecto TaskMaster (monorepo)

Repositorio con tres carpetas: backend de tareas en Flask, frontend estatico en HTML/CSS/JS y notas de un demo ERP/Supabase.

## Estructura
- backend-tareas-flask/: API REST en Flask para CRUD de tareas. Usa variables en .env, dependencias en requirements.txt y se ejecuta con app.py.
- frontend-tareas/: UI que consume el backend (API_CONFIG.BASE_URL en js/api.js). Incluye toasts, modales, tema dark/light y estados de carga/errores.
- erp-demo/: apuntes de configuracion para un demo con Supabase (archivos de texto).

## Tecnologias
- Backend: Python 3 + Flask (JSON, CORS), pensado para Render.
- Frontend: HTML5, CSS3, JavaScript ES6+ (fetch/async-await).
- Servicios: Render (API), Netlify/servidor estatico para el front, Supabase para el demo ERP.

## Como ejecutarlo rapido
- Backend: cd backend-tareas-flask && python -m venv venv && venv/Scripts/activate (o source venv/bin/activate) && pip install -r requirements.txt && flask run. Requiere .env con la config de la API.
- Frontend: cd frontend-tareas && python -m http.server 8000 (o Live Server) y abrir http://localhost:8000. Cambia API_CONFIG.BASE_URL si el backend esta en otra URL.
- ERP demo: solo documentos de referencia en erp-demo/.

## Gitignore
Hay un .gitignore dentro de backend-tareas-flask para Python. En la raiz se incluye uno general (Python + herramientas de front) para cubrir todo el monorepo.
