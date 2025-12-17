# Condominium Management System - Frontend

Frontend del sistema de gestión de condominios construido con React y Vite.

## 🚀 Características

- ✅ Interfaz moderna con React 18
- ✅ Dashboard con gráficas interactivas
- ✅ Chat en tiempo real con WebSockets
- ✅ Módulo de seguridad con IA
- ✅ Reportes avanzados con exportación
- ✅ Diseño responsive

## 📋 Requisitos

- Node.js 18+
- npm o yarn

## 🛠️ Instalación

### 1. Clonar el repositorio

```bash
git clone https://github.com/irenerossetti/condo_frontend.git
cd condo_frontend
```

### 2. Instalar dependencias

```bash
npm install
```

### 3. Configurar variables de entorno

```bash
cp .env.example .env
```

Editar `.env` con la URL del backend:

```env
VITE_API_BASE_URL=http://127.0.0.1:8003/api
VITE_WS_BASE_URL=ws://127.0.0.1:8003/ws
```

### 4. Iniciar servidor de desarrollo

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173`

## 🏗️ Build para Producción

```bash
npm run build
```

Los archivos compilados estarán en la carpeta `dist/`

## 📦 Dependencias Principales

- React 18
- React Router DOM
- Axios
- Chart.js
- React Chart.js 2

## 🎨 Estructura del Proyecto

```
src/
├── components/       # Componentes reutilizables
│   ├── Layout.jsx
│   ├── DashboardCharts.jsx
│   └── ImageUploader.jsx
├── pages/           # Páginas principales
│   ├── Dashboard.jsx
│   ├── Chat.jsx
│   ├── AdvancedReports.jsx
│   ├── SecurityAI.jsx
│   └── ...
├── services/        # Servicios API
│   ├── api.js
│   ├── auth.js
│   ├── reports.js
│   ├── chat.js
│   └── ai.js
├── hooks/           # Custom hooks
│   └── useWebSocket.js
└── App.jsx          # Componente principal
```

## 🔐 Autenticación

El sistema usa JWT tokens almacenados en localStorage:
- `access_token` - Token de acceso
- `refresh_token` - Token de refresco

## 📊 Módulos Principales

### Dashboard
- Estadísticas generales
- Gráficas interactivas
- Resumen financiero

### Chat
- Mensajería en tiempo real
- WebSocket connection
- Historial de conversaciones

### Reportes Avanzados
- Reportes financieros
- Reportes de seguridad
- Reportes de mantenimiento
- Exportación a PDF, Excel, CSV

### Seguridad con IA
- Reconocimiento facial
- Detección de anomalías
- Análisis de imágenes
- Gestión de visitantes

## 🔗 Repositorio Backend

Backend: https://github.com/irenerossetti/condo_backend.git

## 🐛 Troubleshooting

### Error de CORS
Asegúrate de que el backend tenga configurado correctamente CORS en `settings.py`:

```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://localhost:5174",
]
```

### WebSocket no conecta
Verifica que:
1. Redis esté corriendo
2. El backend esté en modo ASGI (Daphne)
3. La URL de WebSocket sea correcta en `.env`

### Exportación de reportes falla
Asegúrate de que el backend tenga `URL_FORMAT_OVERRIDE: None` en la configuración de DRF.

## 📝 Licencia

Privado - Uso interno

---

**Última actualización**: Diciembre 2025
