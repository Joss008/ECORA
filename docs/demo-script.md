# Guion de Video de Presentación — ECORA (Arbiter Hacks V1)

**Duración objetivo:** 2 minutos 30 segundos (rango ideal del hackathon: 2:00 – 3:00 min)  
**Resolución recomendada:** `1920x1080` a 60 fps, zoom del navegador al `100%` o `110%`.

---

## Preparación Previa a Grabar (Checklist de 2 Minutos)

1. Configura tu `OPENROUTER_API_KEY` en `backend/.env` para que la píldora superior muestre **«Visión IA activa»** en verde.
2. Ten listas en una carpeta del escritorio **3 fotografías reales**:
   - **Foto 1 (Reciclable cotidiano):** Una botella plástica PET o lata de aluminio.
   - **Foto 2 (Tratamiento especial / Contaminación):** Una pila alcalina usada, un cable/cargador viejo o una caja de pizza manchada de grasa.
   - **Foto 3 (Prueba de honestidad / Baja certeza):** Una imagen muy borrosa u oscura donde no se distinga el objeto.

---

## Escaleta Cronometrada

### Escena 1 — El problema y la visión de Ecora (`0:00 – 0:28`)
- **En pantalla:** Landing Page de Ecora (`/`). Desplazamiento suave por el Hero, la vista previa interactiva de diagnóstico y los 3 pasos del flujo.
- **Voz en off:**
  > *"Reciclar parece sencillo hasta que tenemos el residuo en la mano: ¿una caja de cartón con grasa va al contenedor de papel? ¿Qué pasa si tiramos una pila o un envase sucio en el contenedor equivocado? Un solo error de separación puede contaminar lotes enteros de material reciclable.*  
  > *Para resolverlo creamos **Ecora**: una plataforma web que utiliza inteligencia artificial multimodal para identificar residuos, enseñar cómo prepararlos y guiar su disposición responsable."*

### Escena 2 — Clasificación en vivo: Envase reciclable + Residuo peligroso (`0:28 – 1:18`)
- **En pantalla:** Clic en **«Clasificar un residuo»** (`/clasificar`).
  1. Arrastra la **Foto 1 (Botella PET)**. Muestra cómo Ecora identifica el objeto, el material (`Plástico PET`), los pasos numerados (vaciar, comprimir, depositar), la recomendación de reutilización y el impacto ambiental cualitativo.
  2. Haz clic en **«Cambiar imagen»** y sube la **Foto 2 (Pila usada o residuo electrónico)**. Destaca el bloque de alerta de **tratamiento especial obligatorio** indicando punto limpio y cero sugerencias domésticas peligrosas.
- **Voz en off:**
  > *"Sin obligar al usuario a registrarse, accedemos directamente al clasificador. Al subir esta botella, Ecora valida los bytes reales del archivo, consulta el modelo de visión a través de nuestra capa desacoplada en NestJS y nos entrega su material, instrucciones exactas de preparación e ideas de reutilización.*  
  > *Y cuando analizamos un residuo crítico —como esta pila agotada—, nuestras reglas de seguridad post-IA activan alertas obligatorias de entrega en punto limpio para evitar contaminación por metales pesados."*

### Escena 3 — Honestidad de la IA ante incertidumbre e Historial (`1:18 – 1:48`)
- **En pantalla:** Sube la **Foto 3 (Imagen borrosa)**. Muestra el aviso **«Ecora no confirma esta clasificación como definitiva»**. Luego navega a **«Historial»** (`/historial`) y filtra por categoría, seleccionando los análisis recién hechos.
- **Voz en off:**
  > *"A diferencia de clasificadores que adivinan con falsa seguridad, Ecora practica abstención responsable: si una fotografía es ambigua o desenfocada, el sistema lo reconoce abiertamente y pide una mejor toma antes que inducir un error de reciclaje.*  
  > *Cada análisis queda registrado en PostgreSQL mediante Prisma, accesible al instante en el historial con filtros por categoría y opción de vincular la sesión a una cuenta permanente."*

### Escena 4 — Dashboard sin greenwashing y Guía Educativa (`1:48 – 2:15`)
- **En pantalla:** Navega a **«Dashboard»** (`/dashboard`), mostrando los indicadores recién actualizados en vivo, la barra de participación en reciclaje, distribución por categorías y top materiales. Luego haz un clic rápido en **«Guía educativa»** (`/guia`) cambiando entre `Papel y cartón` y `Peligroso`.
- **Voz en off:**
  > *"En el Dashboard mostramos únicamente métricas reales calculadas desde la base de datos —total analizado, distribución de categorías, materiales frecuentes y proporción reciclable—, excluyendo datos de prueba y sin inventar cifras ficticias de emisiones evitadas. Además, complementamos la experiencia con una guía práctica sobre preparación y errores frecuentes por tipo de material."*

### Escena 5 — Arquitectura técnica y cierre (`2:15 – 2:30`)
- **En pantalla:** Regreso limpio a la vista del Clasificador o Landing Page (opcional: mostrar 3 segundos la estructura modular `frontend/` + `backend/` con `VisionClassifierPort`).
- **Voz en off:**
  > *"Construido con React, TypeScript, NestJS, PostgreSQL y una arquitectura hexagonal lista para cualquier proveedor de visión, **Ecora** convierte cada duda frente al contenedor en una decisión informada. Turning waste into opportunity through artificial intelligence."*
