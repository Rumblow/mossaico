import React, { useEffect, useRef } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  formatPublicationIssueLabel,
  LanguageSwitcher,
  useI18n,
} from '../../i18n/I18nContext';
import { MossaicoMonogram, useMagneticButtons } from './MossaicoBrand';

export interface AppShellProps {
  publicationTitle?: string;
  issueNumber?: number;
  defaultArticleId?: string;
  themeMode?: 'light' | 'dark';
  syncStatus?: 'idle' | 'saving' | 'saved' | 'error';
  rightActions?: React.ReactNode;
  children: React.ReactNode;
}

const LAST_ARTICLE_STORAGE_KEY = 'mossaico_active_article_id';

export const AppShell: React.FC<AppShellProps> = ({
  publicationTitle,
  issueNumber,
  defaultArticleId,
  themeMode = 'light',
  syncStatus = 'idle',
  rightActions,
  children,
}) => {
  const { locale, t } = useI18n();
  const location = useLocation();
  const params = useParams<{ id?: string }>();
  const mainRef = useRef<HTMLElement | null>(null);
  useMagneticButtons(mainRef);

  const isIssuePage = location.pathname === '/issue';
  const isWorkshopPage = location.pathname.startsWith('/articles/');
  const isExportPage = location.pathname.startsWith('/issue/export');
  const isDark = themeMode === 'dark';

  useEffect(() => {
    const candidateId = params.id || defaultArticleId;
    if (candidateId && typeof window !== 'undefined') {
      window.sessionStorage.setItem(LAST_ARTICLE_STORAGE_KEY, candidateId);
    }
  }, [params.id, defaultArticleId]);

  const storedArticleId =
    typeof window !== 'undefined'
      ? window.sessionStorage.getItem(LAST_ARTICLE_STORAGE_KEY) || undefined
      : undefined;

  const targetWorkshopId = params.id || defaultArticleId || storedArticleId;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeMode);
    return () => {
      document.documentElement.setAttribute('data-theme', 'light');
    };
  }, [themeMode]);

  const stageClass = (active: boolean) => {
    if (isDark) {
      return active
        ? 'mos-stage-cell mos-stage-cell-dark-active'
        : 'mos-stage-cell mos-stage-cell-dark';
    }
    return active
      ? 'mos-stage-cell mos-stage-cell-light-active'
      : 'mos-stage-cell mos-stage-cell-light';
  };

  return (
    <div
      data-theme={themeMode}
      className={`min-h-screen w-full flex flex-col ${
        isDark ? 'bg-mos-ink text-mos-paper' : 'bg-mos-paper text-mos-ink'
      }`}
    >
      <nav aria-label="Navegación principal" className="no-print mos-top-nav">
        <div className="flex items-center gap-4">
          <Link
            to="/"
            title={t.nav.backHomeTitle}
            className="inline-flex items-center gap-3"
          >
            <MossaicoMonogram size={30} inverted={isDark} />
            <span className="font-display font-black text-[22px] leading-[28px] tracking-tight">
              Mossaico
            </span>
          </Link>

          <span className="hidden sm:inline-block opacity-30">/</span>

          <span className="hidden sm:inline-block text-[13.5px] opacity-70">
            {formatPublicationIssueLabel(publicationTitle, issueNumber, locale)}
          </span>

          {syncStatus !== 'idle' && (
            <span
              role="status"
              className="inline-flex items-center gap-2 mos-meta opacity-75 ml-2"
            >
              <span
                className={`state-tessera !w-2 !h-2 ${
                  syncStatus === 'saving'
                    ? 'state-tessera-draft'
                    : syncStatus === 'saved'
                      ? 'state-tessera-ready'
                      : 'state-tessera-key'
                }`}
              />
              <span>
                {syncStatus === 'saving'
                  ? t.nav.saving
                  : syncStatus === 'saved'
                    ? t.nav.saved
                    : t.nav.saveError}
              </span>
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="mos-stage-mosaic" role="menubar">
            <Link
              to="/issue"
              aria-current={isIssuePage ? 'page' : undefined}
              className={stageClass(isIssuePage)}
            >
              <span
                className={`w-2 h-2 rounded-[2px] ${
                  isIssuePage ? 'bg-mos-terracota' : 'bg-mos-piedra'
                }`}
                aria-hidden="true"
              />
              <span>{t.nav.planning}</span>
            </Link>

            {targetWorkshopId ? (
              <Link
                to={`/articles/${targetWorkshopId}/edit`}
                aria-current={isWorkshopPage ? 'page' : undefined}
                className={stageClass(isWorkshopPage)}
              >
                <span
                  className={`w-2 h-2 rounded-[2px] ${
                    isWorkshopPage ? 'bg-mos-terracota' : 'bg-mos-ambar'
                  }`}
                  aria-hidden="true"
                />
                <span>{t.nav.workshop}</span>
              </Link>
            ) : (
              <span className="mos-stage-cell opacity-40 cursor-default">
                <span className="w-2 h-2 rounded-[2px] bg-mos-piedra" aria-hidden="true" />
                <span>{t.nav.workshop}</span>
              </span>
            )}

            <Link
              to="/issue/export"
              aria-current={isExportPage ? 'page' : undefined}
              className={stageClass(isExportPage)}
            >
              <span
                className={`w-2 h-2 rounded-[2px] ${
                  isExportPage ? 'bg-mos-terracota' : 'bg-mos-verde'
                }`}
                aria-hidden="true"
              />
              <span>{t.nav.audit}</span>
            </Link>
          </div>

          <LanguageSwitcher isDark={isDark} />

          {rightActions}
        </div>
      </nav>

      <main ref={mainRef} className="flex-1 flex flex-col w-full">
        {children}
      </main>
    </div>
  );
};
