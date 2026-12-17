import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export type Locale = 'es' | 'en';

const LOCALE_STORAGE_KEY = 'mossaico_locale';

export function getStoredLocale(): Locale {
  if (typeof window === 'undefined') return 'es';
  const saved = window.localStorage.getItem(LOCALE_STORAGE_KEY);
  return saved === 'en' ? 'en' : 'es';
}

export const TRANSLATIONS = {
  es: {
    nav: {
      subtitle: 'Producción editorial digital',
      services: 'Servicios',
      stages: 'Estancias',
      openStudio: 'Abrir taller',
      planning: 'Pauta',
      workshop: 'Taller',
      audit: 'Auditoría',
      saving: 'Guardando',
      saved: 'Guardado',
      saveError: 'Error',
      backHomeTitle: 'Volver a la presentación de Mossaico',
      defaultPublicationTitle: 'Cuadernos Mossaico',
      issueOrdinal: 'Nº',
    },
    home: {
      deskPrefix: 'MESA DE EDICIÓN',
      headline: 'Del fragmento a la edición.',
      headlineHighlight: 'edición.',
      lead: 'Un entorno tranquilo para planificar publicaciones, redactar mediante bloques semánticos limpios y obtener ediciones listas para web o papel sin ruido visual.',
      ctaPrimary: 'Entrar a la mesa editorial',
      ctaSample: 'Ver pliego de muestra',
      mosaicQuote: '«Cada bloque es una tesela; la edición terminada, el mosaico.»',
      servicesAria: 'Servicios de Mossaico',
      services: [
        {
          num: '01',
          title: 'Pauta editorial',
          desc: 'Ordena el sumario del número y sigue el avance de cada pieza de un vistazo.',
          tessera: 'state-tessera-idea',
        },
        {
          num: '02',
          title: 'Síntesis vinculada',
          desc: 'Redacta con la tesis central y tus notas de investigación siempre a la vista.',
          tessera: 'state-tessera-draft',
        },
        {
          num: '03',
          title: 'Diseño normativo',
          desc: 'Compón mediante bloques limpios mientras la galerada se maqueta sola en vivo.',
          tessera: 'state-tessera-key',
        },
        {
          num: '04',
          title: 'Auditoría de cierre',
          desc: 'Detecta tesis ausentes, borradores pendientes o imágenes sin crédito antes de salir.',
          tessera: 'state-tessera-draft',
        },
        {
          num: '05',
          title: 'Salida autónoma',
          desc: 'Descarga la edición terminada en HTML5 offline, PDF editorial o respaldo JSON.',
          tessera: 'state-tessera-ready',
        },
        {
          num: '06',
          title: 'Base multiproyecto',
          desc: 'Arquitectura desacoplada lista para escalar a múltiples cabeceras y sistemas visuales.',
          tessera: 'state-tessera-idea',
        },
      ],
      stage1Tag: 'ESTANCIA 01',
      stage1Title: 'Pauta',
      stage1Desc: 'Sumario, orden y estado de cada pieza.',
      stage2Tag: 'ESTANCIA 02',
      stage2Title: 'Taller',
      stage2Desc: 'Síntesis, bloques modulares y vista viva.',
      stage3Tag: 'ESTANCIA 03',
      stage3Title: 'Auditoría',
      stage3Desc: 'Revisión de cierre y exportación final.',
      footerText: 'Mossaico — Sistema editorial Normativo',
    },
    planning: {
      loading: 'Cargando pauta...',
      retry: 'Reintentar',
      issueNumberPrefix: 'Edición Nº',
      issueStatus: {
        draft: 'Borrador',
        in_progress: 'En curso',
        published: 'Publicada',
      },
      activeSummaryCaption: 'Sumario activo del número.',
      editIssue: 'Editar edición',
      fieldTitle: 'Título',
      fieldNumber: 'Número',
      fieldStatus: 'Estado',
      cancel: 'Cancelar',
      save: 'Guardar',
      saving: 'Guardando...',
      summaryStatusHeading: 'ESTADO DEL SUMARIO',
      countIdeas: 'Ideas',
      countDrafts: 'En borrador',
      countReady: 'Listas',
      tabContents: 'Sumario',
      tabCover: 'Portada',
      tabTheme: 'Tema y Tipografía',
      activeThemePrefix: 'Tema activo:',
      newPieceTitle: 'Nueva pieza',
      newPiecePlaceholder: 'Título preliminar...',
      newThesisPlaceholder: 'Tesis o enfoque (opcional)...',
      creatingPiece: 'Creando...',
      createPiece: 'Crear pieza',
      articleStatus: {
        idea: 'Idea',
        draft: 'Borrador',
        ready: 'Listo',
      },
      featureInCover: 'Destacar en portada',
      unfeatureFromCover: 'Quitar de destacados de portada',
      moveUp: 'Subir',
      moveDown: 'Bajar',
      delete: 'Eliminar',
      confirmDeletePrefix: '¿Eliminar',
      blockSingular: 'bloque',
      blockPlural: 'bloques',
      noteSingular: 'nota',
      notePlural: 'notas',
      featuredBadge: 'Portada',
      openPiece: 'Abrir',
      readyProgressOf: 'de',
      pieceReadySingular: 'pieza lista para exportar',
      pieceReadyPlural: 'piezas listas para exportar',
      goToAudit: 'Ir a auditoría',
    },
    coverStudio: {
      kicker: 'PRIMERA PÁGINA',
      heading: 'Portada de la edición',
      saved: 'Guardada',
      composition: 'COMPOSICIÓN',
      layouts: {
        classic_vertical: {
          title: 'Clásica vertical',
          desc: 'Cabecera editorial, imagen enmarcada y sumario de destacados.',
        },
        bleed_image: {
          title: 'Imagen a sangre',
          desc: 'Fondo visual completo con velo oscuro y tipografía superpuesta.',
        },
        minimal_typographic: {
          title: 'Tipográfica minimalista',
          desc: 'Composición pura centrada en la jerarquía de tipos sin imagen.',
        },
      },
      issueLabelField: 'Rótulo de número / fecha',
      issueLabelPlaceholder: 'Ej. Año I · N.º 01',
      titleField: 'Título principal en portada',
      subtitleField: 'Subtítulo o lema de la edición',
      subtitlePlaceholder: 'Lema editorial del número...',
      coverImageHeading: 'IMAGEN DE PORTADA',
      imageUrlPlaceholder: 'URL o Data URI de imagen...',
      imageAltPlaceholder: 'Descripción (alt)...',
      imageCreditPlaceholder: 'Crédito...',
      featuredHeading: 'DESTACADOS EN PORTADA',
      noArticlesHint: 'Crea piezas en el Sumario para destacarlas aquí.',
      savingCover: 'Guardando portada...',
      saveCover: 'Guardar portada',
      previewHeader: 'VISTA PREVIA DE PORTADA · SALTO DE PÁGINA AUTOMÁTICO EN PDF',
      inThisIssue: 'EN ESTA EDICIÓN',
      featuredOfIssue: 'DESTACADOS DEL NÚMERO',
      featuredOnCover: 'DESTACADOS EN PORTADA',
      coverCreditPrefix: 'Portada:',
    },
    themeStudio: {
      atmosphereKicker: 'ATMÓSFERA Y PALETA',
      themesHeading: 'Temáticas visuales',
      cloneTheme: 'Clonar tema actual',
      cancel: 'Cancelar',
      clonePlaceholderSuffix: 'Edición Especial',
      createAndActivate: 'Crear y activar',
      activeBadge: 'Activo',
      radiusLabel: 'Radio',
      dividerLabel: 'Separador',
      fontsKicker: 'JERARQUÍA DE FUENTES',
      pairingsHeading: 'Pares tipográficos',
      pairings: {
        classic_serif: {
          name: 'Serif clásica + Sans neutra',
          desc: 'Lectura reposada de revista literaria (Newsreader + Inter).',
        },
        high_contrast_mono: {
          name: 'Editorial de alto contraste + Monoespaciada',
          desc: 'Titulares escultóricos con acentos técnicos en mono (Playfair Display + JetBrains Mono).',
        },
        expressive_display: {
          name: 'Display expresiva + Sans limpia',
          desc: 'Carácter contemporáneo cálido propio de Mossaico (Fraunces + Inter).',
        },
      },
      rhythmKicker: 'RITMO DE LECTURA',
      scaleHeading: 'Escala editorial',
      scales: {
        compact: {
          name: 'Compacta',
          desc: 'Mayor densidad por página (15 px · interlineado 1.55).',
        },
        standard: {
          name: 'Estándar',
          desc: 'Equilibrio clásico de lectura continua (16 px · interlineado 1.65).',
        },
        spacious: {
          name: 'Holgada',
          desc: 'Respiración amplia para ensayo largo (18 px · interlineado 1.78).',
        },
      },
      liveSpecimen: 'ESPÉCIMEN EN VIVO',
      specimenEpigraph: 'El diseño editorial es la arquitectura silenciosa de la lectura.',
      specimenEpigraphAttr: 'Espécimen Mossaico',
      specimenKicker: 'ENSAYO · PRUEBA DE TEMA',
      specimenTitle: 'Materia, contraste y proporción tipográfica',
      specimenThesis:
        'Cambiar la temática o el par tipográfico actualiza únicamente los tokens de presentación sin tocar una sola palabra del manuscrito.',
      specimenParagraph:
        'Cada publicación posee una atmósfera propia: desde la calidez clásica del papel crema hasta la sobriedad nocturna de alto contraste o el archivo en sepia.',
      specimenSpecTitle: 'Parámetros activos',
      specimenBaseSize: 'Cuerpo base',
      specimenLeading: 'interlineado',
      specimenBorderRadius: 'Borde / Radio',
    },
    workshop: {
      loading: 'Abriendo taller...',
      unavailable: 'Pieza no disponible.',
      backToPlanning: 'Pauta',
      titlePlaceholder: 'Título de la pieza...',
      untitledPiece: 'Pieza sin título',
      approveReady: 'Aprobar como listo',
      goToAudit: 'Auditoría',
      thesisHeading: 'Tesis',
      expand: 'Expandir',
      collapse: 'Contraer',
      emptyThesisCollapsed: 'Sin tesis consignada (haz clic para redactar)...',
      thesisPlaceholder: 'Idea central de la pieza...',
      notesHeading: 'Notas',
      newNote: 'Nueva nota',
      close: 'Cerrar',
      newNotePlaceholder: 'Registrar apunte, fuente o cifra verificada...',
      saveNote: 'Guardar nota',
      noNotesHint: 'Sin apuntes registrados. Usa «+ Nueva nota» cuando lo necesites.',
      insertQuote: 'Insertar cita',
      editNote: 'Editar nota',
      deleteNote: 'Eliminar nota',
      blocksHeading: 'Bloques',
      expandAll: 'Expandir todos',
      collapseAll: 'Contraer todos',
      addBlock: 'Añadir bloque',
      blockCatalog: 'CATÁLOGO DE BLOQUES',
      catBase: 'Esenciales',
      catLiterary: 'Literarios',
      catGraphic: 'Organización gráfica',
      emptyBlock: 'Bloque vacío',
      livePreviewHeading: 'Vista previa',
      missingImageMeta: 'Completa descripción y crédito antes de cerrar la pieza.',
      mediaUpload: {
        uploadFromDevice: 'Subir desde dispositivo',
        dropHint: 'o arrastra un archivo aquí',
        orPasteUrl: 'Pegar URL externa',
        hideUrl: 'Ocultar URL',
        savedFromDevice: 'Imagen guardada en la edición',
        replace: 'Cambiar',
        remove: 'Quitar',
        processing: 'Procesando imagen...',
        invalidFile: 'Selecciona un archivo de imagen válido.',
      },
      blockLabels: {
        subheading: 'Subtítulo',
        paragraph: 'Párrafo',
        quote: 'Cita',
        callout: 'Callout',
        image: 'Imagen',
        epigraph: 'Epígrafe',
        dropcap_paragraph: 'Capitular',
        interview_qa: 'Entrevista P/R',
        marginalia: 'Nota al margen',
        divider: 'Separador',
        gallery: 'Galería',
        spec_sheet: 'Ficha técnica',
        two_column: 'Dos columnas',
      },
      blockPlaceholders: {
        subheading: 'Subtítulo o sección...',
        paragraph: 'Escribe el párrafo... Admite **negrita**, *cursiva* o [enlace](https://...).',
        quote: 'Cita destacada...',
        callout: 'Recuadro analítico o contexto...',
        epigraphText: 'Cita o frase inicial del epígrafe...',
        epigraphAttr: 'Autor, obra o fuente...',
        dropcap: 'Párrafo inicial con primera letra capitular automática...',
        interviewSpeaker: 'Nombre o iniciales de quien responde (ej. R. o María Gómez)...',
        interviewQuestion: 'Pregunta formulada...',
        interviewAnswer: 'Respuesta...',
        marginaliaLabel: 'Rótulo (ej. Nota al margen, Glosa, [1])...',
        marginaliaBody: 'Aclaración o nota ligada a la lectura...',
        dividerLine: 'Línea fina',
        dividerOrnament: 'Ornamento (teselas)',
        dividerSpace: 'Espacio de respiro',
        imageUrl: 'URL o Data URI de la imagen...',
        imageAlt: 'Descripción accesible (alt)...',
        imageCredit: 'Crédito editorial...',
        imageCaption: 'Pie de figura (opcional)...',
        galleryGrid: 'REJILLA:',
        galleryColumns: 'columnas',
        galleryAddImage: '+ Imagen',
        galleryCommonCaption: 'Pie de foto común...',
        galleryCredit: 'Crédito general...',
        specTitle: 'Título de la ficha (ej. Ficha técnica)...',
        specAddRow: '+ Dato',
        specField: 'Campo',
        specValue: 'Valor',
        colLeft: 'Columna izquierda...',
        colRight: 'Columna derecha...',
      },
      renderer: {
        questionTag: 'Pregunta',
        answerTag: 'Respuesta',
        creditPrefix: 'Crédito:',
        pendingImage: 'Imagen pendiente de fuente válida',
        pendingGalleryPrefix: 'Galería',
        pendingGallerySuffix: 'añade URLs de imagen válidas',
      },
    },
    export: {
      compiling: 'Compilando edición...',
      unavailable: 'Árbol de edición no disponible.',
      auditPrefix: 'AUDITORÍA',
      ofLabel: 'DE',
      readyUpper: 'LISTAS',
      headline: 'Todo lo que sale, sale listo.',
      themePrefix: 'Tema:',
      allPassed: 'Todas las piezas y la portada cumplen con tesis, bloques y créditos verificados.',
      fixAction: 'Corregir',
      outputKicker: 'SALIDA',
      exportHeading: 'Exportar edición',
      downloadHtml: 'Descargar HTML5',
      onlyReadyToggle: 'Solo piezas listas',
      emptyCompiledHeading: 'EDICIÓN SIN PIEZAS COMPILADAS',
      emptyCompiledHint:
        'Aprueba al menos una pieza como lista en la Pauta o desactiva el filtro superior para revisar borradores.',
      tocHeading: 'SUMARIO DE LA EDICIÓN',
      piecePrefix: 'PIEZA',
      colophonBrand: 'Compuesto con Mossaico',
      colophonTagline: 'Del fragmento a la edición.',
      findings: {
        noReady: 'No hay piezas aprobadas en estado listo.',
        coverMissingMeta: 'La imagen de portada carece de descripción (alt) o crédito.',
        excludedDraft: 'Excluida (borrador)',
        excludedIdea: 'Excluida (idea)',
        missingThesis: 'Sin tesis consignada',
        emptyBlocks: 'Sin bloques con contenido',
        imageNoSrc: 'Imagen sin fuente (src)',
        imageMissingMeta: 'Imagen sin descripción o crédito',
        galleryEmpty: 'Galería sin imágenes válidas',
      },
    },
  },
  en: {
    nav: {
      subtitle: 'Digital editorial publishing',
      services: 'Services',
      stages: 'Stages',
      openStudio: 'Open studio',
      planning: 'Planning',
      workshop: 'Workshop',
      audit: 'Audit',
      saving: 'Saving',
      saved: 'Saved',
      saveError: 'Error',
      backHomeTitle: 'Return to Mossaico overview',
      defaultPublicationTitle: 'Mossaico Notebooks',
      issueOrdinal: 'No.',
    },
    home: {
      deskPrefix: 'EDITORIAL DESK',
      headline: 'From fragment to edition.',
      headlineHighlight: 'edition.',
      lead: 'A calm workspace to plan issues, write with clean semantic blocks, and ship finished editions ready for web or print without visual noise.',
      ctaPrimary: 'Enter editorial desk',
      ctaSample: 'View sample issue',
      mosaicQuote: '“Every block is a tessera; the finished issue, the mosaic.”',
      servicesAria: 'Mossaico services',
      services: [
        {
          num: '01',
          title: 'Editorial planning',
          desc: 'Organize the issue table of contents and track every piece at a glance.',
          tessera: 'state-tessera-idea',
        },
        {
          num: '02',
          title: 'Linked synthesis',
          desc: 'Write with your core thesis and research notes always in view.',
          tessera: 'state-tessera-draft',
        },
        {
          num: '03',
          title: 'Normative typesetting',
          desc: 'Compose with clean blocks while the live galley formats itself automatically.',
          tessera: 'state-tessera-key',
        },
        {
          num: '04',
          title: 'Pre-press audit',
          desc: 'Catch missing theses, pending drafts, or uncredited figures before shipping.',
          tessera: 'state-tessera-draft',
        },
        {
          num: '05',
          title: 'Self-contained output',
          desc: 'Download the finished edition in offline HTML5, print-ready PDF, or JSON.',
          tessera: 'state-tessera-ready',
        },
        {
          num: '06',
          title: 'Multi-project core',
          desc: 'Decoupled token architecture ready to scale across mastheads and visual themes.',
          tessera: 'state-tessera-idea',
        },
      ],
      stage1Tag: 'STAGE 01',
      stage1Title: 'Planning',
      stage1Desc: 'Table of contents, sequence, and piece states.',
      stage2Tag: 'STAGE 02',
      stage2Title: 'Workshop',
      stage2Desc: 'Synthesis, modular blocks, and live galley.',
      stage3Tag: 'STAGE 03',
      stage3Title: 'Audit',
      stage3Desc: 'Copy-desk check and final export.',
      footerText: 'Mossaico — Normative editorial system',
    },
    planning: {
      loading: 'Loading issue planning...',
      retry: 'Retry',
      issueNumberPrefix: 'Issue No.',
      issueStatus: {
        draft: 'Draft',
        in_progress: 'In progress',
        published: 'Published',
      },
      activeSummaryCaption: 'Active table of contents for this issue.',
      editIssue: 'Edit issue',
      fieldTitle: 'Title',
      fieldNumber: 'Number',
      fieldStatus: 'Status',
      cancel: 'Cancel',
      save: 'Save',
      saving: 'Saving...',
      summaryStatusHeading: 'ISSUE SUMMARY',
      countIdeas: 'Ideas',
      countDrafts: 'In draft',
      countReady: 'Ready',
      tabContents: 'Contents',
      tabCover: 'Cover',
      tabTheme: 'Theme & Type',
      activeThemePrefix: 'Active theme:',
      newPieceTitle: 'New piece',
      newPiecePlaceholder: 'Working headline...',
      newThesisPlaceholder: 'Core thesis or angle (optional)...',
      creatingPiece: 'Creating...',
      createPiece: 'Create piece',
      articleStatus: {
        idea: 'Idea',
        draft: 'Draft',
        ready: 'Ready',
      },
      featureInCover: 'Feature on cover',
      unfeatureFromCover: 'Remove from cover highlights',
      moveUp: 'Move up',
      moveDown: 'Move down',
      delete: 'Delete',
      confirmDeletePrefix: 'Delete',
      blockSingular: 'block',
      blockPlural: 'blocks',
      noteSingular: 'note',
      notePlural: 'notes',
      featuredBadge: 'Cover',
      openPiece: 'Open',
      readyProgressOf: 'of',
      pieceReadySingular: 'piece ready to export',
      pieceReadyPlural: 'pieces ready to export',
      goToAudit: 'Go to audit',
    },
    coverStudio: {
      kicker: 'FIRST PAGE',
      heading: 'Issue cover',
      saved: 'Saved',
      composition: 'LAYOUT',
      layouts: {
        classic_vertical: {
          title: 'Classic vertical',
          desc: 'Editorial masthead, framed artwork, and featured highlights.',
        },
        bleed_image: {
          title: 'Full-bleed image',
          desc: 'Edge-to-edge imagery with dark scrim and overlaid typography.',
        },
        minimal_typographic: {
          title: 'Minimal typographic',
          desc: 'Pure typographic hierarchy without cover photography.',
        },
      },
      issueLabelField: 'Issue / date label',
      issueLabelPlaceholder: 'e.g. Vol. I · No. 01',
      titleField: 'Main cover headline',
      subtitleField: 'Issue subtitle or motto',
      subtitlePlaceholder: 'Editorial subtitle for this issue...',
      coverImageHeading: 'COVER ARTWORK',
      imageUrlPlaceholder: 'Image URL or Data URI...',
      imageAltPlaceholder: 'Alt description...',
      imageCreditPlaceholder: 'Credit...',
      featuredHeading: 'FEATURED ON COVER',
      noArticlesHint: 'Create pieces in Contents to feature them here.',
      savingCover: 'Saving cover...',
      saveCover: 'Save cover',
      previewHeader: 'LIVE COVER PREVIEW · AUTOMATIC PAGE BREAK IN PDF',
      inThisIssue: 'IN THIS ISSUE',
      featuredOfIssue: 'ISSUE HIGHLIGHTS',
      featuredOnCover: 'FEATURED ON COVER',
      coverCreditPrefix: 'Cover:',
    },
    themeStudio: {
      atmosphereKicker: 'ATMOSPHERE & PALETTE',
      themesHeading: 'Visual themes',
      cloneTheme: 'Clone current theme',
      cancel: 'Cancel',
      clonePlaceholderSuffix: 'Special Issue',
      createAndActivate: 'Create & activate',
      activeBadge: 'Active',
      radiusLabel: 'Radius',
      dividerLabel: 'Divider',
      fontsKicker: 'FONT HIERARCHY',
      pairingsHeading: 'Font pairings',
      pairings: {
        classic_serif: {
          name: 'Classic Serif + Neutral Sans',
          desc: 'Unhurried literary magazine reading (Newsreader + Inter).',
        },
        high_contrast_mono: {
          name: 'High-Contrast Editorial + Monospace',
          desc: 'Sculptural headlines with technical mono accents (Playfair Display + JetBrains Mono).',
        },
        expressive_display: {
          name: 'Expressive Display + Clean Sans',
          desc: 'Warm contemporary character native to Mossaico (Fraunces + Inter).',
        },
      },
      rhythmKicker: 'READING RHYTHM',
      scaleHeading: 'Reading scale',
      scales: {
        compact: {
          name: 'Compact',
          desc: 'Higher page density (15 px · 1.55 line height).',
        },
        standard: {
          name: 'Standard',
          desc: 'Balanced long-form reading (16 px · 1.65 line height).',
        },
        spacious: {
          name: 'Spacious',
          desc: 'Generous air for essays (18 px · 1.78 line height).',
        },
      },
      liveSpecimen: 'LIVE SPECIMEN',
      specimenEpigraph: 'Editorial design is the quiet architecture of reading.',
      specimenEpigraphAttr: 'Mossaico Specimen',
      specimenKicker: 'ESSAY · THEME PROOF',
      specimenTitle: 'Matter, contrast, and typographic proportion',
      specimenThesis:
        'Switching visual theme or font pairing updates presentation tokens alone without altering a single word of the manuscript.',
      specimenParagraph:
        'Every publication holds its own atmosphere: from classic warm cream paper to high-contrast nocturnal poise or archival sepia.',
      specimenSpecTitle: 'Active parameters',
      specimenBaseSize: 'Base size',
      specimenLeading: 'line-height',
      specimenBorderRadius: 'Border / Radius',
    },
    workshop: {
      loading: 'Opening workshop...',
      unavailable: 'Piece unavailable.',
      backToPlanning: 'Planning',
      titlePlaceholder: 'Piece headline...',
      untitledPiece: 'Untitled piece',
      approveReady: 'Approve as ready',
      goToAudit: 'Audit',
      thesisHeading: 'Thesis',
      expand: 'Expand',
      collapse: 'Collapse',
      emptyThesisCollapsed: 'No thesis recorded (click to write)...',
      thesisPlaceholder: 'Core premise of this piece...',
      notesHeading: 'Notes',
      newNote: 'New note',
      close: 'Close',
      newNotePlaceholder: 'Record research note, source, or verified figure...',
      saveNote: 'Save note',
      noNotesHint: 'No notes recorded yet. Click “+ New note” whenever needed.',
      insertQuote: 'Insert quote',
      editNote: 'Edit note',
      deleteNote: 'Delete note',
      blocksHeading: 'Blocks',
      expandAll: 'Expand all',
      collapseAll: 'Collapse all',
      addBlock: 'Add block',
      blockCatalog: 'BLOCK LIBRARY',
      catBase: 'Essentials',
      catLiterary: 'Literary',
      catGraphic: 'Graphic layout',
      emptyBlock: 'Empty block',
      livePreviewHeading: 'Live preview',
      missingImageMeta: 'Complete alt description and credit before closing this piece.',
      mediaUpload: {
        uploadFromDevice: 'Upload from device',
        dropHint: 'or drop a file here',
        orPasteUrl: 'Paste external URL',
        hideUrl: 'Hide URL',
        savedFromDevice: 'Image saved in edition',
        replace: 'Replace',
        remove: 'Remove',
        processing: 'Processing image...',
        invalidFile: 'Please select a valid image file.',
      },
      blockLabels: {
        subheading: 'Subheading',
        paragraph: 'Paragraph',
        quote: 'Quote',
        callout: 'Callout',
        image: 'Image',
        epigraph: 'Epigraph',
        dropcap_paragraph: 'Drop cap',
        interview_qa: 'Interview Q&A',
        marginalia: 'Marginalia',
        divider: 'Divider',
        gallery: 'Gallery',
        spec_sheet: 'Spec sheet',
        two_column: 'Two columns',
      },
      blockPlaceholders: {
        subheading: 'Subheading or section...',
        paragraph: 'Write paragraph... Supports **bold**, *italic*, or [link](https://...).',
        quote: 'Featured pull quote...',
        callout: 'Analytical note or context box...',
        epigraphText: 'Opening literary phrase or quote...',
        epigraphAttr: 'Author, work, or source...',
        dropcap: 'Opening paragraph with automatic drop-cap initial...',
        interviewSpeaker: 'Respondent name or initials (e.g. A. or Maria Gomez)...',
        interviewQuestion: 'Question asked...',
        interviewAnswer: 'Answer...',
        marginaliaLabel: 'Label (e.g. Margin note, Gloss, [1])...',
        marginaliaBody: 'Brief clarification tied to the text...',
        dividerLine: 'Fine rule',
        dividerOrnament: 'Ornament (tesserae)',
        dividerSpace: 'Breathing space',
        imageUrl: 'Image URL or Data URI...',
        imageAlt: 'Accessible description (alt)...',
        imageCredit: 'Editorial credit...',
        imageCaption: 'Figure caption (optional)...',
        galleryGrid: 'GRID:',
        galleryColumns: 'columns',
        galleryAddImage: '+ Image',
        galleryCommonCaption: 'Shared caption...',
        galleryCredit: 'Shared credit...',
        specTitle: 'Sheet title (e.g. Technical specs)...',
        specAddRow: '+ Row',
        specField: 'Field',
        specValue: 'Value',
        colLeft: 'Left column...',
        colRight: 'Right column...',
      },
      renderer: {
        questionTag: 'Question',
        answerTag: 'Answer',
        creditPrefix: 'Credit:',
        pendingImage: 'Image awaiting valid source',
        pendingGalleryPrefix: 'Gallery',
        pendingGallerySuffix: 'add valid image URLs',
      },
    },
    export: {
      compiling: 'Compiling edition...',
      unavailable: 'Edition tree unavailable.',
      auditPrefix: 'AUDIT',
      ofLabel: 'OF',
      readyUpper: 'READY',
      headline: 'Everything that ships, ships ready.',
      themePrefix: 'Theme:',
      allPassed: 'All pieces and the cover pass thesis, block, and credit checks.',
      fixAction: 'Fix',
      outputKicker: 'OUTPUT',
      exportHeading: 'Export edition',
      downloadHtml: 'Download HTML5',
      onlyReadyToggle: 'Ready pieces only',
      emptyCompiledHeading: 'NO PIECES COMPILED',
      emptyCompiledHint:
        'Approve at least one piece as ready in Planning or uncheck the filter above to preview drafts.',
      tocHeading: 'TABLE OF CONTENTS',
      piecePrefix: 'PIECE',
      colophonBrand: 'Typeset with Mossaico',
      colophonTagline: 'From fragment to edition.',
      findings: {
        noReady: 'No pieces approved as ready yet.',
        coverMissingMeta: 'Cover image is missing alt description or credit.',
        excludedDraft: 'Excluded (draft)',
        excludedIdea: 'Excluded (idea)',
        missingThesis: 'No thesis recorded',
        emptyBlocks: 'No blocks with content',
        imageNoSrc: 'Image missing source (src)',
        imageMissingMeta: 'Image missing alt description or credit',
        galleryEmpty: 'Gallery has no valid images',
      },
    },
  },
} as const;

