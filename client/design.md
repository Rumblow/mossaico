# Mossaico — Identidad visual (design.md)

> **Del fragmento a la edición.**
> Este documento es la fuente de verdad del diseño de Mossaico. Todo componente nuevo debe poder explicarse con las reglas de aquí. Si no puede, se discute la regla antes de romperla.

Sistema de diseño del MVP: **Normativo**.

---

## 1. Concepto

Una pieza editorial se construye con **teselas**. Cada bloque semántico es una tesela; la edición es el mosaico terminado. La fragmentación no es el enemigo, es la materia prima: Mossaico aporta la *regla de ensamblaje* (tipografía y maquetación normativas).

**Arquetipo:** el artesano riguroso. Taller de imprenta con instrumental contemporáneo. Ni startup juguetona ni institución solemne.

**Atributos:** riguroso · atrevido · artesanal · preciso · cálido.

### Principios

1. **La interfaz es un mosaico.** Las piezas, los estados y las portadas se componen con teselas, no se decoran con ellas.
2. **Fragmento, luego regla.** Se piensa libre y se compone normado.
3. **Color con significado.** Cada color pleno representa un estado. Nunca se usa solo por adorno.
4. **Tipografía con autoridad.** Los titulares son grandes, densos y editoriales.
5. **Terminología de oficio.** Se habla como editor, no como software.
6. **Todo lo que sale, sale listo.**

---

## 2. Color

### Paleta base

| Token | Hex | Rol |
|---|---|---|
| `--mos-ink` | `#111827` | Texto, fondos oscuros, botón primario, logo |
| `--mos-paper` | `#FAF6EC` | Fondo de página y superficies claras |
| `--mos-terracota` | `#C2562E` | Acento de marca, acción principal, foco |
| `--mos-ambar` | `#F0B93B` | Estado **Borrador** (`draft`), avisos |
| `--mos-verde` | `#2F855A` | Estado **Listo** (`ready`) |
| `--mos-piedra` | `#D9D2BF` | Estado **Idea**, teselas neutras |

### Color por estado

| Estado | Tesela | Texto sobre tesela |
|---|---|---|
| Idea | `--mos-piedra` | `--mos-ink` |
| Borrador (`draft`) | `--mos-ambar` | `--mos-ink` |
| Listo (`ready`) | `--mos-verde` | `#FFFFFF` |
| Acción / nueva pieza | `--mos-terracota` | `#FFFFFF` |

### Reglas

- Un solo acento de marca: **terracota**. No introducir azules ni morados.
- El ámbar **siempre** lleva texto tinta. Blanco sobre ámbar no cumple contraste.
- Terracota con texto blanco queda cerca del mínimo AA (≈4.5:1): usarlo en texto de 14 px o más en peso 600, o en titulares grandes. Verificar con una herramienta de contraste antes de usarlo con texto pequeño o fino.
- Texto sobre fondo claro: `--mos-ink`. Texto secundario: tinta al 70 % de opacidad como mínimo.
- Nunca comunicar un estado solo con color: acompañarlo de etiqueta (`draft`, `ready`) o icono.

---

## 3. Tipografía

| Rol | Familia | Pesos | Uso |
|---|---|---|---|
| **Display / editorial** | Fraunces | 500 cursiva, 600, 900 | Titulares, wordmark, citas, portadas |
| **Interfaz** | Inter | 400, 500, 600 | Controles, etiquetas, cuerpo de UI |
| **Metadatos** | JetBrains Mono | 400, 500 | Estados, numeración (`01`), contadores, rótulos técnicos |

Respaldos: Fraunces → `Georgia, serif`; Inter → `system-ui, sans-serif`; JetBrains Mono → `ui-monospace, monospace`.

### Escala

