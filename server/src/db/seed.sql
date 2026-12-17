-- Datos semilla para Mossaico:
-- 4 presets de tema basados en design tokens, 1 publicación base, 1 edición con portada estructurada y 1 pieza ejemplar

INSERT INTO themes (id, name, tokens_json, is_default) VALUES
(
    'theme-editorial-normativo',
    'Papel y Tinta Clásica (Normativo)',
    '{
      "surfaces": {
        "background": "#FAF6EC",
        "surface_subtle": "#EFE9D8",
        "surface_callout": "#FFFFFF",
        "border": "#E6DFCC"
      },
      "ink": {
        "primary": "#111827",
        "secondary": "#262F3F",
        "muted": "#525B6B",
        "inverse": "#FAF6EC"
      },
      "accent": {
        "brand": "#C2562E",
        "highlight": "#111827"
      },
      "typography": {
        "pairing_id": "expressive_display",
        "reading_scale": "standard",
        "font_family_serif": "\"Fraunces\", Georgia, serif",
        "font_family_sans": "\"Inter\", system-ui, sans-serif",
        "font_family_mono": "\"JetBrains Mono\", ui-monospace, monospace",
        "scale_ratio": 1.25,
        "base_font_size": "16px",
        "line_height_reading": 1.65,
        "line_height_heading": 1.05
      },
      "spacing": {
        "unit": "8px",
        "content_max_width": "760px",
        "block_gap": "24px",
        "page_margin": "48px"
      },
      "graphic_style": {
        "border_radius": "14px",
        "divider_width": "1px",
        "divider_style": "solid",
        "callout_style": "soft_box"
      }
    }',
    1
),
(
    'theme-editorial-contraste',
    'Editorial Oscura de Alto Contraste',
    '{
      "surfaces": {
        "background": "#12161F",
        "surface_subtle": "#1A202C",
        "surface_callout": "#1E2533",
        "border": "#2D3748"
      },
      "ink": {
        "primary": "#F5F2EB",
        "secondary": "#D6D1C4",
        "muted": "#9CA3AF",
        "inverse": "#12161F"
      },
      "accent": {
        "brand": "#E06D44",
        "highlight": "#F0B93B"
      },
      "typography": {
        "pairing_id": "high_contrast_mono",
        "reading_scale": "standard",
        "font_family_serif": "\"Playfair Display\", Didot, Georgia, serif",
        "font_family_sans": "\"Inter\", system-ui, sans-serif",
        "font_family_mono": "\"JetBrains Mono\", ui-monospace, monospace",
        "scale_ratio": 1.28,
        "base_font_size": "16px",
        "line_height_reading": 1.68,
        "line_height_heading": 1.04
      },
      "spacing": {
        "unit": "8px",
        "content_max_width": "760px",
        "block_gap": "24px",
        "page_margin": "48px"
      },
      "graphic_style": {
        "border_radius": "4px",
        "divider_width": "1px",
        "divider_style": "solid",
        "callout_style": "left_accent"
      }
    }',
    0
),
(
    'theme-editorial-sepia',
    'Sepia y Archivo',
    '{
      "surfaces": {
        "background": "#F3E9D2",
        "surface_subtle": "#E8DCC0",
        "surface_callout": "#EFE3C6",
        "border": "#C8B896"
      },
      "ink": {
        "primary": "#2B2118",
        "secondary": "#4A3B2C",
        "muted": "#6E5A47",
        "inverse": "#F3E9D2"
      },
      "accent": {
        "brand": "#8C3B2B",
        "highlight": "#2B2118"
      },
      "typography": {
        "pairing_id": "classic_serif",
        "reading_scale": "spacious",
        "font_family_serif": "\"Newsreader\", Georgia, serif",
        "font_family_sans": "\"Newsreader\", Georgia, serif",
        "font_family_mono": "\"JetBrains Mono\", ui-monospace, monospace",
        "scale_ratio": 1.22,
        "base_font_size": "18px",
        "line_height_reading": 1.75,
        "line_height_heading": 1.1
      },
      "spacing": {
        "unit": "8px",
        "content_max_width": "740px",
        "block_gap": "28px",
        "page_margin": "52px"
      },
      "graphic_style": {
        "border_radius": "2px",
        "divider_width": "2px",
        "divider_style": "double",
        "callout_style": "framed"
      }
    }',
    0
),
(
    'theme-editorial-minimal',
    'Minimalista Contemporánea',
    '{
      "surfaces": {
        "background": "#FFFFFF",
        "surface_subtle": "#F6F6F6",
        "surface_callout": "#FAFAFA",
        "border": "#E5E5E5"
      },
      "ink": {
        "primary": "#0A0A0A",
        "secondary": "#262626",
        "muted": "#666666",
        "inverse": "#FFFFFF"
      },
      "accent": {
        "brand": "#1F6F54",
        "highlight": "#0A0A0A"
      },
      "typography": {
        "pairing_id": "classic_serif",
        "reading_scale": "standard",
        "font_family_serif": "\"Newsreader\", Georgia, serif",
        "font_family_sans": "\"Inter\", system-ui, sans-serif",
        "font_family_mono": "\"JetBrains Mono\", ui-monospace, monospace",
        "scale_ratio": 1.25,
        "base_font_size": "16px",
        "line_height_reading": 1.65,
        "line_height_heading": 1.06
      },
      "spacing": {
        "unit": "8px",
        "content_max_width": "760px",
        "block_gap": "24px",
        "page_margin": "48px"
      },
      "graphic_style": {
        "border_radius": "0px",
        "divider_width": "1px",
        "divider_style": "solid",
        "callout_style": "left_accent"
      }
    }',
    0
);

