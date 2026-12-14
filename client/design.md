# Mossaico — Identidad visual (design.md)

> **Del fragmento a la edición.**
> Este documento es la fuente de verdad del diseño de Mossaico. Todo componente nuevo debe poder explicarse con las reglas de aquí. Si no puede, se discute la regla antes de romperla.

Sistema de diseño del MVP: **Normativo**.

**Versión 2.** Respecto a la versión anterior, este documento incorpora cuatro reglas transversales:

1. La estructura de página es una **Bento Grid**.
2. La interfaz mantiene una **jerarquía de énfasis**: no todo compite por destacar.
3. Todo el espaciado sigue un **ritmo de 8 px**.
4. Los botones de píldora del cuerpo tienen **efecto magnético**.

---

## 1. Concepto

Una pieza editorial se construye con **teselas**. Cada bloque semántico es una tesela; la edición es el mosaico terminado. La fragmentación no es el enemigo, es la materia prima: Mossaico aporta la *regla de ensamblaje* (tipografía y maquetación normativas).

La Bento Grid es la traducción directa de esa idea a la interfaz: cada pantalla es un mosaico de módulos rectangulares de distintos tamaños, separados por una junta constante.

**Arquetipo:** el artesano riguroso. Taller de imprenta con instrumental contemporáneo. Ni startup juguetona ni institución solemne.

**Atributos:** riguroso · sereno · artesanal · preciso · cálido.

### Principios

1. **La interfaz es un mosaico.** Cada pantalla se compone como una Bento Grid de módulos con junta constante.
2. **Una sola voz principal.** En cada vista hay un protagonista; el resto acompaña. Si todo destaca, nada destaca.
3. **Fragmento, luego regla.** Se piensa libre y se compone normado.
4. **Color con significado.** El color pleno comunica estado o acción, nunca adorno.
5. **Ritmo de 8.** Toda medida de espacio es múltiplo de 8 px.
6. **Terminología de oficio.** Se habla como editor, no como software.
7. **Todo lo que sale, sale listo.**

---

## 2. Jerarquía de énfasis

La identidad es expresiva en su gramática (teselas, serif editorial, terracota), pero la expresión se **dosifica**. Cada elemento pertenece a uno de tres niveles.

| Nivel | Rol | Tratamiento | Cantidad por vista |
|---|---|---|---|
| **N1 · Protagonista** | Lo que la persona debe ver primero | Color pleno o tipografía display; mayor tamaño | **Máximo 1** módulo y **1** acción primaria |
| **N2 · Estructural** | Contenido y módulos de trabajo | Superficie neutra (papel o blanco) con borde de 1 px; titulares de peso medio | Todos los módulos de contenido |
| **N3 · Soporte** | Metadatos, ayudas, acciones secundarias | Texto pequeño, mono o tinta atenuada; sin relleno de color | Ilimitado |

### Reglas de dosificación

- **Superficie por defecto = neutra.** Un módulo nuevo nace en N2 (papel/blanco con borde fino). Subirlo a N1 requiere justificación.
- **Un solo relleno de marca por vista.** El relleno pleno de terracota se reserva para la acción primaria de la pantalla.
- **El color de estado vive en una tesela, no en toda la tarjeta.** Una pieza muestra su estado con una tesela de 16 px y una etiqueta mono. Solo la pieza en foco (la que se está revisando o la destacada de la vista) puede rellenarse por completo con su color de estado.
- **Una sola palabra en cursiva terracota por vista**, en el titular de la página. No se repite en títulos de módulos.
- **Un solo titular display por vista.** Los demás titulares usan escalas menores y peso 600.
- **Los contadores son N2.** Fondo neutro, numeral mediano, tesela de estado de 16 px. No compiten con el titular.
- **Las alertas informativas son N2.** Un aviso de auditoría usa superficie neutra con tesela ámbar y texto tinta; no una franja completa de color. Las alertas bloqueantes (errores) sí pueden subir a N1.
- **Los botones secundarios no llevan relleno de color.** Contorno de 1 px o fondo neutro.
- **Si dos módulos compiten por la mirada, uno baja de nivel.**