export type TranslationDictionary = (typeof TRANSLATIONS)['es'] | (typeof TRANSLATIONS)['en'];

const SEED_EN_MAP: Record<string, string> = {
  'Cuadernos Mossaico': 'Mossaico Notebooks',
  'Papel y Tinta Clásica (Normativo)': 'Classic Paper & Ink (Normative)',
  Normativo: 'Normative',
  'Editorial Clásica': 'Classic Editorial',
  'Editorial Oscura de Alto Contraste': 'High-Contrast Dark Editorial',
  'Sepia y Archivo': 'Sepia & Archive',
  'Minimalista Contemporánea': 'Contemporary Minimalist',
  'Gabinete Gráfico Mossaico': 'Mossaico Graphic Desk',
  'Redacción Mossaico': 'Mossaico Editorial Desk',
  'Taller Gráfico Mossaico': 'Mossaico Graphic Studio',
};

/**
 * Traduce nombres de sistema/semilla por defecto (cabecera de publicación, presets de tema y rótulos ordinales)
 * cuando el idioma activo es inglés, respetando intacto cualquier nombre personalizado por el usuario.
 */
export function localizeSeedText(
  raw: string | undefined | null,
  locale: Locale
): string {
  if (!raw) return '';
  if (locale !== 'en') return raw;

  const trimmed = raw.trim();
  if (SEED_EN_MAP[trimmed]) {
    return SEED_EN_MAP[trimmed];
  }

  // Rótulos ordinales de edición por defecto ("Año I · N.º 01", "Edición N.º 01", "Nº 1")
  const volMatch = trimmed.match(/^Año\s+([IVXLCDM\d]+)\s*·\s*N\.?º\s*(\d+)$/i);
  if (volMatch) {
    return `Vol. ${volMatch[1]} · No. ${volMatch[2]}`;
  }

  const edMatch = trimmed.match(/^Edición\s+N\.?º\s*(\d+)$/i);
  if (edMatch) {
    return `Issue No. ${edMatch[1]}`;
  }

  const numMatch = trimmed.match(/^N\.?º\s*(\d+)$/i);
  if (numMatch) {
    return `No. ${numMatch[1]}`;
  }

  return raw;
}

