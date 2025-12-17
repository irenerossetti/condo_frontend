# Condominio Frontend

Frontend para sistema de gestión de condominios construido con React + Vite.

## 🤖 Nuevas Funcionalidades de IA

El frontend ahora incluye **3 páginas completas** para funcionalidades de Inteligencia Artificial:

- 🔐 **Control de Acceso** (`/access-control`) - Reconocimiento de vehículos y rostros
- 🚶 **Visitantes** (`/visitors`) - Registro automático con análisis de IA
- 🛡️ **Seguridad IA** (`/security-ai`) - Detección de anomalías e incidentes

**Ver documentación completa en:** `../FRONTEND_IA_IMPLEMENTADO.md`

## Requisitos

- Node.js 18+
- npm o yarn

## Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Configurar variables de entorno:
```bash
# Copiar el archivo de ejemplo
copy .env.example .env  # Windows
cp .env.example .env    # Linux/Mac

# Editar .env con la URL de tu backend
```

3. Ejecutar servidor de desarrollo:
```bash
npm run dev
```

El servidor estará disponible en http://localhost:5173

## Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Previsualiza la build de producción
- `npm run lint` - Ejecuta el linter

## Estructura del Proyecto

- `src/components/` - Componentes reutilizables
- `src/pages/` - Páginas de la aplicación
- `src/services/` - Servicios para llamadas a la API
- `src/hooks/` - Custom hooks
- `src/api.js` - Configuración de Axios

## Características

- Autenticación con JWT
- Dashboard con estadísticas
- Gestión de usuarios y unidades
- Sistema de avisos y notificaciones
- Solicitudes de mantenimiento
- Reservas de áreas comunes
- Gestión de cuotas y pagos
- Reportes financieros

## Deployment

Para producción:

1. Actualizar `VITE_API_BASE_URL` en `.env` con la URL de tu API
2. Ejecutar `npm run build`
3. Desplegar la carpeta `dist/` en tu servidor web