| Nivel | Tamaño | Interlineado | Peso | Notas |
|---|---|---|---|---|
| Hero | 92 px | 0.92 | 900 | Tracking −0.03em. Una palabra clave en cursiva 500 y terracota |
| Titular de sección | 64 px | 0.95 | 900 | Tracking −0.02em |
| Titular de pieza | 34–50 px | 1.0–1.05 | 900 | Sobre teselas |
| Cita | 17 px | 1.4 | 500 cursiva | Fraunces |
| Cuerpo de UI | 14–15 px | 1.5 | 400 | Inter |
| Etiqueta | 13 px | 1.3 | 600 | Inter |
| Metadato | 12 px | 1.3 | 400–500 | JetBrains Mono, mayúsculas con tracking .06–.08em |

### Reglas

- **El titular editorial lleva una palabra en cursiva terracota.** Es la firma tipográfica de la marca. Una por titular, no más.
- La mono comunica que hay estructura bajo el texto. No usarla en párrafos.
- Máximo dos pesos de Fraunces por pantalla.

---

## 4. Logotipo

### Monograma

Una **M construida con teselas** sobre una retícula de 5×5, con junta visible entre módulos. Son 13 teselas: dos columnas laterales completas, las dos diagonales superiores y el centro.

- **La tesela central es siempre terracota.** Es la «tesela clave».
- Las demás teselas: papel sobre fondo tinta, o tinta sobre fondo papel.
- Contenedor: cuadrado con radio de esquina de 20 % del lado.

### Wordmark

*Mossaico* en Fraunces 900. La doble «ss» es el detalle distintivo del nombre; no se separa ni se altera su espaciado.

### Uso

- Tamaño mínimo del monograma: 18 px.
- Zona de respeto: el equivalente a una tesela alrededor.
- No rotar, no estirar, no cambiar el color de la tesela central.

### SVG de referencia (monograma, 30×30)

```svg
<svg width="30" height="30" viewBox="0 0 30 30" role="img" aria-label="Mossaico">
  <rect width="30" height="30" rx="6" fill="#111827"/>
  <!-- columnas laterales -->
  <g fill="#FAF6EC">
    <rect x="4"    y="4"    width="4.4" height="4.4" rx="0.6"/>
    <rect x="4"    y="9.2"  width="4.4" height="4.4" rx="0.6"/>
    <rect x="4"    y="14.4" width="4.4" height="4.4" rx="0.6"/>
    <rect x="4"    y="19.6" width="4.4" height="4.4" rx="0.6"/>
    <rect x="4"    y="24.8" width="4.4" height="4.4" rx="0.6"/>
    <rect x="24.8" y="4"    width="4.4" height="4.4" rx="0.6"/>
    <rect x="24.8" y="9.2"  width="4.4" height="4.4" rx="0.6"/>
    <rect x="24.8" y="14.4" width="4.4" height="4.4" rx="0.6"/>
    <rect x="24.8" y="19.6" width="4.4" height="4.4" rx="0.6"/>
    <rect x="24.8" y="24.8" width="4.4" height="4.4" rx="0.6"/>
    <!-- diagonales -->
    <rect x="9.2"  y="9.2"  width="4.4" height="4.4" rx="0.6"/>
    <rect x="19.6" y="9.2"  width="4.4" height="4.4" rx="0.6"/>
  </g>
  <!-- tesela clave -->
  <rect x="14.4" y="14.4" width="4.4" height="4.4" rx="0.6" fill="#C2562E"/>
</svg>
```

> Nota de implementación: el generador usa `x = 4 + col × 5.2` e `y = 4 + fila × 5.2`. Con ese paso, las columnas laterales ocupan hasta ~29 px de un lienzo de 30. Al fijar el logo definitivo conviene recalcular los márgenes para que la M quede centrada. Este SVG es una referencia, no el asset final.

---

## 5. Gramática gráfica: la tesela

Un solo motivo recurrente: **el módulo con junta**.

