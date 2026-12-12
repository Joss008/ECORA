# ECORA — AI-Powered Waste Classification Platform

> **Turning waste into opportunity through artificial intelligence.**  
> Desarrollado para **Arbiter Hacks V1**.

Ecora es una plataforma web inteligente para la identificación, clasificación y gestión responsable de residuos mediante visión artificial multimodal. Permite analizar fotografías de residuos para determinar su material principal, categoría de separación, pasos de preparación, ideas de reutilización y alertas obligatorias cuando un residuo requiere tratamiento especial o punto limpio.

---

## Principios de Ingeniería e Integridad

1. **Reconocimiento multimodal desacoplado (Ports & Adapters):** Capa independiente `VisionClassifierPort` compatible con modelos de visión a través de **OpenRouter** (ej. `google/gemini-2.5-flash`, `openai/gpt-4o-mini`, `qwen/qwen2.5-vl-72b-instruct`). Si no se configura una clave de API, el sistema activa un **Modo Demostración explícitamente identificado** sin simular análisis ocultos sobre los píxeles.
2. **Abstención honesta ante incertidumbre:** Cuando una fotografía es borrosa, oscura, muestra objetos mezclados o no corresponde a un residuo, Ecora responde `low_confidence` o `unidentified` y jamás presenta una clasificación incierta como confirmada. El nivel numérico `confidence` solo se muestra si el proveedor conectado devuelve probabilidades calibradas nativas.
3. **Métricas reales sin greenwashing:** El Dashboard y la Landing Page calculan indicadores directamente mediante consultas SQL agregadas sobre clasificaciones reales (`isDemo = false`), sin inventar estadísticas ni convertir automáticamente análisis en kilogramos reciclados o emisiones de CO₂ evitadas.
4. **Seguridad de punta a punta:** Validación binaria de *magic bytes* (JPEG/PNG/WebP), almacenamiento con UUID, cabeceras `X-Content-Type-Options: nosniff`, protección de rutas con JWT, *rate limiting* y aislamiento de claves de IA exclusivamente en el backend.

---

## Arquitectura del Proyecto

```text
ecora/
├── docker-compose.yml          # PostgreSQL 16 local listo para desarrollo
├── README.md                   # Guía general de instalación, configuración y despliegue
├── project.md                  # Registro técnico de decisiones arquitectónicas y fases
├── docs/
│   ├── architecture.md         # Arquitectura detallada y controles de seguridad
│   ├── api-contract.md         # Especificación de endpoints REST v1
│   └── demo-script.md          # Guion cronometrado (2–3 min) para Arbiter Hacks V1
├── frontend/                   # React 19 + TypeScript + Vite + Tailwind CSS + Lucide Icons
│   └── src/
│       ├── components/         # UploadDropzone, ClassificationResultPanel, CategoryBadge, AccountPopover
│       ├── pages/              # LandingPage, ClassifierPage, HistoryPage, DashboardPage, GuidePage
│       ├── layouts/            # MainLayout
│       ├── services/           # apiClient (Fetch + Guest JWT), auth, classification, history, dashboard
│       ├── hooks/              # useClassifier, useHistory, useDashboard, useSession
│       ├── i18n/               # Español inicial (es) + soporte estructurado para inglés (en)
│       ├── types/              # Contratos TypeScript
│       └── utils/              # Validación de imágenes, optimización en canvas y metadatos de categorías
└── backend/                    # Node.js + NestJS 11 + TypeScript + Prisma ORM
    ├── prisma/
    │   ├── schema.prisma       # Modelo PostgreSQL (User, Classification, Enums e índices)
    │   └── seed.ts             # Datos opcionales de demostración marcados con isDemo=true
    └── src/
        ├── config/             # Validación de variables de entorno con Zod
        ├── common/             # ExceptionFilter, Guards JWT, Magic-Bytes Validator, scrypt hashing
        ├── prisma/             # PrismaModule global
        └── modules/
            ├── auth/           # Sesión Guest JWT automática + Registro/Login opcional
            ├── users/          # Perfil de usuario
            ├── classification/ # Orquestador, prompts anti-injection, normalizador Zod y adaptadores IA
            ├── history/        # Consulta paginada y filtrada por categoría
            └── dashboard/      # Agregaciones reales sobre PostgreSQL
```

