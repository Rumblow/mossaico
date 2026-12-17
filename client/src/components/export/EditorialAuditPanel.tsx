import React from 'react';
import { Link } from 'react-router-dom';
import { Download, FileJson, Printer } from 'lucide-react';
import {
  getStoredLocale,
  Locale,
  TRANSLATIONS,
  useI18n,
} from '../../i18n/I18nContext';
import {
  parseGalleryContent,
  parseImageBlockContent,
} from '../../renderer/blockRenderer';
import { EditorialAuditFinding, IssueExportTree } from '../../types';
import { MagneticPillButton } from '../layout/MossaicoBrand';
import { resolveIssueCoverConfig } from './EditionMosaicCover';

export function runEditorialAudit(
  tree: IssueExportTree,
  locale: Locale = getStoredLocale()
): EditorialAuditFinding[] {
  const f = TRANSLATIONS[locale].export.findings;
  const findings: EditorialAuditFinding[] = [];
  const readyArticles = tree.articles.filter((a) => a.status === 'ready');

  if (readyArticles.length === 0) {
    findings.push({
      severity: 'error',
      message: f.noReady,
    });
  }

  const cover = resolveIssueCoverConfig(tree.issue, tree.articles);
  if (
    cover.layout !== 'minimal_typographic' &&
    cover.cover_image.src.trim() &&
    (!cover.cover_image.alt.trim() || !cover.cover_image.credit.trim())
  ) {
    findings.push({
      severity: 'warning',
      message: f.coverMissingMeta,
    });
  }

  for (const article of tree.articles) {
    if (article.status !== 'ready') {
      findings.push({
        severity: 'info',
        articleId: article.id,
        articleTitle: article.title,
        message: article.status === 'draft' ? f.excludedDraft : f.excludedIdea,
      });
    }

    if (!article.thesis || !article.thesis.trim()) {
      findings.push({
        severity: article.status === 'ready' ? 'warning' : 'info',
        articleId: article.id,
        articleTitle: article.title,
        message: f.missingThesis,
      });
    }

    const nonEmptyBlocks = article.blocks.filter(
      (b) => b.block_type === 'divider' || b.content.trim().length > 0
    );
    if (nonEmptyBlocks.length === 0) {
      findings.push({
        severity: article.status === 'ready' ? 'error' : 'warning',
        articleId: article.id,
        articleTitle: article.title,
        message: f.emptyBlocks,
      });
    }

    for (const block of article.blocks) {
      if (block.block_type === 'image') {
        const img = parseImageBlockContent(block.content);
        if (!img.src.trim()) {
          findings.push({
            severity: 'error',
            articleId: article.id,
            articleTitle: article.title,
            message: f.imageNoSrc,
          });
        } else if (!img.alt.trim() || !img.credit.trim()) {
          findings.push({
            severity: 'warning',
            articleId: article.id,
            articleTitle: article.title,
            message: f.imageMissingMeta,
          });
        }
      } else if (block.block_type === 'gallery') {
        const gal = parseGalleryContent(block.content);
        if (gal.items.every((it) => !it.src.trim())) {
          findings.push({
            severity: 'warning',
            articleId: article.id,
            articleTitle: article.title,
            message: f.galleryEmpty,
          });
        }
      }
    }
  }

  return findings;
}

export interface EditorialAuditPanelProps {
  tree: IssueExportTree;
  onlyReady: boolean;
  onToggleOnlyReady: (next: boolean) => void;
  onDownloadHtml: () => void;
  onDownloadJson: () => void;
  onPrintPdf: () => void;
}

export const EditorialAuditPanel: React.FC<EditorialAuditPanelProps> = ({
  tree,
  onlyReady,
  onToggleOnlyReady,
  onDownloadHtml,
  onDownloadJson,
  onPrintPdf,
}) => {
  const { locale, t, localizeText } = useI18n();
  const findings = runEditorialAudit(tree, locale);
  const readyCount = tree.articles.filter((a) => a.status === 'ready').length;

  return (
    <>
      <section
        style={{ gridColumn: 'span 8', gridRow: 'span 2' }}
        className="no-print module module-lg gap-6"
      >
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div className="space-y-1">
            <span className="mos-meta text-mos-ink/50 block">
              {t.export.auditPrefix} · {readyCount} {t.export.ofLabel}{' '}
              {tree.articles.length} {t.export.readyUpper}
            </span>
            <h2 className="type-section text-mos-ink">{t.export.headline}</h2>
          </div>
          <span className="mos-meta text-mos-ink/45">
            {t.export.themePrefix} {localizeText(tree.theme.name)}
          </span>
        </div>

        <div className="divide-y divide-mos-line/70 my-auto">
          {findings.length === 0 ? (
            <div className="py-3 flex items-center gap-3">
              <span className="state-tessera state-tessera-ready" aria-hidden="true" />
              <p className="text-[14.5px] text-mos-ink/80">
                {t.export.allPassed}
              </p>
            </div>
          ) : (
            findings.map((finding, idx) => (
              <div
                key={idx}
                className="py-2.5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`state-tessera ${
                      finding.severity === 'error'
                        ? 'state-tessera-key'
                        : 'state-tessera-draft'
                    }`}
                    aria-hidden="true"
                  />
                  <p className="text-[14px] text-mos-ink/85">
                    {finding.articleTitle && (
                      <strong className="font-medium text-mos-ink">
                        {finding.articleTitle} ·{' '}
                      </strong>
                    )}
                    <span className="text-mos-ink/70">{finding.message}</span>
                  </p>
                </div>

                {finding.articleId && (
                  <Link
                    to={`/articles/${finding.articleId}/edit`}
                    className="btn-tertiary shrink-0"
                  >
                    {t.export.fixAction}
                  </Link>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      <aside
        style={{ gridColumn: 'span 4', gridRow: 'span 2' }}
        className="no-print module gap-6"
      >
        <div className="space-y-1">
          <span className="mos-meta text-mos-ink/50">
            {t.export.outputKicker}
          </span>
          <h2 className="type-module text-mos-ink">{t.export.exportHeading}</h2>
        </div>

        <div className="space-y-2.5 my-auto">
          <MagneticPillButton
            type="button"
            variant="primary"
            onClick={onDownloadHtml}
            className="w-full"
          >
            <Download className="w-4 h-4" />
            <span>{t.export.downloadHtml}</span>
          </MagneticPillButton>

          <div className="grid grid-cols-2 gap-2.5">
            <MagneticPillButton
              type="button"
              variant="secondary"
              onClick={onPrintPdf}
              className="w-full !px-3"
            >
              <Printer className="w-4 h-4" />
              <span>PDF</span>
            </MagneticPillButton>

            <MagneticPillButton
              type="button"
              variant="secondary"
              onClick={onDownloadJson}
              className="w-full !px-3"
            >
              <FileJson className="w-4 h-4" />
              <span>JSON</span>
            </MagneticPillButton>
          </div>
        </div>

        <label className="flex items-center gap-2.5 text-[13.5px] text-mos-ink/75 cursor-pointer">
          <input
            type="checkbox"
            checked={onlyReady}
            onChange={(e) => onToggleOnlyReady(e.target.checked)}
            className="w-4 h-4 accent-[#C2562E]"
          />
          <span>{t.export.onlyReadyToggle}</span>
        </label>
      </aside>
    </>
  );
};