| Propiedad | Valor |
|---|---|
| Radio de esquina | 12 px (teselas grandes), 2–3 px (teselas pequeñas) |
| Junta (gap) | 8 px entre teselas de interfaz, 4 px en retículas finas |
| Forma | Cuadrada o rectangular de múltiplos de la unidad de fila |
| Relleno | Color plano, sin degradados ni sombras |
| Vacía | Borde discontinuo 2 px en tinta sobre fondo papel |

### Dónde aparece

- **Piezas:** cada pieza del sumario es una tesela grande coloreada por su estado.
- **Contadores:** bloques de color con numeral mono/display enorme.
- **Progreso de edición:** una fila de teselas que se rellenan a medida que las piezas pasan a `ready`.
- **Estados vacíos:** retícula casi vacía con una tesela de acento.
- **Portada de edición:** retícula generativa donde cada tesela es un bloque y su color es su estado; la tarjeta del título ocupa un hueco central.
- **Pie de exportación:** monograma + «Compuesto con Mossaico».

### Qué evitar

- Sombras, degradados y efectos de vidrio.
- Más de un acento de marca.
- Teselas decorativas que no representen una pieza, un bloque o un estado.

---

## 6. Espaciado y layout

- Unidad base: **8 px**. Escala: 4 · 8 · 12 · 16 · 24 · 32 · 48 · 64.
- Contenedor principal: máx. **1160 px**, relleno lateral de 32 px.
- Grilla de composición: 4 columnas con filas de **150 px** en Pauta; 6 columnas con filas de **120 px** en portadas.
- Barra superior: borde inferior de 2 px (tinta sobre papel, papel sobre tinta).
- Responsive: bajo **760 px**, la grilla de teselas colapsa a una sola columna y cada tesela pierde su posición fija.

---

## 7. Componentes

### Barra de navegación
Fondo del tema, borde inferior 2 px. Monograma 34 px + wordmark + rótulo mono (`/ CUADERNOS · Nº 1`). Navegación en píldoras: la activa en terracota con texto blanco; las inactivas con borde 1 px.

### Botones

| Tipo | Fondo | Texto | Uso |
|---|---|---|---|
| Primario | `--mos-terracota` | Blanco | Acción principal de la vista (Crear pieza, Descargar) |
| Sobre tesela | `--mos-ink` o `--mos-paper` | Contraste con la tesela | Acciones dentro de una pieza (Abrir taller) |
| Secundario | Papel | Tinta | Exportaciones alternativas |

Forma: píldora (radio 999 px). Altura táctil mínima 44 px. Peso 600, 13–14 px.

### Pieza (tesela de contenido)
Estructura interna: rótulo mono con número y estado → titular Fraunces 900 → cita en cursiva → pie con metadatos mono (`6 bloques · 2 notas`) y acción.

### Formulario
Los campos sobre tesela terracota llevan borde de 2 px blanco, fondo transparente y texto blanco. Sobre papel: borde tinta. Toda entrada con etiqueta accesible (visible o `sr-only`).

### Contadores de estado
Bloque con numeral Fraunces 900 de 56 px y rótulo mono en mayúsculas. Color de fondo según el estado.

### Aviso de auditoría
Franja ámbar con texto tinta, etiqueta mono (`1 AVISO`), mensaje en tono de corrector de estilo y acción «Corregir» en píldora tinta.

### Portada de edición
Retícula de 6 columnas. Teselas coloreadas por estado de bloque. Tarjeta central en papel con rótulo mono, título Fraunces 900 de 50 px y pie con metadatos y marca.

---

## 8. Voz y terminología

**Voz:** la de un buen editor de mesa. Clara, económica, con vocabulario del oficio.

| Evitar | Preferir |
|---|---|
| «¡Crea tu contenido increíble!» | «Incorporar nueva pieza a la edición» |
| «Error en el documento» | «Pieza excluida: estado `draft`» |
| «Publicar» (genérico) | «Aprobar como listo», «Exportar edición» |

### Léxico oficial

