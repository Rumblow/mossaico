import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import {
  FONT_PAIRING_PRESETS,
  injectThemeTokens,
  mapTokensToCssVariables,
  READING_SCALE_PRESETS,
  resolveThemeTokens,
} from '../../renderer/themeTokens';
import {
  ReadingScaleId,
  Theme,
  TypographyPairingId,
} from '../../types';

export interface ThemeTypographyStudioProps {
  activeTheme: Theme;
  availableThemes: Theme[];
  onSelectTheme: (themeId: string) => Promise<void>;
  onUpdateTypography: (
    themeId: string,
    pairingId: TypographyPairingId,
    scaleId: ReadingScaleId
  ) => Promise<void>;
  onCloneTheme: (sourceThemeId: string, customName: string) => Promise<void>;
}

export const ThemeTypographyStudio: React.FC<ThemeTypographyStudioProps> = ({
  activeTheme,
  availableThemes,
  onSelectTheme,
  onUpdateTypography,
  onCloneTheme,
}) => {
  const { t, localizeText } = useI18n();
  const tokens = resolveThemeTokens(activeTheme);
  const currentPairing: TypographyPairingId =
    tokens.typography.pairing_id || 'expressive_display';
  const currentScale: ReadingScaleId =
    tokens.typography.reading_scale || 'standard';

  const [busyId, setBusyId] = useState<string | null>(null);
  const [cloneName, setCloneName] = useState('');
  const [showCloneForm, setShowCloneForm] = useState(false);

  const handleThemeClick = async (themeId: string) => {
    if (themeId === activeTheme.id) return;
    setBusyId(themeId);
    try {
      await onSelectTheme(themeId);
    } finally {
      setBusyId(null);
    }
  };

  const handlePairingChange = async (pairingId: TypographyPairingId) => {
    setBusyId(pairingId);
    try {
      await onUpdateTypography(activeTheme.id, pairingId, currentScale);
    } finally {
      setBusyId(null);
    }
  };

  const handleScaleChange = async (scaleId: ReadingScaleId) => {
    setBusyId(scaleId);
    try {
      await onUpdateTypography(activeTheme.id, currentPairing, scaleId);
    } finally {
      setBusyId(null);
    }
  };

  const handleCloneSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cloneName.trim()) return;
    setBusyId('clone');
    try {
      await onCloneTheme(activeTheme.id, cloneName.trim());
      setCloneName('');
      setShowCloneForm(false);
    } finally {
      setBusyId(null);
    }
  };

  injectThemeTokens(activeTheme);
  const previewCssVars = mapTokensToCssVariables(activeTheme) as React.CSSProperties;

  return (
    <>
      <section
        style={{ gridColumn: 'span 7' }}
        className="module !justify-start gap-8"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="mos-meta text-mos-ink/50 block">
                {t.themeStudio.atmosphereKicker}
              </span>
              <h2 className="type-module text-mos-ink">
                {t.themeStudio.themesHeading}
              </h2>
            </div>

            <button
              type="button"
              onClick={() => setShowCloneForm((v) => !v)}
              className="inline-flex items-center gap-1.5 mos-meta text-mos-terracota hover:underline cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>
                {showCloneForm ? t.themeStudio.cancel : t.themeStudio.cloneTheme}
              </span>
            </button>
          </div>

          {showCloneForm && (
            <form
              onSubmit={handleCloneSubmit}
              className="flex flex-wrap items-center gap-2 p-3 rounded-xl bg-mos-paper/70 border border-mos-line"
            >
              <input
                type="text"
                value={cloneName}
                onChange={(e) => setCloneName(e.target.value)}
                placeholder={`${localizeText(activeTheme.name)} — ${t.themeStudio.clonePlaceholderSuffix}`}
                required
                className="mos-field flex-1 !bg-mos-surface !min-h-[40px] !py-1.5"
              />
              <button
                type="submit"
                disabled={busyId === 'clone' || !cloneName.trim()}
                className="px-4 h-10 rounded-full bg-mos-ink text-mos-paper text-[13px] font-semibold cursor-pointer"
              >
                {t.themeStudio.createAndActivate}
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {availableThemes.map((th) => {
              const tTokens = resolveThemeTokens(th);
              const isActive = th.id === activeTheme.id;

              return (
                <button
                  key={th.id}
                  type="button"
                  disabled={busyId === th.id}
                  onClick={() => handleThemeClick(th.id)}
                  className={`p-4 rounded-xl border text-left flex flex-col justify-between gap-4 cursor-pointer transition-all ${
                    isActive
                      ? 'border-mos-terracota bg-mos-paper/55 ring-1 ring-mos-terracota'
                      : 'border-mos-line bg-mos-surface hover:border-mos-ink/35'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span
                        style={{ backgroundColor: tTokens.surfaces.background }}
                        className="w-5 h-5 rounded-[4px] border border-black/15"
                      />
                      <span
                        style={{ backgroundColor: tTokens.ink.primary }}
                        className="w-5 h-5 rounded-[4px] border border-black/15"
                      />
                      <span
                        style={{ backgroundColor: tTokens.accent.brand }}
                        className="w-5 h-5 rounded-[4px] border border-black/15"
                      />
                    </div>

                    {isActive && (
                      <span className="inline-flex items-center gap-1 mos-meta text-mos-terracota">
                        <Check className="w-3.5 h-3.5" />
                        <span>{t.themeStudio.activeBadge}</span>
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="font-display font-semibold text-[17px] leading-snug text-mos-ink">
                      {localizeText(th.name)}
                    </div>
                    <div className="mos-meta text-mos-ink/45 mt-1 !text-[10.5px]">
                      {t.themeStudio.radiusLabel}{' '}
                      {tTokens.graphic_style?.border_radius ?? '14px'} ·{' '}
                      {t.themeStudio.dividerLabel}{' '}
                      {tTokens.graphic_style?.divider_style ?? 'solid'}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 pt-6 border-t border-mos-line/70">
          <div>
            <span className="mos-meta text-mos-ink/50 block">
              {t.themeStudio.fontsKicker}
            </span>
            <h3 className="type-module text-mos-ink">
              {t.themeStudio.pairingsHeading}
            </h3>
          </div>

          <div className="space-y-2">
            {FONT_PAIRING_PRESETS.map((pair) => {
              const isSelected = currentPairing === pair.id;
              const copy = t.themeStudio.pairings[pair.id];
              return (
                <button
                  key={pair.id}
                  type="button"
                  disabled={busyId === pair.id}
                  onClick={() => handlePairingChange(pair.id)}
                  className={`w-full px-4 py-3.5 rounded-xl border text-left flex items-center justify-between gap-4 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-mos-ink text-mos-paper border-mos-ink'
                      : 'bg-mos-paper/50 text-mos-ink border-mos-line hover:border-mos-ink/40'
                  }`}
                >
                  <div>
                    <div
                      style={{ fontFamily: pair.font_family_serif }}
                      className="text-[18px] font-semibold leading-snug"
                    >
                      {copy.name}
                    </div>
                    <div
                      className={`text-[13px] mt-0.5 ${
                        isSelected ? 'text-mos-paper/75' : 'text-mos-ink/65'
                      }`}
                    >
                      {copy.desc}
                    </div>
                  </div>

                  {isSelected && <Check className="w-4 h-4 shrink-0 text-mos-terracota" />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-3 pt-6 border-t border-mos-line/70">
          <div>
            <span className="mos-meta text-mos-ink/50 block">
              {t.themeStudio.rhythmKicker}
            </span>
            <h3 className="type-module text-mos-ink">
              {t.themeStudio.scaleHeading}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
            {READING_SCALE_PRESETS.map((sc) => {
              const isSelected = currentScale === sc.id;
              const copy = t.themeStudio.scales[sc.id];
              return (
                <button
                  key={sc.id}
                  type="button"
                  disabled={busyId === sc.id}
                  onClick={() => handleScaleChange(sc.id)}
                  className={`p-3.5 rounded-xl border text-left cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-mos-ink text-mos-paper border-mos-ink'
                      : 'bg-mos-paper/50 text-mos-ink border-mos-line hover:border-mos-ink/40'
                  }`}
                >
                  <div className="font-semibold text-[14.5px]">{copy.name}</div>
                  <div
                    className={`text-[12px] leading-[17px] mt-1 ${
                      isSelected ? 'text-mos-paper/75' : 'text-mos-ink/65'
                    }`}
                  >
                    {copy.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <aside
        style={{ gridColumn: 'span 5' }}
        className="module !justify-start gap-4"
      >
        <div className="flex items-center justify-between">
          <span className="mos-meta text-mos-ink/50">
            {t.themeStudio.liveSpecimen}
          </span>
          <span className="mos-meta text-mos-ink/45">{localizeText(activeTheme.name)}</span>
        </div>

        <div style={previewCssVars} className="mossaico-editorial-sheet flex-1">
          <div className="mossaico-editorial-container">
            <article className="mossaico-article !border-none !pb-0 !mb-0">
              <div className="mossaico-block-epigraph">
                <p className="mossaico-block-epigraph-text">
                  «{t.themeStudio.specimenEpigraph}»
                </p>
                <div className="mossaico-block-epigraph-attr">
                  — {t.themeStudio.specimenEpigraphAttr}
                </div>
              </div>

              <header className="mossaico-article-header">
                <p className="mossaico-article-index-label">
                  {t.themeStudio.specimenKicker}
                </p>
                <h3 className="mossaico-article-title">
                  {t.themeStudio.specimenTitle}
                </h3>
                <p className="mossaico-article-thesis">
                  {t.themeStudio.specimenThesis}
                </p>
              </header>

              <div className="mossaico-article-body">
                <p className="mossaico-block-dropcap">
                  {t.themeStudio.specimenParagraph}
                </p>

                <div className="mossaico-block-divider-ornament" role="separator">
                  <span className="mossaico-block-divider-tessera" />
                  <span className="mossaico-block-divider-tessera" />
                  <span className="mossaico-block-divider-tessera" />
                </div>

                <aside className="mossaico-block-spec-sheet">
                  <h4 className="mossaico-block-spec-title">
                    {t.themeStudio.specimenSpecTitle}
                  </h4>
                  <dl className="mossaico-block-spec-dl">
                    <dt className="mossaico-block-spec-dt">
                      {t.themeStudio.specimenBaseSize}
                    </dt>
                    <dd className="mossaico-block-spec-dd">
                      {tokens.typography.base_font_size} ({t.themeStudio.specimenLeading}{' '}
                      {tokens.typography.line_height_reading})
                    </dd>
                    <dt className="mossaico-block-spec-dt">
                      {t.themeStudio.specimenBorderRadius}
                    </dt>
                    <dd className="mossaico-block-spec-dd">
                      {tokens.graphic_style?.border_radius ?? '14px'}
                    </dd>
                  </dl>
                </aside>
              </div>
            </article>
          </div>
        </div>
      </aside>
    </>
  );
};