### Prueba rápida

Entrecerrar los ojos ante la pantalla: debe distinguirse **un** foco claro, luego la estructura en bloques, y por último los detalles. Si se distinguen tres focos, hay que bajar de nivel dos de ellos.

---

## 3. Color

### Paleta base

| Token | Hex | Rol |
|---|---|---|
| `--mos-ink` | `#111827` | Texto, fondos oscuros, botón sobre tesela, logo |
| `--mos-paper` | `#FAF6EC` | Fondo de página |
| `--mos-surface` | `#FFFFFF` | Superficie de módulos N2 |
| `--mos-line` | `#E6DFCC` | Bordes finos de 1 px y separadores |
| `--mos-terracota` | `#C2562E` | Acento de marca, acción primaria, foco |
| `--mos-ambar` | `#F0B93B` | Estado **Borrador** (`draft`), avisos |
| `--mos-verde` | `#2F855A` | Estado **Listo** (`ready`) |
| `--mos-piedra` | `#D9D2BF` | Estado **Idea**, teselas neutras |

### Color por estado

| Estado | Tesela | Texto si la tarjeta va rellena |
|---|---|---|
| Idea | `--mos-piedra` | `--mos-ink` |
| Borrador (`draft`) | `--mos-ambar` | `--mos-ink` |
| Listo (`ready`) | `--mos-verde` | `#FFFFFF` |
| Acción primaria | `--mos-terracota` | `#FFFFFF` |

### Reglas

- Un solo acento de marca: **terracota**. No introducir azules ni morados.
- El ámbar **siempre** lleva texto tinta. Blanco sobre ámbar no cumple contraste.
- Terracota con texto blanco queda cerca del mínimo AA (≈4.5:1): usarlo en texto de 14 px o más en peso 600, o en titulares grandes. Verificar con una herramienta de contraste antes de usarlo con texto pequeño o fino.
- Texto secundario: tinta al 70 % de opacidad como mínimo.
- Nunca comunicar un estado solo con color: acompañarlo de etiqueta (`draft`, `ready`) o icono.
- El relleno pleno de color aparece solo como lo permite la sección 2.

---

## 4. Tipografía

| Rol | Familia | Pesos | Uso |
|---|---|---|---|
| **Display / editorial** | Fraunces | 500 cursiva, 600, 900 | Titular de página, wordmark, citas, portadas |
| **Interfaz** | Inter | 400, 500, 600 | Controles, etiquetas, cuerpo de UI |
| **Metadatos** | JetBrains Mono | 400, 500 | Estados, numeración (`01`), contadores, rótulos técnicos |

Respaldos: Fraunces → `Georgia, serif`; Inter → `system-ui, sans-serif`; JetBrains Mono → `ui-monospace, monospace`.

### Escala

El **interlineado siempre es múltiplo de 8 px**, de modo que el texto respete el ritmo vertical.

| Nivel | Tamaño | Interlineado | Peso / familia | Uso |
|---|---|---|---|---|
| Display (N1) | 64 px | 64 px | Fraunces 900, tracking −0.02em | **Un** titular por vista |
| Título de sección | 32 px | 40 px | Fraunces 600 | Cabecera de bloque grande |
| Título de módulo | 24 px | 32 px | Fraunces 600 | Título de pieza en tarjeta |
| Cita | 16 px | 24 px | Fraunces 500 cursiva | Tesis, extractos |
| Cuerpo de UI | 14 px | 24 px | Inter 400 | Texto de interfaz |
| Etiqueta / botón | 14 px | 24 px | Inter 600 | Controles |
| Metadato | 12 px | 16 px | JetBrains Mono 400–500 | Mayúsculas con tracking .06em |

Contadores: numeral de 32 px con interlineado de 40 px (Fraunces 600), nunca del tamaño del titular.

### Reglas

