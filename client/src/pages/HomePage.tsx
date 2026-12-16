import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { mossaicoApi } from '../api/mossaicoApi';
import {
  EditorialHeadline,
  MagneticPillLink,
  MossaicoMonogram,
  useMagneticButtons,
} from '../components/layout/MossaicoBrand';

const SERVICES = [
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
];

type TesseraTone = 'paper' | 'piedra' | 'verde' | 'ambar' | 'terracota' | 'ink';

const TONE_STYLES: Record<TesseraTone, { bg: string; border: string }> = {
  paper: { bg: '#FAF6EC', border: '#EAE3D2' },
  piedra: { bg: '#E3DDD0', border: '#E3DDD0' },
  verde: { bg: '#2F855A', border: '#2F855A' },
  ambar: { bg: '#F0B93B', border: '#F0B93B' },
  terracota: { bg: '#C2562E', border: '#C2562E' },
  ink: { bg: '#111827', border: '#111827' },
};

const MOSAIC_STATES: TesseraTone[][] = [
  ['paper', 'piedra', 'verde', 'piedra', 'terracota', 'paper', 'ambar', 'paper', 'verde'],
  ['piedra', 'verde', 'paper', 'ambar', 'paper', 'terracota', 'paper', 'verde', 'piedra'],
  ['verde', 'paper', 'ambar', 'paper', 'terracota', 'piedra', 'piedra', 'ink', 'paper'],
  ['paper', 'ambar', 'piedra', 'verde', 'piedra', 'paper', 'terracota', 'paper', 'verde'],
  ['ambar', 'paper', 'verde', 'piedra', 'ink', 'ambar', 'paper', 'terracota', 'piedra'],
  ['piedra', 'terracota', 'paper', 'paper', 'verde', 'piedra', 'verde', 'ambar', 'paper'],
];

/**
 * Composición geométrica viva de 3x3 teselas que muta suavemente cada 4 segundos
 * con un ligero desfase diagonal entre celdas.
 */
const CalmMosaicCanvas: React.FC = () => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setStep((prev) => (prev + 1) % MOSAIC_STATES.length);
    }, 4000);
    return () => window.clearInterval(interval);
  }, []);

  const currentPalette = MOSAIC_STATES[step];

  return (
    <div className="grid grid-cols-3 gap-3 flex-1 min-h-[200px]" aria-hidden="true">
      {currentPalette.map((tone, idx) => {
        const row = Math.floor(idx / 3);
        const col = idx % 3;
        const rippleDelayMs = (row + col) * 80;
        const style = TONE_STYLES[tone];

        return (
          <div
            key={idx}
            style={{
              backgroundColor: style.bg,
              borderColor: style.border,
              transitionDelay: `${rippleDelayMs}ms`,
            }}
            className="rounded-xl border mos-living-tessera"
          />
        );
      })}
    </div>
  );
};