export function formatPublicationIssueLabel(
  publicationTitle: string | undefined | null,
  issueNumber: number | undefined,
  locale: Locale,
  padZero = false
): string {
  const dict = TRANSLATIONS[locale];
  const pub =
    localizeSeedText(publicationTitle, locale) || dict.nav.defaultPublicationTitle;
  if (issueNumber === undefined) {
    return pub;
  }
  const formattedNum = padZero
    ? String(issueNumber).padStart(2, '0')
    : String(issueNumber);
  return `${pub} · ${dict.nav.issueOrdinal} ${formattedNum}`;
}

interface I18nContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
  t: (typeof TRANSLATIONS)[Locale];
  localizeText: (raw: string | undefined | null) => string;
}

const I18nContext = createContext<I18nContextValue | null>(null);

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [locale, setLocaleState] = useState<Locale>(() => getStoredLocale());

  const setLocale = (next: Locale) => {
    setLocaleState(next);
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    }
  };

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = locale;
    }
  }, [locale]);

  const value = useMemo<I18nContextValue>(
    () => ({
      locale,
      setLocale,
      t: TRANSLATIONS[locale],
      localizeText: (raw) => localizeSeedText(raw, locale),
    }),
    [locale]
  );

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
};

export function useI18n(): I18nContextValue {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    throw new Error('useI18n debe usarse dentro de <I18nProvider>');
  }
  return ctx;
}