- La palabra en cursiva terracota es la firma de la marca: **una por vista**, en el titular display.
- La mono comunica que hay estructura bajo el texto. No usarla en párrafos.
- Máximo dos pesos de Fraunces por pantalla.
- Los titulares de módulo no usan peso 900: ese peso se reserva al display y al wordmark.

---

## 5. Logotipo

### Monograma

Una **M construida con teselas** sobre una retícula de 5×5, con junta visible entre módulos. Son 13 teselas: dos columnas laterales completas, las dos diagonales superiores y el centro.

- **La tesela central es siempre terracota.** Es la «tesela clave».
- Las demás teselas: papel sobre fondo tinta, o tinta sobre fondo papel.
- Contenedor: cuadrado con radio de esquina de 20 % del lado.

### Wordmark

*Mossaico* en Fraunces 900. La doble «ss» es el detalle distintivo del nombre; no se separa ni se altera su espaciado.

### Uso

- Tamaño mínimo del monograma: 24 px.
- Zona de respeto: el equivalente a una tesela alrededor.
- No rotar, no estirar, no cambiar el color de la tesela central.

### SVG de referencia (monograma, 30×30, centrado)

```svg
<svg width="30" height="30" viewBox="0 0 30 30" role="img" aria-label="Mossaico">
  <rect width="30" height="30" rx="6" fill="#111827"/>
  <g fill="#FAF6EC">
    <!-- columna izquierda -->
    <rect x="4.8" y="4.8"  width="3.6" height="3.6" rx="0.5"/>
    <rect x="4.8" y="9.0"  width="3.6" height="3.6" rx="0.5"/>
    <rect x="4.8" y="13.2" width="3.6" height="3.6" rx="0.5"/>
    <rect x="4.8" y="17.4" width="3.6" height="3.6" rx="0.5"/>
    <rect x="4.8" y="21.6" width="3.6" height="3.6" rx="0.5"/>
    <!-- columna derecha -->
    <rect x="21.6" y="4.8"  width="3.6" height="3.6" rx="0.5"/>
    <rect x="21.6" y="9.0"  width="3.6" height="3.6" rx="0.5"/>
    <rect x="21.6" y="13.2" width="3.6" height="3.6" rx="0.5"/>
    <rect x="21.6" y="17.4" width="3.6" height="3.6" rx="0.5"/>
    <rect x="21.6" y="21.6" width="3.6" height="3.6" rx="0.5"/>
    <!-- diagonales -->
    <rect x="9.0"  y="9.0"  width="3.6" height="3.6" rx="0.5"/>
    <rect x="17.4" y="9.0"  width="3.6" height="3.6" rx="0.5"/>
  </g>
  <!-- tesela clave -->
  <rect x="13.2" y="13.2" width="3.6" height="3.6" rx="0.5" fill="#C2562E"/>
</svg>
```

Las teselas van de 4.8 a 25.2 sobre un lienzo de 30: margen simétrico de 4.8 a cada lado.

---

## 6. Ritmo de 8 px

**Toda medida de espacio es múltiplo de 8 px.** Esto incluye márgenes, rellenos, juntas, alturas de fila, alturas de control, interlineados y anchos de contenedor.

### Escala de espaciado

| Token | Valor |
|---|---|
| `--space-1` | 8 px |
| `--space-2` | 16 px |
| `--space-3` | 24 px |
| `--space-4` | 32 px |
| `--space-5` | 40 px |
| `--space-6` | 48 px |
| `--space-8` | 64 px |
| `--space-10` | 80 px |
| `--space-12` | 96 px |

No existen valores de 4, 12 o 20 px. Si un ajuste parece pedirlos, se redistribuye el espacio o se sube/baja al múltiplo de 8 más cercano.

### Medidas fijas

| Elemento | Valor |
|---|---|
| Contenedor principal | 1152 px máximo |
| Relleno lateral de página | 32 px |
| Junta entre módulos (bento) | 16 px |
| Junta fina (retículas decorativas) | 8 px |
| Relleno interno de módulo | 24 px (32 px en módulos grandes) |
| Radio de módulo | 16 px |
| Radio de teselas pequeñas | 8 px |
| Altura de control (botón, campo) | 48 px |
| Altura de barra superior | 72 px |
| Fila de grilla bento | 160 px |
| Fila de grilla de portada | 120 px |