export const HomePage: React.FC = () => {
  const mainRef = useRef<HTMLElement | null>(null);
  useMagneticButtons(mainRef);

  const [sampleArticleId, setSampleArticleId] = useState<string>('art-001');
  const [issueCaption, setIssueCaption] = useState<string>('Cuadernos Mossaico · Nº 1');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    let mounted = true;
    mossaicoApi
      .getActiveIssue()
      .then((bundle) => {
        if (!mounted) return;
        setIssueCaption(`${bundle.publication.title} · Nº ${bundle.issue.issue_number}`);
        if (bundle.articles[0]?.id) {
          setSampleArticleId(bundle.articles[0].id);
        }
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  return (
    <div
      data-theme="light"
      className="min-h-screen w-full flex flex-col bg-mos-paper text-mos-ink"
    >
      {/* Barra superior integrada sin línea divisoria */}
      <nav aria-label="Inicio" className="mos-top-nav">
        <div className="flex items-center gap-4">
          <div className="inline-flex items-center gap-3">
            <MossaicoMonogram size={30} />
            <span className="font-display font-black text-[22px] leading-[28px] tracking-tight">
              Mossaico
            </span>
          </div>
          <span className="hidden sm:inline-block opacity-30">/</span>
          <span className="hidden sm:inline-block text-[13.5px] opacity-65">
            Producción editorial digital
          </span>
        </div>

        <div className="flex items-center gap-4">
          <div className="mos-stage-mosaic hidden md:inline-grid">
            <a href="#servicios" className="mos-stage-cell mos-stage-cell-light">
              <span className="w-2 h-2 rounded-[2px] bg-mos-piedra" aria-hidden="true" />
              <span>Servicios</span>
            </a>
            <a href="#estancias" className="mos-stage-cell mos-stage-cell-light">
              <span className="w-2 h-2 rounded-[2px] bg-mos-ambar" aria-hidden="true" />
              <span>Estancias</span>
            </a>
            <Link to="/issue" className="mos-stage-cell mos-stage-cell-light-active">
              <span className="w-2 h-2 rounded-[2px] bg-mos-terracota" aria-hidden="true" />
              <span>Abrir taller</span>
            </Link>
          </div>
        </div>
      </nav>

      {/* Bento Grid serena a pantalla completa */}
      <main ref={mainRef} className="bento">
        {/* FILA 1: Hero amplio (8 col) + Lienzo geométrico de teselas (4 col) */}
        <section
          style={{ gridColumn: 'span 8', gridRow: 'span 2' }}
          className="module module-lg gap-10"
        >
          <div className="space-y-6 max-w-2xl my-auto">
            <span className="mos-meta text-mos-ink/55 block">
              MESA DE EDICIÓN · {issueCaption}
            </span>

            <EditorialHeadline
              as="h1"
              text="Del fragmento a la edición."
              highlightWord="edición."
              className="type-display text-mos-ink !text-[clamp(42px,5vw,68px)]"
            />

            <p className="text-[16px] leading-[26px] text-mos-ink/75 max-w-xl">
              Un entorno tranquilo para planificar publicaciones, redactar mediante bloques
              semánticos limpios y obtener ediciones listas para web o papel sin ruido visual.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <MagneticPillLink to="/issue" variant="primary">
              <span>Entrar a la mesa editorial</span>
              <ArrowRight className="w-4 h-4" />
            </MagneticPillLink>

            <Link to="/issue/export" className="btn-tertiary">
              <span>Ver pliego de muestra</span>
            </Link>
          </div>
        </section>

        <aside
          style={{ gridColumn: 'span 4', gridRow: 'span 2' }}
          className="module gap-6"
        >
          <CalmMosaicCanvas />
          <p className="type-quote text-mos-ink/70">
            «Cada bloque es una tesela; la edición terminada, el mosaico.»
          </p>
        </aside>

        {/* FILA 2: Carrusel en desplazamiento continuo e infinito (pausa suave al pasar el cursor) */}
        <section
          id="servicios"
          style={{ gridColumn: 'span 12' }}
          aria-label="Servicios de Mossaico"
          className="mos-marquee-viewport py-1 min-w-0"
        >
          <div className="mos-marquee-track">
            {/* Grupo primario */}
            <div className="mos-marquee-group">
              {SERVICES.map((srv) => (
                <article
                  key={`a-${srv.num}`}
                  className="module mos-marquee-card min-h-[210px] gap-8"
                >
                  <div className="flex items-center justify-between">
                    <span className={`state-tessera ${srv.tessera}`} aria-hidden="true" />
                    <span className="mos-meta text-mos-ink/45">{srv.num}</span>
                  </div>

                  <div className="space-y-2.5">
                    <h2 className="type-module text-mos-ink">{srv.title}</h2>
                    <p className="text-[14.5px] leading-[23px] text-mos-ink/70">
                      {srv.desc}
                    </p>
                  </div>
                </article>
              ))}
            </div>

            {/* Grupo gemelo para bucle continuo sin corte */}
            <div className="mos-marquee-group" aria-hidden="true">
              {SERVICES.map((srv) => (
                <article
                  key={`b-${srv.num}`}
                  className="module mos-marquee-card min-h-[210px] gap-8"
                >
                  <div className="flex items-center justify-between">
                    <span className={`state-tessera ${srv.tessera}`} />
                    <span className="mos-meta text-mos-ink/45">{srv.num}</span>
                  </div>

                  <div className="space-y-2.5">
                    <h2 className="type-module text-mos-ink">{srv.title}</h2>
                    <p className="text-[14.5px] leading-[23px] text-mos-ink/70">
                      {srv.desc}
                    </p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* FILA 3: Recorrido limpio en una sola pieza horizontal de 3 estancias (12 columnas) */}
        <section
          id="estancias"
          style={{ gridColumn: 'span 12', gridRow: 'span 1' }}
          className="module !p-0 overflow-hidden"
        >
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-mos-line h-full">
            <Link
              to="/issue"
              className="p-8 flex flex-col justify-between gap-4 hover:bg-mos-paper/50 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <span className="mos-meta text-mos-ink/50">ESTANCIA 01</span>
                <ArrowRight className="w-4 h-4 text-mos-ink/40 group-hover:text-mos-terracota transition-colors" />
              </div>
              <div>
                <h3 className="type-module text-mos-ink">Pauta</h3>
                <p className="text-[14px] leading-[22px] text-mos-ink/70 mt-1">
                  Sumario, orden y estado de cada pieza.
                </p>
              </div>
            </Link>

            <Link
              to={`/articles/${sampleArticleId}/edit`}
              className="p-8 flex flex-col justify-between gap-4 hover:bg-mos-paper/50 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <span className="mos-meta text-mos-ink/50">ESTANCIA 02</span>
                <ArrowRight className="w-4 h-4 text-mos-ink/40 group-hover:text-mos-terracota transition-colors" />
              </div>
              <div>
                <h3 className="type-module text-mos-ink">Taller</h3>
                <p className="text-[14px] leading-[22px] text-mos-ink/70 mt-1">
                  Síntesis, bloques modulares y vista viva.
                </p>
              </div>
            </Link>

            <Link
              to="/issue/export"
              className="p-8 flex flex-col justify-between gap-4 hover:bg-mos-paper/50 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <span className="mos-meta text-mos-ink/50">ESTANCIA 03</span>
                <ArrowRight className="w-4 h-4 text-mos-ink/40 group-hover:text-mos-terracota transition-colors" />
              </div>
              <div>
                <h3 className="type-module text-mos-ink">Auditoría</h3>
                <p className="text-[14px] leading-[22px] text-mos-ink/70 mt-1">
                  Revisión de cierre y exportación final.
                </p>
              </div>
            </Link>
          </div>
        </section>
      </main>

      {/* Colofón mínimo sobre el papel sin caja adicional */}
      <footer className="px-8 pb-6 flex flex-wrap items-center justify-between gap-4 text-[13px] text-mos-ink/55">
        <span>Mossaico — Sistema editorial Normativo</span>
        <span className="mos-meta !text-[11px]">HTML5 · PDF · JSON</span>
      </footer>
    </div>
  );
};
