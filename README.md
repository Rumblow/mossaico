# Mossaico — Plataforma de Producción Editorial Digital (MVP)

**Mossaico** es una aplicación web de producción editorial digital concebida para conducir una idea desde la síntesis inicial hasta una edición terminada y lista para publicación. En su MVP opera bajo un sistema tipográfico normativo único, manteniendo desde la base de datos y los contratos de dominio una arquitectura desacoplada lista para escalar a múltiples publicaciones (*multi-tenant*) y múltiples sistemas de diseño (*theming engine*).

---

## Principios Arquitectónicos

1. **Desacoplamiento estricto Contenido / Presentación:** Las tablas `articles` y `blocks` prohíben el almacenamiento de estilos CSS en línea (`style="..."`) o etiquetas HTML de maquetación. La persistencia resguarda semántica pura (`subheading`, `paragraph`, `quote`, `callout`, `image`) y Markdown ligero; la identidad visual proviene íntegramente de `themes.tokens_json` inyectado como *CSS Custom Properties*.
2. **Síntesis vinculada a la pieza:** La tesis rectora (`articles.thesis`) y las notas de apoyo (`source_notes`) conviven en la misma mesa de trabajo del editor modular, con inserción directa de citas al cuerpo.
3. **Integridad transaccional y SQL portable:** Esquema SQL estándar compatible con **SQLite** (motor local vía `better-sqlite3` con `PRAGMA foreign_keys = ON` y modo WAL) y **PostgreSQL**, incluyendo borrado en cascada (`ON DELETE CASCADE`) y normalización transaccional de `sort_order` sin huecos ni duplicados.
4. **Salida autónoma de alta fidelidad:** Exportación directa a **HTML5 autocontenido** (con variables CSS del tema y reglas `@media print` embebidas sin CDNs externos, listo para offline o PDF vía navegador) y volcado completo del árbol relacional en **JSON estructurado**.

---

## Estructura del Repositorio

```text
mossaico/
├── client/                          # Frontend: React + TypeScript + Vite + Tailwind CSS
│   ├── src/
│   │   ├── types/index.ts           # Contratos TS estrictos del dominio editorial
│   │   ├── api/mossaicoApi.ts       # Cliente HTTP tipado (/api/issues, /articles, /blocks, /notes, /export)
│   │   ├── renderer/
│   │   │   ├── themeTokens.ts       # Inyección y serialización de tokens_json a CSS Custom Properties
│   │   │   ├── blockRenderer.tsx    # Renderizador puro de bloques semánticos + Markdown seguro (0% XSS)
│   │   │   └── editorial.css        # Hoja de estilos gobernada por variables CSS + @media print A4
│   │   ├── exporter/
│   │   │   ├── htmlExporter.ts      # Generador de documento HTML5 autónomo con CSS embebido
│   │   │   └── jsonExporter.ts      # Exportador del árbol relacional completo en JSON estructurado
│   │   ├── components/              # Componentes modulares (layout, planning, workshop, export)
│   │   ├── pages/
│   │   │   ├── IssuePage.tsx            # Pantalla 1 (/issue): Pauta, estados y sumario ordenado
│   │   │   ├── ArticleWorkshopPage.tsx  # Pantalla 2 (/articles/:id/edit): Síntesis, bloques y preview vivo
│   │   │   └── ExportPage.tsx           # Pantalla 3 (/issue/export): Auditoría editorial y salida HTML/PDF/JSON
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── package.json
├── server/                          # Backend: Node.js + Express + TypeScript + SQLite (better-sqlite3)
│   ├── src/
│   │   ├── db/
│   │   │   ├── schema.sql           # Tablas: themes, publications, issues, articles, blocks, source_notes
│   │   │   ├── seed.sql             # Tema normativo inicial, publicación, edición Nº 1 y pieza completa
│   │   │   └── connection.ts        # Auto-inicialización de esquema y seed transaccional
│   │   ├── services/
│   │   │   ├── reorderService.ts    # Reordenamiento y compactación transaccional de sort_order
│   │   │   └── validationService.ts # Sanitización anti-XSS y validación estricta de bloques
│   │   ├── routes/
│   │   │   ├── issues.routes.ts
│   │   │   ├── articles.routes.ts
│   │   │   ├── blocks.routes.ts
│   │   │   └── notes.routes.ts
│   │   └── app.ts                   # Servidor Express montado en /api (puerto 3001 por defecto)
│   └── package.json
└── README.md
```

---

## Puesta en Marcha Local

### Requisitos previos
- **Node.js** `>= 20.x` (probado en Node.js v24) y **npm**.

### 1. Iniciar el Backend (`server/`)

```bash
cd server
npm install
npm run dev
```

- El servidor levanta en `http://localhost:3001/api`.
- Al arrancar por primera vez crea automáticamente `server/data/mossaico.sqlite`, ejecuta `schema.sql` y carga los datos iniciales de `seed.sql`.

### 2. Iniciar el Frontend (`client/`)

En una segunda terminal:

```bash
cd client
npm install
npm run dev
```

- La aplicación web estará disponible en `http://localhost:5173`.
- Vite redirige automáticamente las peticiones `/api/*` hacia `http://localhost:3001`.

---

## Endpoints Principales de la API REST

| Método | Ruta | Descripción |
| :--- | :--- | :--- |
| `GET` | `/api/issues/active` | Obtiene la edición activa junto con su publicación, tema y artículos ordenados. |
| `PATCH` | `/api/issues/:id` | Actualiza título, número o estado (`draft`, `in_progress`, `published`) de la edición. |
| `PUT` | `/api/issues/:id/articles/reorder` | Reordena transaccionalmente el sumario de artículos (`{ orderedIds: string[] }`). |
| `GET` | `/api/articles/:id` | Hidrata el taller completo del artículo (pieza, bloques, notas de síntesis y tema). |
| `POST` | `/api/articles` | Crea una nueva pieza en la edición activa con bloque inicial opcional. |
| `PATCH` | `/api/articles/:id` | Actualiza título, tesis o estado editorial (`idea`, `draft`, `ready`). |
| `DELETE` | `/api/articles/:id` | Elimina el artículo en cascada y compacta `sort_order` en la edición. |
| `POST` | `/api/blocks` | Inserta un bloque semántico (`subheading`, `paragraph`, `quote`, `callout`, `image`). |
| `PATCH` | `/api/blocks/:id` | Actualiza el contenido o muta el tipo semántico del bloque. |
| `POST` | `/api/blocks/:id/move` | Desplaza un bloque (`up` / `down`) normalizando `sort_order` sin huecos. |
| `DELETE` | `/api/blocks/:id` | Elimina un bloque y recalcula `sort_order` secuencialmente. |
| `GET/POST/PATCH/DELETE` | `/api/notes` | CRUD completo de notas de síntesis (`source_notes`) vinculadas al artículo. |
| `GET` | `/api/export` | Devuelve el árbol relacional íntegro de la edición para auditoría y exportación HTML/JSON. |
