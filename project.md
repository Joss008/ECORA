# ECORA — Registro Técnico del Proyecto

**Elevator Pitch:** Turning waste into opportunity through artificial intelligence.  
**Evento:** Arbiter Hacks V1

---

## 1. Propósito del Documento

Este archivo mantiene el registro vivo de arquitectura, decisiones técnicas (ADRs), estructura modular y avance por fases durante el desarrollo de **Ecora**.

## 2. Stack Seleccionado

- **Frontend:** React 19, TypeScript, Vite 6, Tailwind CSS 3.4, React Router 7, Lucide Icons, Fetch API tipada.
- **Backend:** Node.js, NestJS 11, TypeScript, validación con `class-validator` y `zod`, protección con `@nestjs/jwt` y `@nestjs/throttler`.
- **Base de datos:** PostgreSQL 16 (vía Docker Compose en local o cualquier proveedor cloud compatible) + Prisma ORM 6.
- **Inteligencia Artificial:** Capa hexagonal independiente (`VisionClassifierPort`) con adaptador real compatible con **OpenRouter** (`OpenRouterVisionAdapter`) y adaptador explícito de demostración (`DemoVisionAdapter`) cuando no hay clave de API configurada.

## 3. Decisiones Arquitectónicas Principales

1. **Separación estricta entre datos reales y modo demostración (`isDemo`):**
   - Cada clasificación almacena `isDemo: boolean` y `analysisStatus`.
   - El Dashboard y las estadísticas públicas de la Landing Page consultan por defecto `isDemo = false` y nunca extrapolan kilogramos reciclados ni emisiones de CO₂ evitadas.
2. **Honestidad epistémica en el reconocimiento de imágenes:**
   - `confidence` es `Float?` (`null` cuando el modelo multimodal no provee una probabilidad numérica calibrada).
   - Ante imágenes borrosas, ambiguas, con múltiples objetos no separables o que no representan residuos, el sistema responde `analysisStatus: "low_confidence"` o `"unidentified"` y jamás afirma una categoría como segura.
   - Reglas deterministas post-IA refuerzan obligatoriamente advertencias de tratamiento especial para categorías `hazardous` y `electronic`.
3. **Autenticación Guest JWT + Registro Opcional:**
   - Para evitar bloqueos en la demostración de 2–3 minutos del hackathon sin sacrificar seguridad ni trazabilidad por usuario, el cliente obtiene automáticamente una sesión `Guest JWT` firmada al iniciar y puede promoverla a cuenta registrada con correo y contraseña.
4. **Seguridad en carga de archivos sin dependencias nativas frágiles:**
   - Validación binaria de *magic bytes* (JPEG, PNG, WebP), límite de tamaño (5 MB por defecto), nombres basados en UUID y hashing de contraseñas mediante `node:crypto` (`scrypt` + `timingSafeEqual`).
5. **Internacionalización preparada desde la base:**
   - Interfaz inicial en español (`es`) con diccionario tipado y soporte en la capa de IA para generar recomendaciones en `es` o `en` manteniendo categorías canónicas invariables.

## 4. Estado de Fases

- [x] **Fase 1 — Arquitectura:** Estructura modular, `docker-compose.yml`, esquema Prisma, contratos API y documentación técnica.
- [x] **Fase 2 — Interfaz:** Sistema visual minimalista, Landing Page, Clasificador, Resultados, Historial, Dashboard y Guía Educativa (compilación Vite + 4/4 tests Vitest).
- [x] **Fase 3 — Backend:** Módulos NestJS (`auth`, `users`, `classification`, `history`, `dashboard`), Prisma y seguridad binaria de archivos.
- [x] **Fase 4 — Inteligencia Artificial:** Puerto y adaptadores de visión (`OpenRouterVisionAdapter` y `DemoVisionAdapter`), prompts estructurados, validación Zod y reglas de incertidumbre/seguridad.
- [x] **Fase 5 — Integración:** Conexión extremo a extremo y suite completa de pruebas unitarias e integración HTTP (`6/6` suites, `14/14` tests en Backend + `4/4` en Frontend).
- [x] **Fase 6 — Presentación:** `README.md`, semilla opcional identificada como demo (`prisma/seed.ts`) y guion de video en `docs/demo-script.md` para Arbiter Hacks V1.
