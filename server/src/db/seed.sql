-- Datos semilla para Mossaico MVP:
-- 1 tema normativo por defecto, 1 publicación base, 1 edición inicial y 1 artículo completo de ejemplo

INSERT INTO themes (id, name, tokens_json, is_default) VALUES (
    'theme-editorial-normativo',
    'Mossaico Editorial Normativo',
    '{
      "surfaces": {
        "background": "#FFFFFF",
        "surface_subtle": "#F8FAFC",
        "surface_callout": "#F1F5F9",
        "border": "#E2E8F0"
      },
      "ink": {
        "primary": "#0F172A",
        "secondary": "#334155",
        "muted": "#64748B",
        "inverse": "#FFFFFF"
      },
      "accent": {
        "brand": "#1E293B",
        "highlight": "#475569"
      },
      "typography": {
        "font_family_serif": "Newsreader, Georgia, Cambria, ''Times New Roman'', Times, serif",
        "font_family_sans": "Inter, system-ui, -apple-system, BlinkMacSystemFont, ''Segoe UI'', Roboto, sans-serif",
        "font_family_mono": "''JetBrains Mono'', ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
        "scale_ratio": 1.25,
        "base_font_size": "16px",
        "line_height_reading": 1.65,
        "line_height_heading": 1.15
      },
      "spacing": {
        "unit": "4px",
        "content_max_width": "720px",
        "block_gap": "20px",
        "page_margin": "48px"
      }
    }',
    1
);

INSERT INTO publications (id, title, slug, active_theme_id) VALUES (
    'pub-cuadernos-mossaico',
    'Cuadernos Mossaico',
    'cuadernos-mossaico',
    'theme-editorial-normativo'
);

INSERT INTO issues (id, publication_id, title, issue_number, status) VALUES (
    'issue-001',
    'pub-cuadernos-mossaico',
    'Arquitecturas de la Lectura Digital',
    1,
    'in_progress'
);

INSERT INTO articles (id, issue_id, title, thesis, status, sort_order) VALUES (
    'art-001',
    'issue-001',
    'El fin del texto fragmentado: hacia una edición semántica unificada',
    'Separar la semántica del contenido de sus reglas tipográficas permite recuperar el rigor editorial sin sacrificar velocidad operativa ni portabilidad a largo plazo.',
    'ready',
    0
);

INSERT INTO blocks (id, article_id, block_type, content, sort_order) VALUES
(
    'blk-001',
    'art-001',
    'subheading',
    'De la dispersión de herramientas a la continuidad argumental',
    0
),
(
    'blk-002',
    'art-001',
    'paragraph',
    'Durante las últimas dos décadas, la redacción digital ha sufrido una fractura silenciosa: las ideas nacen en libretas dispersas, maduran en procesadores de texto saturados de formatos manuales y terminan reconstruyéndose desde cero en sistemas de maquetación. Este tránsito constante erosiona la **coherencia argumental** de cada pieza.',
    1
),
(
    'blk-003',
    'art-001',
    'quote',
    'La disciplina tipográfica no limita la voz del autor; la libera de decisiones ornamentales repetitivas para que toda la atención recaiga en la estructura del pensamiento.',
    2
),
(
    'blk-004',
    'art-001',
    'callout',
    '**Principio de neutralidad persistente:** Ningún bloque almacena estilos en línea ni clases visuales acopladas. La base de datos resguarda significado puro; el motor editorial aplica proporción, ritmo y contraste en tiempo de lectura e impresión.',
    3
),
(
    'blk-005',
    'art-001',
    'image',
    '{"src":"data:image/svg+xml;utf8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 800 360%27%3E%3Crect width=%27800%27 height=%27360%27 fill=%27%23F8FAFC%27/%3E%3Crect x=%2740%27 y=%2740%27 width=%27720%27 height=%27280%27 rx=%278%27 fill=%27%23FFFFFF%27 stroke=%27%23CBD5E1%27 stroke-width=%272%27/%3E%3Crect x=%2780%27 y=%27120%27 width=%27170%27 height=%27120%27 rx=%276%27 fill=%27%23F1F5F9%27 stroke=%27%2364748B%27/%3E%3Ctext x=%27165%27 y=%27175%27 font-family=%27Georgia,serif%27 font-size=%2716%27 fill=%27%230F172A%27 text-anchor=%27middle%27%3E1. S%C3%ADntesis%3C/text%3E%3Ctext x=%27165%27 y=%27200%27 font-family=%27sans-serif%27 font-size=%2712%27 fill=%27%23475569%27 text-anchor=%27middle%27%3ETesis + Notas%3C/text%3E%3Crect x=%27315%27 y=%27120%27 width=%27170%27 height=%27120%27 rx=%276%27 fill=%27%23F1F5F9%27 stroke=%27%2364748B%27/%3E%3Ctext x=%27400%27 y=%27175%27 font-family=%27Georgia,serif%27 font-size=%2716%27 fill=%27%230F172A%27 text-anchor=%27middle%27%3E2. Bloques%3C/text%3E%3Ctext x=%27400%27 y=%27200%27 font-family=%27sans-serif%27 font-size=%2712%27 fill=%27%23475569%27 text-anchor=%27middle%27%3ESem%C3%A1ntica limpia%3C/text%3E%3Crect x=%27550%27 y=%27120%27 width=%27170%27 height=%27120%27 rx=%276%27 fill=%27%231E293B%27/%3E%3Ctext x=%27635%27 y=%27175%27 font-family=%27Georgia,serif%27 font-size=%2716%27 fill=%27%23FFFFFF%27 text-anchor=%27middle%27%3E3. Edici%C3%B3n%3C/text%3E%3Ctext x=%27635%27 y=%27200%27 font-family=%27sans-serif%27 font-size=%2712%27 fill=%27%23CBD5E1%27 text-anchor=%27middle%27%3EHTML / PDF / JSON%3C/text%3E%3Cline x1=%27255%27 y1=%27180%27 x2=%27310%27 y2=%27180%27 stroke=%27%23334155%27 stroke-width=%272%27/%3E%3Cline x1=%27490%27 y1=%27180%27 x2=%27545%27 y2=%27180%27 stroke=%27%23334155%27 stroke-width=%272%27/%3E%3C/svg%3E","alt":"Diagrama del flujo modular de edición de Mossaico: Síntesis, Bloques Semánticos y Edición","caption":"Figura 1: Cadena editorial continua entre síntesis vinculada, composición semántica y publicación.","credit":"Gabinete Gráfico Mossaico"}',
    4
),
(
    'blk-006',
    'art-001',
    'paragraph',
    'Al integrar las *notas de investigación* en la misma mesa de trabajo que el borrador modular, cada párrafo responde directamente a la tesis central del número. El resultado es un documento vivo que puede exportarse como HTML autónomo o imprimirse a PDF con acabado de revista sin ajustes manuales.',
    5
);

INSERT INTO source_notes (id, article_id, body) VALUES
(
    'note-001',
    'art-001',
    'Referencia histórica: Robert Bringhurst en "The Elements of Typographic Style" subraya que la tipografía existe para honrar el contenido, nunca para competir con él.'
),
(
    'note-002',
    'art-001',
    'Dato operativo interno: En flujos editoriales fragmentados, hasta el 35% del tiempo de cierre de edición se pierde limpiando estilos heredados al copiar de documentos externos.'
);