### Excepciones (no son espaciado)

Grosor de bordes (1 px y 2 px), trazos de iconos y el tamaño tipográfico del texto no están sujetos al múltiplo de 8. Sí lo están el interlineado y todo el espacio alrededor del texto.

---

## 7. Estructura de página: Bento Grid

**Toda pantalla se organiza como una Bento Grid.** La página no es una columna de bloques apilados: es un mosaico de módulos de distintos tamaños que encajan sin huecos.

### Grilla base

| Propiedad | Valor |
|---|---|
| Columnas | **12** |
| Junta | 16 px |
| Fila | 160 px (las filas se agrupan en múltiplos) |
| Contenedor | 1152 px máximo, centrado |
| Alineación | Todos los módulos se alinean a la grilla; ningún módulo flota |

### Módulos

Cada módulo ocupa un rectángulo de la grilla (`columnas × filas`). Tamaños de referencia:

| Módulo | Tamaño | Uso típico |
|---|---|---|
| Pequeño | 3 × 1 | Contador, estado, acción rápida |
| Medio | 4 × 2 | Formulario, resumen, nota |
| Ancho | 8 × 1 | Cabecera, barra de progreso |
| Grande | 6 × 2 | Pieza en foco |
| Mayor | 8 × 2 | Titular de la vista |
| Completo | 12 × 1 | Franja de navegación secundaria |

### Reglas

- **La grilla se llena sin huecos.** Si sobra espacio, se redimensiona un módulo o se usa una tesela vacía (borde discontinuo) como parte del diseño.
- **Todos los módulos comparten radio (16 px), junta (16 px) y relleno interno (24 px).** La variedad está en el tamaño, no en el estilo.
- **Máximo un módulo N1** (ver sección 2). El resto son superficies neutras.
- **Los módulos dentro de una misma fila comparten altura.**
- **La lectura sigue el orden del mosaico:** de izquierda a derecha y de arriba abajo; el módulo protagonista va arriba a la izquierda o ocupa el área más grande.
- **Responsive:** por debajo de 768 px, cada módulo ocupa 12 columnas y las filas pasan a altura automática con juntas de 16 px. El orden de lectura se mantiene.

### Composición de referencia: Pauta y Edición

```
┌───────────────────────────────┬───────────────┐
│ Titular display + descriptor  │ Contadores    │   fila 1–2
│ (8×2) · N2, titular es N1     │ (4×2) · N2    │
├───────────────┬───────────────┴───────────────┤
│ Pieza 01      │ Pieza 02      │ Nueva pieza   │   fila 3–4
│ (4×2) N2      │ (4×2) N2      │ (4×2) N2      │
├───────────────┴───────────────┴───────────────┤
│ Progreso de la edición (12×1) · N3            │   fila 5
└───────────────────────────────────────────────┘
```

- El titular de la página es el único N1.
- Cada pieza es una tarjeta neutra con una tesela de estado de 16 px y etiqueta mono.
- «Crear pieza» es la acción primaria (terracota) y única de la vista.

### Composición de referencia: Auditoría y Exportación

```
┌───────────────────────────────┬───────────────┐
│ Resumen de auditoría          │ Exportar      │   fila 1–2
│ (8×2) · N2                    │ (4×2) · N2    │
├───────────────────────────────┴───────────────┤
│ Portada de la edición (12×3) · N1             │   fila 3–5
│ retícula generativa + tarjeta de título       │
└───────────────────────────────────────────────┘
```

- La portada es el único N1 de la vista.
- «Descargar HTML5» es la acción primaria (terracota); Imprimir y JSON son secundarias sin relleno.
- Los avisos se muestran como filas neutras con tesela ámbar dentro del módulo de resumen.

---

## 8. Gramática gráfica: la tesela

Un solo motivo recurrente: **el módulo con junta**.

