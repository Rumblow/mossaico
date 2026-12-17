import React, { useEffect, useState } from 'react';
import { Check, Star } from 'lucide-react';
import {
  Article,
  Issue,
  IssueCoverConfig,
  IssueCoverLayout,
  Publication,
  Theme,
} from '../../types';
import {
  EditionMosaicCover,
  resolveIssueCoverConfig,
} from '../export/EditionMosaicCover';
import { MagneticPillButton } from '../layout/MossaicoBrand';

export interface IssueCoverStudioProps {
  issue: Issue;
  publication: Publication;
  theme: Theme;
  articles: Article[];
  onSaveCover: (nextCover: IssueCoverConfig) => Promise<void>;
}

const LAYOUT_OPTIONS: Array<{
  id: IssueCoverLayout;
  title: string;
  desc: string;
}> = [
  {
    id: 'classic_vertical',
    title: 'Clásica vertical',
    desc: 'Cabecera editorial, imagen enmarcada y sumario de destacados.',
  },
  {
    id: 'bleed_image',
    title: 'Imagen a sangre',
    desc: 'Fondo visual completo con velo oscuro y tipografía superpuesta.',
  },
  {
    id: 'minimal_typographic',
    title: 'Tipográfica minimalista',
    desc: 'Composición pura centrada en la jerarquía de tipos sin imagen.',
  },
];

