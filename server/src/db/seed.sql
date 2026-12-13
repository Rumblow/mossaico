-- Datos semilla para Mossaico MVP:
-- 1 tema normativo por defecto, 1 publicación base, 1 edición inicial y 1 artículo completo de ejemplo

INSERT INTO themes (id, name, tokens_json, is_default) VALUES (
    'theme-editorial-normativo',
    'Normativo',
    '{
      "surfaces": {
        "background": "#FAF6EC",
        "surface_subtle": "#EFE9D8",
        "surface_callout": "#E6DFCC",
        "border": "#111827"
      },
      "ink": {
        "primary": "#111827",
        "secondary": "#262F3F",
        "muted": "#424B5A",
        "inverse": "#FAF6EC"
      },
      "accent": {
        "brand": "#C2562E",
        "highlight": "#111827"
      },
      "typography": {
        "font_family_serif": "\"Fraunces\", Georgia, serif",
        "font_family_sans": "\"Inter\", system-ui, sans-serif",
        "font_family_mono": "\"JetBrains Mono\", ui-monospace, monospace",
        "scale_ratio": 1.25,
        "base_font_size": "16px",
        "line_height_reading": 1.62,
        "line_height_heading": 1.02
      },
      "spacing": {
        "unit": "8px",
        "content_max_width": "720px",
        "block_gap": "24px",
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
    '{"src":"data:image/svg+xml;utf8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 800 340%27%3E%3Crect width=%27800%27 height=%27340%27 fill=%27%23FAF6EC%27/%3E%3Crect x=%2728%27 y=%2728%27 width=%27744%27 height=%27284%27 rx=%2712%27 fill=%27%23FAF6EC%27 stroke=%27%23111827%27 stroke-width=%272%27/%3E%3Crect x=%2764%27 y=%27100%27 width=%27200%27 height=%27140%27 rx=%2712%27 fill=%27%23D9D2BF%27/%3E%3Ctext x=%27164%27 y=%27162%27 font-family=%27Georgia,serif%27 font-weight=%27900%27 font-size=%2720%27 fill=%27%23111827%27 text-anchor=%27middle%27%3E01 %C2%B7 S%C3%ADntesis%3C/text%3E%3Ctext x=%27164%27 y=%27192%27 font-family=%27monospace%27 font-size=%2712%27 fill=%27%23111827%27 text-anchor=%27middle%27%3ETESIS + NOTAS%3C/text%3E%3Crect x=%27300%27 y=%27100%27 width=%27200%27 height=%27140%27 rx=%2712%27 fill=%27%23F0B93B%27/%3E%3Ctext x=%27400%27 y=%27162%27 font-family=%27Georgia,serif%27 font-weight=%27900%27 font-size=%2720%27 fill=%27%23111827%27 text-anchor=%27middle%27%3E02 %C2%B7 Teselas%3C/text%3E%3Ctext x=%27400%27 y=%27192%27 font-family=%27monospace%27 font-size=%2712%27 fill=%27%23111827%27 text-anchor=%27middle%27%3EBLOQUES SEM%C3%81NTICOS%3C/text%3E%3Crect x=%27536%27 y=%27100%27 width=%27200%27 height=%27140%27 rx=%2712%27 fill=%27%232F855A%27/%3E%3Ctext x=%27636%27 y=%27162%27 font-family=%27Georgia,serif%27 font-weight=%27900%27 font-size=%2720%27 fill=%27%23FFFFFF%27 text-anchor=%27middle%27%3E03 %C2%B7 Edici%C3%B3n%3C/text%3E%3Ctext x=%27636%27 y=%27192%27 font-family=%27monospace%27 font-size=%2712%27 fill=%27%23FFFFFF%27 text-anchor=%27middle%27%3EMOSAICO LISTO%3C/text%3E%3Crect x=%27272%27 y=%27158%27 width=%2720%27 height=%2720%27 rx=%273%27 fill=%27%23C2562E%27/%3E%3Crect x=%27508%27 y=%27158%27 width=%2720%27 height=%2720%27 rx=%273%27 fill=%27%23C2562E%27/%3E%3C/svg%3E","alt":"Diagrama de ensamblaje por teselas en Mossaico: Síntesis, Bloques Semánticos y Edición","caption":"Figura 1: Del fragmento a la edición — ensamblaje normativo de teselas semánticas.","credit":"Taller Gráfico Mossaico"}',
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