| Propiedad | Valor |
|---|---|
| Radio | 16 px en módulos, 8 px en teselas pequeñas |
| Junta | 16 px entre módulos; 8 px en retículas finas |
| Forma | Rectángulo alineado a la grilla |
| Relleno | Color plano, sin degradados ni sombras |
| Vacía | Borde discontinuo de 2 px en tinta |

### Dónde aparece

- **Estructura de página:** la Bento Grid completa (sección 7).
- **Indicador de estado:** una tesela de 16 px junto a la etiqueta mono.
- **Progreso de edición:** una fila de teselas de 16 px que se rellenan al pasar las piezas a `ready`.
- **Estados vacíos:** retícula casi vacía con una tesela de acento.
- **Portada de edición:** retícula generativa donde cada tesela es un bloque y su color es su estado.
- **Pie de exportación:** monograma + «Compuesto con Mossaico».

### Qué evitar

- Sombras, degradados y efectos de vidrio.
- Más de un acento de marca.
- Teselas decorativas que no representen una pieza, un bloque o un estado.
- Módulos con radios, juntas o rellenos distintos a los de la regla.

---

## 9. Componentes

### Barra de navegación
Altura de 72 px, fondo del tema, borde inferior de 1 px. Monograma de 32 px + wordmark + rótulo mono. Navegación en píldoras: la activa con relleno tinta; las inactivas sin relleno. **Los botones de la barra no tienen efecto magnético** (ver sección 10).

### Botones

| Tipo | Aspecto | Uso | Cantidad por vista |
|---|---|---|---|
| Primario | Relleno terracota, texto blanco | La acción principal de la vista | **1** |
| Sobre tesela rellena | Relleno tinta o papel | Acciones dentro de un módulo N1 | Según módulo |
| Secundario | Contorno de 1 px, sin relleno | Acciones alternativas | Ilimitado |
| Terciario | Texto con subrayado | Navegación ligera («Corregir», «Ir a exportación») | Ilimitado |

Forma de píldora (radio máximo). Altura de 48 px, relleno horizontal de 24 px, Inter 600 de 14 px.

### Pieza (módulo N2)
Superficie blanca, borde de 1 px, radio 16 px, relleno de 24 px. Estructura interna: tesela de estado de 16 px + etiqueta mono (`PIEZA 01 · draft`) → título Fraunces 600 de 24 px → cita en cursiva de 16 px → pie con metadatos mono y botón secundario «Abrir taller». La pieza en foco puede rellenarse con su color de estado (máximo una por vista).

### Formulario
Módulo N2. Campos de 48 px de alto, borde de 1 px, radio de 8 px, etiqueta accesible (visible o `sr-only`). La acción «Crear pieza» es el botón primario.

### Contador de estado
Módulo pequeño N2: tesela de estado de 16 px, rótulo mono y numeral de 32 px.

### Aviso de auditoría
Fila neutra dentro del módulo de resumen: tesela ámbar de 16 px, texto tinta, mensaje en tono de corrector de estilo y acción terciaria «Corregir».

### Portada de edición
Módulo N1 de 12 × 3. Retícula de teselas coloreadas por estado de bloque y tarjeta central en papel con rótulo mono, título Fraunces y pie con metadatos y marca.

---

## 10. Botones magnéticos

**Todo botón de píldora dentro del cuerpo de la página (`main`) tiene un efecto magnético:** al acercar el cursor, el botón se desplaza ligeramente hacia él.

### Alcance

| Aplica | No aplica |
|---|---|
| Botones de píldora en módulos y formularios (primarios, secundarios, sobre tesela) | Botones de la barra de navegación (`header`) |
| | Botones no píldora (iconos, campos, controles de formulario) |
| | Botones deshabilitados |
| | Enlaces terciarios de solo texto |

### Parámetros

