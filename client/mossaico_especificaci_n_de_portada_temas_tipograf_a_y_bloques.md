# Mossaico — Especificación de Portada, Temas, Tipografía y Bloques

Documento de aterrizaje funcional y técnico para ampliar las capacidades editoriales y visuales de **Mossaico** sin romper el desacoplamiento entre contenido (`issues`, `articles`, `blocks`) y presentación (`themes`, `editorial.css`).

---

## 1. Editar y crear una portada (`Issue Cover`)

* **Concepto original:** Editar/crear una portada.
* **Aterrizaje en Mossaico:** **Módulo de Portada Estructurada por Edición (`cover_json` en `issues`)**, evitando un lienzo libre de diseño gráfico.
* **Qué permite:**
  * Definir título principal, subtítulo o lema de la edición y número/fecha (`issue_number`).
  * Asociar una imagen de portada (`src`, `alt`, crédito).
  * Mostrar una lista de destacados automáticos tomados de los artículos marcados como *destacados* en `/issue`.
  * Elegir entre **2 o 3 composiciones cerradas**:
    * *Clásica vertical*
    * *Imagen a sangre con texto superpuesto*
    * *Tipográfica minimalista*
* **Ubicación en el flujo:** Sección o pestaña dedicada en `/issue` ("Portada"), que se inyecta automáticamente como primera página en `/issue/export` y en la salida HTML/PDF (`@media print` con salto de página automático).

### Ejemplo de estructura `cover_json`

```json
{
  "layout": "classic_vertical",
  "title": "Edición 01 — Archivo y Materia",
  "subtitle": "Notas sobre diseño editorial digital",
  "issue_label": "Año I · N.º 01",
  "cover_image": {
    "src": "https://assets.mossaico.local/covers/edicion-01.jpg",
    "alt": "Portada de la edición 01",
    "credit": "Redacción Mossaico"
  },
  "featured_article_ids": ["art_101", "art_104"]
}
```

---

## 2. Modificar y elegir fuentes tipográficas (`Typography Presets`)

* **Concepto original:** Modificar/elegir las fuentes tipográficas.
* **Aterrizaje en Mossaico:** **Selector de pares tipográficos editoriales (*Font Pairings*)** en lugar de un desplegable abierto con cientos de fuentes sin jerarquía.
* **Qué permite:**
  * Escoger combinaciones equilibradas entre *Display/Títulos*, *Cuerpo de lectura* y *Metadatos/Etiquetas*:
    * *Serif clásica + Sans neutra*
    * *Editorial de alto contraste + Monoespaciada*
    * *Display expresiva + Sans limpia*
  * Ajustar de forma controlada la **escala de lectura**: compacta, estándar u holgada.
* **Persistencia:** Actualiza únicamente las claves `typography` dentro de `tokens_json` en la tabla `themes`, sin modificar el contenido de los artículos.

---

## 3. Elegir temática visual y paleta de colores (`Theme Tokens`)

* **Concepto original:** Permitir elegir una temática visual (incluyendo paleta de colores, etc.).
* **Aterrizaje en Mossaico:** ***Presets* de tema basados en *design tokens***.
* **Qué permite:** Cambiar toda la atmósfera de la revista en un clic (por ejemplo: *Papel/Tinta clásica*, *Editorial oscura de alto contraste*, *Sepia/Archivo*, o *Minimalista contemporánea*). Cada temática ajusta de forma coherente:
  * **Superficies:** `background`, `surface_subtle`, `surface_callout`.
  * **Tintas:** `primary`, `secondary`, `muted`.
  * **Color de acento:** `brand`, `highlight`.
  * **Estilo gráfico:** grosor y estilo de separadores, radios de borde (rectos editoriales vs. suaves) y tratamiento de *callouts*.
* **Ventaja arquitectónica:** Activa de forma natural la evolución multi-proyecto de Mossaico (`themes`), permitiendo crear o clonar una temática para cada publicación o número.

---

## 4. Mayor cantidad de elementos literarios y organización gráfica (`Block Library`)

* **Concepto original:** Mayor cantidad de elementos literarios u organización gráfica.
* **Aterrizaje en Mossaico:** **Ampliación del catálogo de bloques semánticos (`block_type`)** para cubrir narrativa real de revista, tanto literaria como visual.

### Nuevos bloques literarios
* `epigraph`: Epígrafe o frase inicial antes de abrir el artículo, con autor o fuente.
* `dropcap_paragraph`: Párrafo de apertura con letra capital (*capitular*) automática.
* `interview_qa`: Bloque de entrevista estructurada (pregunta y respuesta vinculadas).
* `footnote` / `marginalia`: Nota al margen o aclaración breve ligada a la lectura.

### Nuevos bloques de organización gráfica
* `divider`: Separador editorial con variantes (línea fina, ornamento tipográfico, espacio de respiro).
* `gallery`: Rejilla limpia de 2 o 3 imágenes con pie de foto común.
* `spec_sheet`: Ficha técnica o lista de datos clave (ideal para reseñas, perfiles o catálogos).
* `two_column`: Contenedor para texto o comparativa en dos columnas (web y PDF impreso).

---

## 5. Impacto en la arquitectura

| Funcionalidad | Cambio en Base de Datos | Dónde se edita | Dónde se renderiza |
| :--- | :--- | :--- | :--- |
| **Portada** | Campo `cover_json` en `issues` | `/issue` (pestaña Portada) | `/issue/export` + `htmlExporter.ts` |
| **Fuentes tipográficas** | `tokens_json.typography` en `themes` | Panel de Tema / Ajustes de Edición | `themeTokens.ts` → `editorial.css` |
| **Temática y paleta** | Nuevos registros en `themes` | Selector de Tema en `/issue` | `themeTokens.ts` → variables CSS |
| **Elementos literarios/gráficos** | Ampliar el `CHECK` de `blocks.block_type` | `ArticleWorkshopPage.tsx` (`/articles/:id/edit`) | `blockRenderer.tsx` |

---

## 6. Orden de implementación recomendado

1. **Bloques prioritarios:** Incorporar `epigraph`, `divider` y `spec_sheet` en `blockRenderer.tsx` y en la restricción `block_type` de la base de datos.
2. **Portada estructurada:** Añadir `cover_json` en `issues` y su vista previa en `/issue/export` con salto de página para `@media print`.
3. **Presets de tema y tipografía:** Habilitar el selector de combinaciones tipográficas y paletas visuales alimentando `themes.tokens_json`.