---

## Instalación y Puesta en Marcha Local

### 1. Requisitos previos
- **Node.js** `>= 20` (verificado en `v25.2.1`) y `npm`.
- **PostgreSQL 16+** (mediante Docker Desktop con `docker compose up -d`, instancia local de PostgreSQL o base de datos cloud como Neon / Supabase / Railway).

### 2. Configurar variables de entorno

Copia los archivos `.env.example` en `backend/` y `frontend/`:

```powershell
Copy-Item backend/.env.example backend/.env
Copy-Item frontend/.env.example frontend/.env
```

Edita `backend/.env` con tus credenciales reales:
- `DATABASE_URL`: cadena de conexión PostgreSQL (el valor por defecto coincide con `docker-compose.yml`).
- `JWT_SECRET`: cadena aleatoria segura de al menos 32 caracteres.
- `OPENROUTER_API_KEY`: clave de API de [OpenRouter](https://openrouter.ai/) para habilitar el reconocimiento de imágenes en vivo (`mode: "live"`). Si se deja vacía con `AI_PROVIDER="auto"`, Ecora funcionará de forma transparente en **Modo Demostración** (`mode: "demo"`).
- `OPENROUTER_MODEL`: modelo multimodal (por defecto `google/gemini-2.5-flash`).

### 3. Iniciar PostgreSQL y sincronizar esquema Prisma

Si utilizas Docker Desktop:
```powershell
docker compose up -d
```
*(Si utilizas una instalación nativa de PostgreSQL en Windows o una URL en la nube, asegúrate de que `DATABASE_URL` en `backend/.env` apunte a tu base de datos activa).*

Instala dependencias y aplica el esquema:
```powershell
npm --prefix backend install
npm --prefix backend run prisma:generate
npm --prefix backend run prisma:push
```

*(Opcional)* Cargar los 4 registros de demostración identificados explícitamente con `isDemo: true` (excluidos por defecto de las métricas reales del Dashboard):
```powershell
npm --prefix backend run prisma:seed
```

### 4. Iniciar Backend y Frontend

En una terminal (API REST en `http://localhost:3000/api/v1`):
```powershell
npm --prefix backend run start:dev
```

En una segunda terminal (Aplicación web en `http://localhost:5173`):
```powershell
npm --prefix frontend install
npm --prefix frontend run dev
```

---

## Ejecución de Pruebas y Compilación

```powershell
# Pruebas unitarias e integración HTTP del Backend (Jest)
npm --prefix backend test

# Compilación de producción del Backend
npm --prefix backend run build

# Pruebas unitarias del Frontend (Vitest)
npm --prefix frontend test

# Compilación de producción del Frontend (TypeScript + Vite)
npm --prefix frontend run build
```

---

## Guía de Despliegue (Producción / Hackathon)

1. **Base de datos (PostgreSQL):** Crea una instancia gratuita en **Neon**, **Supabase** o **Railway** y copia su `DATABASE_URL` con `?sslmode=require`.
2. **Backend (Render / Railway / Fly.io):**
   - Directorio raíz: `backend`
   - Build command: `npm install && npx prisma generate && npx prisma db push && npm run build`
   - Start command: `npm run start:prod`
   - Variables de entorno: `DATABASE_URL`, `JWT_SECRET`, `FRONTEND_ORIGIN` (dominio público del frontend), `AI_PROVIDER=openrouter`, `OPENROUTER_API_KEY`, `OPENROUTER_MODEL=google/gemini-2.5-flash`.
3. **Frontend (Vercel / Netlify / Cloudflare Pages):**
   - Directorio raíz: `frontend`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Variable de entorno: `VITE_API_BASE_URL=https://<tu-backend>/api/v1`
   - Configura rewrite SPA (`/* -> /index.html`).
