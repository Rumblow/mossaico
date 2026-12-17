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
import {
  formatPublicationIssueLabel,
  LanguageSwitcher,
  useI18n,
} from '../i18n/I18nContext';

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
  const { locale, t } = useI18n();
  const mainRef = useRef<HTMLElement | null>(null);
  useMagneticButtons(mainRef);

  const [sampleArticleId, setSampleArticleId] = useState<string>('art-001');
  const [activeMasthead, setActiveMasthead] = useState<{
    publicationTitle?: string;
    issueNumber: number;
  }>({ issueNumber: 1 });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', 'light');
    let mounted = true;
    mossaicoApi
      .getActiveIssue()
      .then((bundle) => {
        if (!mounted) return;
        setActiveMasthead({
          publicationTitle: bundle.publication.title,
          issueNumber: bundle.issue.issue_number,
        });
        if (bundle.articles[0]?.id) {
          setSampleArticleId(bundle.articles[0].id);
        }
      })
      .catch(() => {});

    return () => {
      mounted = false;
    };
  }, []);

  const issueCaption = formatPublicationIssueLabel(
    activeMasthead.publicationTitle,
    activeMasthead.issueNumber,
    locale
  );

  const services = t.home.services;

  return (
    <div
      data-theme="light"
      className="min-h-screen w-full flex flex-col bg-mos-paper text-mos-ink"
    >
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
            {t.nav.subtitle}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <div className="mos-stage-mosaic hidden md:inline-grid">
            <a href="#servicios" className="mos-stage-cell mos-stage-cell-light">
              <span className="w-2 h-2 rounded-[2px] bg-mos-piedra" aria-hidden="true" />
              <span>{t.nav.services}</span>
            </a>
            <a href="#estancias" className="mos-stage-cell mos-stage-cell-light">
              <span className="w-2 h-2 rounded-[2px] bg-mos-ambar" aria-hidden="true" />
              <span>{t.nav.stages}</span>
            </a>
            <Link to="/issue" className="mos-stage-cell mos-stage-cell-light-active">
              <span className="w-2 h-2 rounded-[2px] bg-mos-terracota" aria-hidden="true" />
              <span>{t.nav.openStudio}</span>
            </Link>
          </div>

          <LanguageSwitcher />
        </div>
      </nav>

      <main ref={mainRef} className="bento">
        <section
          style={{ gridColumn: 'span 8', gridRow: 'span 2' }}
          className="module module-lg gap-10"
        >
          <div className="space-y-6 max-w-2xl my-auto">
            <span className="mos-meta text-mos-ink/55 block">
              {t.home.deskPrefix} · {issueCaption}
            </span>

            <EditorialHeadline
              as="h1"
              text={t.home.headline}
              highlightWord={t.home.headlineHighlight}
              className="type-display text-mos-ink !text-[clamp(42px,5vw,68px)]"
            />

            <p className="text-[16px] leading-[26px] text-mos-ink/75 max-w-xl">
              {t.home.lead}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <MagneticPillLink to="/issue" variant="primary">
              <span>{t.home.ctaPrimary}</span>
              <ArrowRight className="w-4 h-4" />
            </MagneticPillLink>

            <Link to="/issue/export" className="btn-tertiary">
              <span>{t.home.ctaSample}</span>
            </Link>
          </div>
        </section>

        <aside
          style={{ gridColumn: 'span 4', gridRow: 'span 2' }}
          className="module gap-6"
        >
          <CalmMosaicCanvas />
          <p className="type-quote text-mos-ink/70">{t.home.mosaicQuote}</p>
        </aside>

        <section
          id="servicios"
          style={{ gridColumn: 'span 12' }}
          aria-label={t.home.servicesAria}
          className="mos-marquee-viewport py-1 min-w-0"
        >
          <div className="mos-marquee-track">
            <div className="mos-marquee-group">
              {services.map((srv) => (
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

            <div className="mos-marquee-group" aria-hidden="true">
              {services.map((srv) => (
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
                <span className="mos-meta text-mos-ink/50">{t.home.stage1Tag}</span>
                <ArrowRight className="w-4 h-4 text-mos-ink/40 group-hover:text-mos-terracota transition-colors" />
              </div>
              <div>
                <h3 className="type-module text-mos-ink">{t.home.stage1Title}</h3>
                <p className="text-[14px] leading-[22px] text-mos-ink/70 mt-1">
                  {t.home.stage1Desc}
                </p>
              </div>
            </Link>

            <Link
              to={`/articles/${sampleArticleId}/edit`}
              className="p-8 flex flex-col justify-between gap-4 hover:bg-mos-paper/50 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <span className="mos-meta text-mos-ink/50">{t.home.stage2Tag}</span>
                <ArrowRight className="w-4 h-4 text-mos-ink/40 group-hover:text-mos-terracota transition-colors" />
              </div>
              <div>
                <h3 className="type-module text-mos-ink">{t.home.stage2Title}</h3>
                <p className="text-[14px] leading-[22px] text-mos-ink/70 mt-1">
                  {t.home.stage2Desc}
                </p>
              </div>
            </Link>

            <Link
              to="/issue/export"
              className="p-8 flex flex-col justify-between gap-4 hover:bg-mos-paper/50 transition-colors group"
            >
              <div className="flex items-center justify-between">
                <span className="mos-meta text-mos-ink/50">{t.home.stage3Tag}</span>
                <ArrowRight className="w-4 h-4 text-mos-ink/40 group-hover:text-mos-terracota transition-colors" />
              </div>
              <div>
                <h3 className="type-module text-mos-ink">{t.home.stage3Title}</h3>
                <p className="text-[14px] leading-[22px] text-mos-ink/70 mt-1">
                  {t.home.stage3Desc}
                </p>
              </div>
            </Link>
          </div>
        </section>
      </main>

      <footer className="px-8 pb-6 flex flex-wrap items-center justify-between gap-4 text-[13px] text-mos-ink/55">
        <span>{t.home.footerText}</span>
        <span className="mos-meta !text-[11px]">HTML5 · PDF · JSON</span>
      </footer>
    </div>
  );
};