/**
 * Selector compacto de idioma en estilo mosaico (ES | EN)
 */
export const LanguageSwitcher: React.FC<{ isDark?: boolean }> = ({ isDark = false }) => {
  const { locale, setLocale } = useI18n();

  const btnClass = (target: Locale) => {
    const active = locale === target;
    if (isDark) {
      return active
        ? 'bg-mos-paper text-mos-ink font-semibold'
        : 'text-mos-paper/65 hover:text-mos-paper';
    }
    return active
      ? 'bg-mos-ink text-mos-paper font-semibold'
      : 'text-mos-ink/60 hover:text-mos-ink';
  };

  return (
    <div
      role="group"
      aria-label={locale === 'es' ? 'Idioma de la interfaz' : 'Interface language'}
      className={`inline-grid grid-cols-2 gap-1 p-1 rounded-xl border ${
        isDark
          ? 'bg-mos-paper/5 border-mos-paper/15'
          : 'bg-mos-surface border-mos-line'
      }`}
    >
      <button
        type="button"
        onClick={() => setLocale('es')}
        aria-pressed={locale === 'es'}
        className={`h-8 px-2.5 rounded-lg font-mono text-[11.5px] tracking-wider uppercase transition-colors cursor-pointer ${btnClass(
          'es'
        )}`}
      >
        ES
      </button>
      <button
        type="button"
        onClick={() => setLocale('en')}
        aria-pressed={locale === 'en'}
        className={`h-8 px-2.5 rounded-lg font-mono text-[11.5px] tracking-wider uppercase transition-colors cursor-pointer ${btnClass(
          'en'
        )}`}
      >
        EN
      </button>
    </div>
  );
};