export const IssueCoverStudio: React.FC<IssueCoverStudioProps> = ({
  issue,
  publication,
  theme,
  articles,
  onSaveCover,
}) => {
  const [draft, setDraft] = useState<IssueCoverConfig>(() =>
    resolveIssueCoverConfig(issue, articles)
  );
  const [saving, setSaving] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  useEffect(() => {
    setDraft(resolveIssueCoverConfig(issue, articles));
  }, [issue, articles]);

  const toggleFeaturedArticle = (articleId: string) => {
    setDraft((prev) => {
      const exists = prev.featured_article_ids.includes(articleId);
      const nextIds = exists
        ? prev.featured_article_ids.filter((id) => id !== articleId)
        : [...prev.featured_article_ids, articleId];
      return { ...prev, featured_article_ids: nextIds };
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedToast(false);
    try {
      await onSaveCover(draft);
      setSavedToast(true);
      window.setTimeout(() => setSavedToast(false), 2500);
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      {/* Controles de Portada Estructurada (5 columnas) */}
      <form
        onSubmit={handleSubmit}
        style={{ gridColumn: 'span 5' }}
        className="module !justify-start gap-6"
      >
        <div className="flex items-center justify-between">
          <div>
            <span className="mos-meta text-mos-ink/50 block">PRIMERA PÁGINA</span>
            <h2 className="type-module text-mos-ink">Portada de la edición</h2>
          </div>

          {savedToast && (
            <span className="mos-meta text-mos-verde">Guardada</span>
          )}
        </div>

        {/* Selector de las 3 composiciones cerradas */}
        <div className="space-y-2">
          <span className="mos-meta text-mos-ink/55 block">COMPOSICIÓN</span>
          <div className="grid grid-cols-1 gap-2">
            {LAYOUT_OPTIONS.map((opt) => {
              const active = draft.layout === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDraft((p) => ({ ...p, layout: opt.id }))}
                  className={`text-left px-4 py-3 rounded-xl border transition-colors cursor-pointer ${
                    active
                      ? 'bg-mos-ink text-mos-paper border-mos-ink'
                      : 'bg-mos-paper/60 text-mos-ink border-mos-line hover:border-mos-ink/40'
                  }`}
                >
                  <div className="font-semibold text-[14px]">{opt.title}</div>
                  <div
                    className={`text-[12.5px] leading-[18px] mt-0.5 ${
                      active ? 'text-mos-paper/75' : 'text-mos-ink/65'
                    }`}
                  >
                    {opt.desc}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Textos de portada */}
        <div className="space-y-3">
          <div className="space-y-1">
            <label
              htmlFor="cover-issue-label"
              className="block text-[13px] font-medium text-mos-ink/70"
            >
              Rótulo de número / fecha
            </label>
            <input
              id="cover-issue-label"
              type="text"
              value={draft.issue_label}
              onChange={(e) =>
                setDraft((p) => ({ ...p, issue_label: e.target.value }))
              }
              placeholder="Ej. Año I · N.º 01"
              className="mos-field font-mono !text-[13px]"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="cover-title"
              className="block text-[13px] font-medium text-mos-ink/70"
            >
              Título principal en portada
            </label>
            <input
              id="cover-title"
              type="text"
              value={draft.title}
              onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
              required
              className="mos-field"
            />
          </div>

          <div className="space-y-1">
            <label
              htmlFor="cover-subtitle"
              className="block text-[13px] font-medium text-mos-ink/70"
            >
              Subtítulo o lema de la edición
            </label>
            <textarea
              id="cover-subtitle"
              rows={2}
              value={draft.subtitle}
              onChange={(e) =>
                setDraft((p) => ({ ...p, subtitle: e.target.value }))
              }
              placeholder="Lema editorial del número..."
              className="mos-field resize-y"
            />
          </div>
        </div>

        {/* Imagen de portada (oculta si la composición es puramente tipográfica) */}
        {draft.layout !== 'minimal_typographic' && (
          <div className="space-y-2.5 pt-2 border-t border-mos-line/70">
            <span className="mos-meta text-mos-ink/55 block">IMAGEN DE PORTADA</span>
            <input
              type="text"
              value={draft.cover_image.src}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  cover_image: { ...p.cover_image, src: e.target.value },
                }))
              }
              placeholder="URL o Data URI de imagen..."
              className="mos-field font-mono !text-[12px]"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <input
                type="text"
                value={draft.cover_image.alt}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    cover_image: { ...p.cover_image, alt: e.target.value },
                  }))
                }
                placeholder="Descripción (alt)..."
                className="mos-field"
              />
              <input
                type="text"
                value={draft.cover_image.credit}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    cover_image: { ...p.cover_image, credit: e.target.value },
                  }))
                }
                placeholder="Crédito..."
                className="mos-field"
              />
            </div>
          </div>
        )}

        {/* Destacados automáticos del sumario */}
        <div className="space-y-2 pt-2 border-t border-mos-line/70">
          <span className="mos-meta text-mos-ink/55 block">
            DESTACADOS EN PORTADA ({draft.featured_article_ids.length})
          </span>
          {articles.length === 0 ? (
            <p className="text-[13px] text-mos-ink/55">
              Crea piezas en el Sumario para destacarlas aquí.
            </p>
          ) : (
            <div className="space-y-1.5">
              {articles.map((art) => {
                const isFeatured = draft.featured_article_ids.includes(art.id);
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => toggleFeaturedArticle(art.id)}
                    className={`w-full px-3 py-2 rounded-lg border text-left flex items-center justify-between gap-2 text-[13.5px] cursor-pointer transition-colors ${
                      isFeatured
                        ? 'bg-mos-paper border-mos-terracota/60 text-mos-ink font-medium'
                        : 'bg-mos-surface border-mos-line text-mos-ink/70 hover:border-mos-ink/30'
                    }`}
                  >
                    <span className="truncate">{art.title}</span>
                    <Star
                      className={`w-4 h-4 shrink-0 ${
                        isFeatured
                          ? 'fill-mos-terracota text-mos-terracota'
                          : 'text-mos-ink/30'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        <div className="pt-2 flex justify-end">
          <MagneticPillButton type="submit" variant="primary" disabled={saving}>
            <Check className="w-4 h-4" />
            <span>{saving ? 'Guardando portada...' : 'Guardar portada'}</span>
          </MagneticPillButton>
        </div>
      </form>

      {/* Vista previa en vivo de la portada con el tema activo (7 columnas) */}
      <section
        style={{ gridColumn: 'span 7' }}
        className="module !justify-start gap-4"
      >
        <div className="flex items-center justify-between">
          <span className="mos-meta text-mos-ink/50">
            VISTA PREVIA DE PORTADA · SALTO DE PÁGINA AUTOMÁTICO EN PDF
          </span>
          <span className="mos-meta text-mos-ink/45">{theme.name}</span>
        </div>

        <EditionMosaicCover
          publication={publication}
          issue={issue}
          articles={articles}
          coverOverride={draft}
          theme={theme}
          className="!mb-0"
        />
      </section>
    </>
  );
};
