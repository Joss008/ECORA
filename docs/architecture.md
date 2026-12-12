# Arquitectura de Software — ECORA

## 1. Visión Arquitectónica

Ecora está diseñado bajo principios de **arquitectura limpia y modular**, separando la experiencia de usuario (SPA React), la orquestación de negocio y seguridad (API REST NestJS), la persistencia relacional (PostgreSQL + Prisma) y la inferencia multimodal de imágenes (Ports & Adapters).

## 2. Capas del Sistema

### 2.1 Capa de Presentación (`frontend/`)
- **Diseño SaaS minimalista:** Inspirado en Linear y Stripe, utilizando la paleta cromática oficial (`#173D32`, `#27845B`, `#E5F2E9`, `#FFFFFF`, `#252B28`, `#F4F6F4`).
- **Pre-procesamiento responsable:** Antes de enviar una fotografía al servidor, el cliente verifica tipo MIME (`image/jpeg`, `image/png`, `image/webp`), tamaño máximo (`5 MB`) y optimiza imágenes de cámara móvil excesivamente grandes (escalado proporcional máximo a `1280px`) para reducir latencia de red e inferencia sin perder detalle del material.
- **Internacionalización (`src/i18n/`):** Diccionario tipado con español (`es`) como idioma activo inicial y estructura preparada para activar inglés (`en`) sin refactorizar componentes.

### 2.2 Capa de Aplicación y Dominio (`backend/src/modules/`)
- **`auth/` y `users/`:** Emisión de sesiones JWT para visitantes (`POST /api/v1/auth/guest`) y soporte de registro/inicio de sesión (`POST /api/v1/auth/register`, `POST /api/v1/auth/login`) permitiendo reclamar el historial acumulado en la sesión invitado.
- **`classification/`:** Coordina la validación binaria de la imagen, el almacenamiento seguro con identificador UUID, la invocación al puerto `VisionClassifierPort`, la normalización estricta con **Zod** y las reglas deterministas de seguridad ambiental.
- **`history/`:** Consulta paginada y filtrada de clasificaciones pertenecientes al usuario autenticado, con soporte de inspección detallada e inclusión/exclusión explícita de registros demo.
- **`dashboard/`:** Ejecuta consultas agregadas reales en PostgreSQL (`COUNT`, `GROUP BY`) sobre clasificaciones reales (`isDemo = false`) para alimentar métricas verificables.

### 2.3 Capa Independiente de Visión IA (`classification/ports` & `adapters`)
- **`VisionClassifierPort`:** Contrato abstracto que recibe `{ imageBuffer, mimeType, locale, demoPreset? }` y devuelve una estructura cruda que posteriormente pasa por `ClassificationNormalizer`.
- **`OpenRouterVisionAdapter`:** Consume cualquier modelo multimodal compatible con el estándar Chat Completions de OpenRouter (por defecto `google/gemini-2.5-flash`), enviando la imagen codificada en Base64 junto con un prompt blindado contra *prompt injection* visual y exigiendo salida JSON estructurada.
- **`DemoVisionAdapter`:** Se activa únicamente cuando no existe `OPENROUTER_API_KEY` (o `AI_PROVIDER=demo`). Etiqueta cada respuesta con `analysisStatus: "demo_mode"` e `isDemo: true`, garantizando transparencia total frente al usuario y al jurado.

## 3. Controles de Seguridad y Calidad

1. **Validación de Magic Bytes:** No se confía en la cabecera `Content-Type` ni en la extensión original del archivo; se inspeccionan los primeros bytes del buffer para confirmar firmas válidas JPEG, PNG o WebP.
2. **Protección de credenciales:** La clave `OPENROUTER_API_KEY` reside exclusivamente en el entorno del backend y nunca se expone en respuestas HTTP ni en el bundle del frontend.
3. **Rate Limiting y CORS:** `@nestjs/throttler` limita la frecuencia de peticiones por IP, y CORS restringe orígenes permitidos según `FRONTEND_ORIGIN`.
4. **Manejo centralizado de errores:** `AllExceptionsFilter` estandariza todas las respuestas de error sin filtrar trazas internas en producción.