| Parámetro | Valor |
|---|---|
| Radio de atracción | 48 px alrededor del borde del botón |
| Fuerza | 0.3 (fracción de la distancia al centro del botón) |
| Desplazamiento máximo del botón | **8 px** en cada eje |
| Desplazamiento del texto interno | 50 % extra (máx. 8 px), para dar profundidad |
| Entrada | Sigue al cursor sin retraso (`requestAnimationFrame`) |
| Salida | Regreso con `cubic-bezier(.22, 1, .36, 1)` en 320 ms |
| Propiedad animada | Solo `transform` (nunca `top`, `left` ni márgenes) |
| Escala | Sin cambio de tamaño |

### Reglas

- El efecto **no altera el layout**: se usa únicamente `transform: translate3d`.
- **Se desactiva** en dispositivos sin hover (`(hover: none)`), con `prefers-reduced-motion: reduce` y en botones `disabled`.
- **El foco por teclado no se desplaza.** El anillo de foco permanece estático.
- La zona de clic no se mueve más de 8 px, por lo que no se pierde precisión.
- El efecto es el mismo para todos los botones; la variedad la da el jerarquía (sección 2), no el movimiento.

### Implementación

HTML: los botones de píldora del cuerpo llevan la clase `btn-pill`.

```html
<main>
  <button class="btn-pill btn-primary"><span class="btn-label">Crear pieza</span></button>
  <a class="btn-pill btn-secondary" href="#"><span class="btn-label">Abrir taller →</span></a>
</main>
```

CSS:

```css
.btn-pill {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-height: var(--control-h);          /* 48px */
  padding: 0 var(--space-3);             /* 24px */
  border-radius: 9999px;
  font: 600 14px/24px var(--font-ui);
  will-change: transform;
  transition: transform 320ms cubic-bezier(.22, 1, .36, 1);
}
.btn-pill .btn-label {
  display: inline-block;
  transition: transform 320ms cubic-bezier(.22, 1, .36, 1);
}
.btn-pill.is-magnet {
  transition: none;                      /* sigue al cursor sin retraso */
}
.btn-pill.is-magnet .btn-label {
  transition: none;
}
.btn-pill:focus-visible {
  outline: 2px solid var(--mos-terracota);
  outline-offset: 2px;
}
```

JavaScript (vanilla):

```js
(function magneticButtons() {
  const canHover = window.matchMedia('(hover: hover)').matches;
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!canHover || reduced) return;

  const RADIUS = 48;   // radio de atracción
  const STRENGTH = 0.3;
  const MAX = 8;       // desplazamiento máximo, múltiplo de 8
  const clamp = (v) => Math.max(-MAX, Math.min(MAX, v));

  document.querySelectorAll('main .btn-pill').forEach((btn) => {
    if (btn.disabled || btn.getAttribute('aria-disabled') === 'true') return;
    const label = btn.querySelector('.btn-label');
    let raf = null;

    function onMove(e) {
      const r = btn.getBoundingClientRect();
      const cx = r.left + r.width / 2;
      const cy = r.top + r.height / 2;
      const nearX = e.clientX > r.left - RADIUS && e.clientX < r.right + RADIUS;
      const nearY = e.clientY > r.top - RADIUS && e.clientY < r.bottom + RADIUS;
      if (!nearX || !nearY) return reset();

      const dx = clamp((e.clientX - cx) * STRENGTH);
      const dy = clamp((e.clientY - cy) * STRENGTH);
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        btn.classList.add('is-magnet');
        btn.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
        if (label) label.style.transform =
          `translate3d(${clamp(dx * 0.5)}px, ${clamp(dy * 0.5)}px, 0)`;
      });
    }

    function reset() {
      cancelAnimationFrame(raf);
      btn.classList.remove('is-magnet');
      btn.style.transform = '';
      if (label) label.style.transform = '';
    }

    window.addEventListener('mousemove', onMove, { passive: true });
    btn.addEventListener('mouseleave', reset);
  });
})();
```

> Nota: el listener global sobre `mousemove` es el enfoque más simple para detectar la zona de atracción alrededor del botón. En una aplicación con muchos botones, conviene delegar en un único listener y recorrer solo los botones visibles.

---

## 11. Voz y terminología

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

## 12. Accesibilidad

