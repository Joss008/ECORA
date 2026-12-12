# Contrato de API REST — ECORA (`v1`)

Base URL local: `http://localhost:3000/api/v1`

---

## 1. Salud y Estado del Motor IA

### `GET /classifications/status`
Devuelve el modo operativo del motor de visión para que la interfaz informe con transparencia si opera con IA en vivo o en modo demostración.

**Respuesta `200 OK`:**
```json
{
  "mode": "live",
  "provider": "openrouter",
  "model": "google/gemini-2.5-flash",
  "supportsNumericConfidence": false,
  "maxImageSizeBytes": 5242880
}
```

---

## 2. Autenticación y Sesión

### `POST /auth/guest`
Crea una sesión de invitado sin fricción y devuelve un token JWT firmado.

**Respuesta `201 Created`:**
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": "uuid",
    "email": null,
    "displayName": "Visitante Ecora",
    "isGuest": true,
    "preferredLocale": "es"
  }
}
```

### `POST /auth/register`
Registra una cuenta (o convierte la sesión invitado actual si se envía `Authorization: Bearer <guest_jwt>`).

### `POST /auth/login`
Inicia sesión con `email` y `password` devolviendo un nuevo JWT.

### `GET /users/me`
Devuelve el perfil asociado al JWT actual.

---

## 3. Clasificación Inteligente de Residuos

### `POST /classifications`
Requiere cabecera `Authorization: Bearer <jwt>`.  
`Content-Type: multipart/form-data`

**Campos:**
- `image` (File, requerido en modo `live`, JPEG/PNG/WebP <= 5 MB)
- `locale` (String opcional: `"es"` | `"en"`, por defecto `"es"`)
- `demoScenario` (String opcional: solo utilizado cuando el servidor opera en `mode: "demo"`, ej. `"pet_bottle"`, `"alkaline_battery"`, `"greasy_cardboard"`, `"blurry_uncertain"`)

**Respuesta `201 Created`:**
```json
{
  "id": "f47ac10b-58cc-4372-a567-0e02b2c3d479",
  "imageUrl": "/uploads/9f8c2b1a-4d3e-4a7b-9c1e-2a3b4c5d6e7f.jpg",
  "identifiedObject": "Botella plástica de bebida",
  "material": "Plástico PET",
  "category": "plastic",
  "certaintyLevel": "high",
  "confidence": null,
  "recyclable": true,
  "requiresSpecialHandling": false,
  "disposalInstructions": [
    "Vaciar por completo el líquido restante",
    "Enjuagar ligeramente si contiene residuos adheridos",
    "Compactar para reducir volumen y depositar en el contenedor de plásticos/envases"
  ],
  "reuseSuggestions": [
    "Reutilizar como recipiente de riego por goteo casero o semillero"
  ],
  "environmentalContext": "El PET limpio y separado conserva propiedades óptimas para reciclaje mecánico en nuevas fibras o envases.",
  "warnings": [],
  "analysisStatus": "completed",
  "isDemo": false,
  "providerName": "openrouter",
  "modelName": "google/gemini-2.5-flash",
  "latencyMs": 2340,
  "createdAt": "2026-12-11T23:59:00.000Z"
}
```

---

## 4. Historial de Clasificaciones

### `GET /history`
Requiere `Authorization: Bearer <jwt>`.

**Query params opcionales:**
- `category`: filtra por `WasteCategory`
- `includeDemo`: `"true"` | `"false"` (por defecto `"true"` en el historial personal, con etiqueta explícita `isDemo`)
- `page`: entero >= 1 (por defecto `1`)
- `limit`: entero 1..50 (por defecto `12`)

### `GET /history/:id`
Obtiene el detalle íntegro de una clasificación del usuario actual.

---

## 5. Dashboard de Métricas Reales

### `GET /dashboard/metrics`
Calcula indicadores reales sobre la base de datos. Por defecto filtra estrictamente `isDemo = false`.

**Query params opcionales:**
- `scope`: `"global"` | `"personal"` (por defecto `"global"`)
- `includeDemo`: `"false"` por defecto (si se solicita `"true"`, la respuesta marca `includesDemoData: true` para advertirlo en UI)

**Respuesta `200 OK`:**
```json
{
  "totalAnalyzed": 18,
  "completedCount": 16,
  "lowConfidenceCount": 2,
  "demoExcludedCount": 4,
  "includesDemoData": false,
  "recyclingParticipation": {
    "recyclableCount": 12,
    "specialHandlingCount": 3,
    "nonRecyclableOrUncertainCount": 3,
    "recyclableSharePercent": 66.7
  },
  "categoryDistribution": [
    { "category": "plastic", "count": 7, "percentage": 38.9 },
    { "category": "paper_cardboard", "count": 4, "percentage": 22.2 }
  ],
  "topMaterials": [
    { "material": "Plástico PET", "count": 5 },
    { "material": "Aluminio", "count": 3 }
  ],
  "recentActivity": []
}
```