| Término | Significado |
|---|---|
| **Pieza** | Unidad editorial |
| **Bloque** | Tesela semántica dentro de una pieza |
| **Nota** | Síntesis crítica asociada |
| **Pauta** | Plan y secuencia de la edición |
| **Taller** | Espacio de composición de una pieza |
| **Auditoría** | Control previo a la salida |
| **Edición** | El mosaico terminado |

### Taglines

- Principal: **Del fragmento a la edición.**
- Descriptor: *Producción editorial digital, de la idea a la edición lista.*
- Titular de auditoría: *Todo lo que sale, sale listo.*

---

## 9. Accesibilidad

- Contraste mínimo AA (4.5:1 texto normal, 3:1 texto grande). Revisar cada par color/texto antes de añadirlo.
- Estados siempre con etiqueta textual, no solo color.
- Las retículas decorativas llevan `aria-hidden="true"`; el significado vive en el texto.
- Objetivos táctiles de al menos 44 px.
- Foco visible: contorno de 2 px terracota con separación de 2 px.
- Respetar `prefers-reduced-motion` en cualquier animación de teselas.

---

## 10. Design tokens (CSS)

```css
:root {
  /* Color */
  --mos-ink: #111827;
  --mos-paper: #FAF6EC;
  --mos-terracota: #C2562E;
  --mos-ambar: #F0B93B;
  --mos-verde: #2F855A;
  --mos-piedra: #D9D2BF;

  /* Estados */
  --state-idea: var(--mos-piedra);
  --state-draft: var(--mos-ambar);
  --state-ready: var(--mos-verde);
  --on-idea: var(--mos-ink);
  --on-draft: var(--mos-ink);
  --on-ready: #FFFFFF;
  --on-accent: #FFFFFF;

  /* Tipografía */
  --font-display: "Fraunces", Georgia, serif;
  --font-ui: "Inter", system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;

  /* Espaciado (base 8) */
  --space-1: 4px;  --space-2: 8px;   --space-3: 12px;
  --space-4: 16px; --space-5: 24px;  --space-6: 32px;
  --space-7: 48px; --space-8: 64px;

  /* Tesela */
  --tile-radius: 12px;
  --tile-radius-sm: 3px;
  --tile-gap: 8px;
  --tile-gap-fine: 4px;
  --tile-row: 150px;
  --tile-row-cover: 120px;

  /* Layout */
  --container: 1160px;
  --bar-border: 2px;
  --touch-min: 44px;
}

/* Modo oscuro (Auditoría y exportación) */
[data-theme="dark"] {
  --bg: var(--mos-ink);
  --fg: var(--mos-paper);
}
[data-theme="light"], :root {
  --bg: var(--mos-paper);
  --fg: var(--mos-ink);
}
```

### Carga de fuentes

```html
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,600;0,9..144,900;1,9..144,500&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap">
```

Para la exportación HTML5 autocontenida, incrustar las fuentes como `data:` URI o usar los respaldos del sistema, ya que el archivo no debe depender de red.

---

## 11. Multiproyecto y multisistema (a futuro)

Este documento define **Normativo**, el único sistema visual del MVP. La arquitectura asume que:

- Cada **sistema de diseño** futuro (candidatos: *Tesauro*, *Pliego*, *Folio*) es una *colocación distinta de las mismas teselas*: cambia la paleta, la tipografía y la regla de composición, no el modelo de datos.
- Los tokens de la sección 10 son la capa de intercambio: un sistema nuevo redefine variables, no componentes.
- La terminología (sección 8) es común a todos los sistemas.

---

## 12. Pendientes por decidir

- Asset final del monograma (centrado y variantes: positivo, negativo, monocromo).
- Animación de las teselas al cambiar de estado.
- Lógica de la portada generativa a partir de los bloques reales de la edición.
- Revisión de contraste con herramienta sobre todos los pares de color/texto.
- Versión del sistema para el modo oscuro del taller (editor de bloques), aún no diseñado.