- Contraste mínimo AA (4.5:1 texto normal, 3:1 texto grande). Revisar cada par color/texto antes de añadirlo.
- Estados siempre con etiqueta textual, no solo color.
- Las retículas decorativas llevan `aria-hidden="true"`; el significado vive en el texto.
- Objetivos táctiles de al menos 48 px.
- Foco visible: contorno de 2 px terracota con separación de 2 px.
- El efecto magnético se desactiva con `prefers-reduced-motion` y en dispositivos sin hover.
- El orden del DOM sigue el orden de lectura del mosaico, no el orden visual de la grilla si difieren.

---

## 13. Design tokens (CSS)

```css
:root {
  /* Color */
  --mos-ink: #111827;
  --mos-paper: #FAF6EC;
  --mos-surface: #FFFFFF;
  --mos-line: #E6DFCC;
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

  /* Espaciado: múltiplos de 8 */
  --space-1: 8px;   --space-2: 16px;  --space-3: 24px;
  --space-4: 32px;  --space-5: 40px;  --space-6: 48px;
  --space-8: 64px;  --space-10: 80px; --space-12: 96px;

  /* Bento Grid */
  --bento-cols: 12;
  --bento-gap: 16px;
  --bento-row: 160px;
  --bento-row-cover: 120px;
  --container: 1152px;
  --page-pad: 32px;
  --module-pad: 24px;
  --module-pad-lg: 32px;

  /* Formas */
  --radius-module: 16px;
  --radius-tile: 8px;
  --radius-pill: 9999px;
  --border-hair: 1px;
  --border-strong: 2px;

  /* Controles */
  --control-h: 48px;
  --bar-h: 72px;

  /* Botón magnético */
  --magnet-radius: 48px;
  --magnet-max: 8px;
  --magnet-ease: cubic-bezier(.22, 1, .36, 1);
  --magnet-return: 320ms;
}

/* Contenedor bento */
.bento {
  display: grid;
  grid-template-columns: repeat(var(--bento-cols), 1fr);
  grid-auto-rows: var(--bento-row);
  gap: var(--bento-gap);
  max-width: var(--container);
  margin: 0 auto;
  padding: var(--space-4) var(--page-pad) var(--space-8);
}
.module {
  background: var(--mos-surface);
  border: var(--border-hair) solid var(--mos-line);
  border-radius: var(--radius-module);
  padding: var(--module-pad);
}
@media (max-width: 768px) {
  .bento { grid-template-columns: 1fr; grid-auto-rows: auto; }
  .bento > .module { grid-column: auto !important; grid-row: auto !important; }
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
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;0,9..144,900;1,9..144,500&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;500&display=swap">
```

Para la exportación HTML5 autocontenida, incrustar las fuentes como `data:` URI o usar los respaldos del sistema, ya que el archivo no debe depender de red. En esa exportación el efecto magnético no aplica.

---

## 14. Multiproyecto y multisistema (a futuro)

Este documento define **Normativo**, el único sistema visual del MVP. La arquitectura asume que:

- Cada **sistema de diseño** futuro (candidatos: *Tesauro*, *Pliego*, *Folio*) es una *colocación distinta de las mismas teselas*: cambia la paleta, la tipografía y la regla de composición, no el modelo de datos.
- Los tokens de la sección 13 son la capa de intercambio: un sistema nuevo redefine variables, no componentes.
- La Bento Grid, la jerarquía de énfasis y el ritmo de 8 son invariantes del producto, no del sistema visual.
- La terminología (sección 11) es común a todos los sistemas.

---

## 15. Pendientes por decidir

- Asset final del monograma (variantes positivo, negativo y monocromo).
- Animación de las teselas al cambiar de estado.
- Lógica de la portada generativa a partir de los bloques reales de la edición.
- Revisión de contraste con herramienta sobre todos los pares de color/texto.
- Diseño del taller (editor de bloques) bajo las mismas reglas bento y de jerarquía.
- Comportamiento del reordenamiento de piezas dentro de la grilla (arrastrar y soltar).