INSERT INTO publications (id, title, slug, active_theme_id) VALUES (
    'pub-cuadernos-mossaico',
    'Cuadernos Mossaico',
    'cuadernos-mossaico',
    'theme-editorial-normativo'
);

INSERT INTO issues (id, publication_id, title, issue_number, status, cover_json) VALUES (
    'issue-001',
    'pub-cuadernos-mossaico',
    'Arquitecturas de la Lectura Digital',
    1,
    'in_progress',
    '{
      "layout": "classic_vertical",
      "title": "Arquitecturas de la Lectura Digital",
      "subtitle": "Ensayos sobre edición semántica, archivo duradero y sistemas tipográficos",
      "issue_label": "Año I · N.º 01",
      "cover_image": {
        "src": "data:image/svg+xml;utf8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 900 540%27%3E%3Crect width=%27900%27 height=%27540%27 fill=%27%23111827%27/%3E%3Crect x=%2760%27 y=%2760%27 width=%27240%27 height=%27190%27 rx=%2714%27 fill=%27%23FAF6EC%27/%3E%3Crect x=%27330%27 y=%2760%27 width=%27240%27 height=%27190%27 rx=%2714%27 fill=%27%23C2562E%27/%3E%3Crect x=%27600%27 y=%2760%27 width=%27240%27 height=%27190%27 rx=%2714%27 fill=%27%232F855A%27/%3E%3Crect x=%2760%27 y=%27280%27 width=%27510%27 height=%27200%27 rx=%2714%27 fill=%27%23D9D2BF%27/%3E%3Crect x=%27600%27 y=%27280%27 width=%27240%27 height=%27200%27 rx=%2714%27 fill=%27%23F0B93B%27/%3E%3C/svg%3E",
        "alt": "Composición geométrica de teselas editoriales para la portada del número 1",
        "credit": "Gabinete Gráfico Mossaico"
      },
      "featured_article_ids": ["art-001"]
    }'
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
    'blk-000',
    'art-001',
    'epigraph',
    '{"text":"La tipografía existe para honrar el contenido, jamás para suplantarlo.","attribution":"Robert Bringhurst"}',
    0
),
(
    'blk-001',
    'art-001',
    'subheading',
    'De la dispersión de herramientas a la continuidad argumental',
    1
),
(
    'blk-002',
    'art-001',
    'dropcap_paragraph',
    'Durante las últimas dos décadas, la redacción digital ha sufrido una fractura silenciosa: las ideas nacen en libretas dispersas, maduran en procesadores de texto saturados de formatos manuales y terminan reconstruyéndose desde cero en sistemas de maquetación. Este tránsito constante erosiona la **coherencia argumental** de cada pieza.',
    2
),
(
    'blk-003',
    'art-001',
    'quote',
    'La disciplina tipográfica no limita la voz del autor; la libera de decisiones ornamentales repetitivas para que toda la atención recaiga en la estructura del pensamiento.',
    3
),
(
    'blk-004',
    'art-001',
    'callout',
    '**Principio de neutralidad persistente:** Ningún bloque almacena estilos en línea ni clases visuales acopladas. La base de datos resguarda significado puro; el motor editorial aplica proporción, ritmo y contraste en tiempo de lectura e impresión.',
    4
),
(
    'blk-005',
    'art-001',
    'image',
    '{"src":"data:image/svg+xml;utf8,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 800 340%27%3E%3Crect width=%27800%27 height=%27340%27 fill=%27%23FAF6EC%27/%3E%3Crect x=%2728%27 y=%2728%27 width=%27744%27 height=%27284%27 rx=%2712%27 fill=%27%23FAF6EC%27 stroke=%27%23111827%27 stroke-width=%272%27/%3E%3Crect x=%2764%27 y=%27100%27 width=%27200%27 height=%27140%27 rx=%2712%27 fill=%27%23D9D2BF%27/%3E%3Ctext x=%27164%27 y=%27162%27 font-family=%27Georgia,serif%27 font-weight=%27900%27 font-size=%2720%27 fill=%27%23111827%27 text-anchor=%27middle%27%3E01 %C2%B7 S%C3%ADntesis%3C/text%3E%3Ctext x=%27164%27 y=%27192%27 font-family=%27monospace%27 font-size=%2712%27 fill=%27%23111827%27 text-anchor=%27middle%27%3ETESIS + NOTAS%3C/text%3E%3Crect x=%27300%27 y=%27100%27 width=%27200%27 height=%27140%27 rx=%2712%27 fill=%27%23F0B93B%27/%3E%3Ctext x=%27400%27 y=%27162%27 font-family=%27Georgia,serif%27 font-weight=%27900%27 font-size=%2720%27 fill=%27%23111827%27 text-anchor=%27middle%27%3E02 %C2%B7 Teselas%3C/text%3E%3Ctext x=%27400%27 y=%27192%27 font-family=%27monospace%27 font-size=%2712%27 fill=%27%23111827%27 text-anchor=%27middle%27%3EBLOQUES SEM%C3%81NTICOS%3C/text%3E%3Crect x=%27536%27 y=%27100%27 width=%27200%27 height=%27140%27 rx=%2712%27 fill=%27%232F855A%27/%3E%3Ctext x=%27636%27 y=%27162%27 font-family=%27Georgia,serif%27 font-weight=%27900%27 font-size=%2720%27 fill=%27%23FFFFFF%27 text-anchor=%27middle%27%3E03 %C2%B7 Edici%C3%B3n%3C/text%3E%3Ctext x=%27636%27 y=%27192%27 font-family=%27monospace%27 font-size=%2712%27 fill=%27%23FFFFFF%27 text-anchor=%27middle%27%3EMOSAICO LISTO%3C/text%3E%3Crect x=%27272%27 y=%27158%27 width=%2720%27 height=%2720%27 rx=%273%27 fill=%27%23C2562E%27/%3E%3Crect x=%27508%27 y=%27158%27 width=%2720%27 height=%2720%27 rx=%273%27 fill=%27%23C2562E%27/%3E%3C/svg%3E","alt":"Diagrama de ensamblaje por teselas en Mossaico: Síntesis, Bloques Semánticos y Edición","caption":"Figura 1: Del fragmento a la edición — ensamblaje normativo de teselas semánticas.","credit":"Taller Gráfico Mossaico"}',
    5
),
(
    'blk-006',
    'art-001',
    'divider',
    '{"variant":"ornament"}',
    6
),
(
    'blk-007',
    'art-001',
    'spec_sheet',
    '{"title":"Ficha técnica del sistema","rows":[{"label":"Formato de persistencia","value":"Semántica pura sin estilos inline"},{"label":"Salidas nativas","value":"HTML5 autónomo · PDF A4 · JSON"},{"label":"Arquitectura visual","value":"Tokens desacoplados por tema"}]}',
    7
),
(
    'blk-008',
    'art-001',
    'paragraph',
    'Al integrar las *notas de investigación* en la misma mesa de trabajo que el borrador modular, cada párrafo responde directamente a la tesis central del número. El resultado es un documento vivo que puede exportarse como HTML autónomo o imprimirse a PDF con acabado de revista sin ajustes manuales.',
    8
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
