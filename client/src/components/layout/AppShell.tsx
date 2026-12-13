import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MossaicoMonogram } from './MossaicoBrand';

export interface AppShellProps {
  publicationTitle?: string;
  issueNumber?: number;
  themeMode?: 'light' | 'dark';
  syncStatus?: 'idle' | 'saving' | 'saved' | 'error';
  rightActions?: React.ReactNode;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  publicationTitle = 'Cuadernos Mossaico',
  issueNumber,
  themeMode = 'light',
  syncStatus = 'idle',
  rightActions,
  children,
}) => {
  const location = useLocation();
  const isIssuePage = location.pathname === '/issue' || location.pathname === '/';
  const isExportPage = location.pathname.startsWith('/issue/export');
  const isWorkshopPage = location.pathname.startsWith('/articles/');
  const isDark = themeMode === 'dark';

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', themeMode);
    return () => {
      document.documentElement.setAttribute('data-theme', 'light');
    };
  }, [themeMode]);

  const inactivePillClass = isDark
    ? 'border border-mos-paper/70 text-mos-paper hover:border-mos-paper hover:bg-mos-paper/10'
    : 'border border-mos-ink text-mos-ink hover:bg-mos-piedra/50';

  const activePillClass = 'bg-mos-terracota text-white border border-mos-terracota';

  return (
    <div
      data-theme={themeMode}
      className={`min-h-screen flex flex-col ${
        isDark ? 'bg-mos-ink text-mos-paper' : 'bg-mos-paper text-mos-ink'
      }`}
    >
      {/* Barra superior normativa: fondo del tema, borde inferior de 2 px, sin sombras ni cristal */}
      <header
        className={`no-print sticky top-0 z-30 border-b-2 ${
          isDark
            ? 'bg-mos-ink border-mos-paper text-mos-paper'
            : 'bg-mos-paper border-mos-ink text-mos-ink'
        }`}
      >
        <div className="mos-container py-3 flex flex-wrap items-center justify-between gap-4">
          {/* Marca: Monograma 34 px + Wordmark Fraunces 900 + rótulo mono */}
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/issue"
              className="inline-flex items-center gap-3 min-h-[44px] pr-1"
            >
              <MossaicoMonogram size={34} inverted={isDark} />
              <span className="font-display font-black text-2xl tracking-tight leading-none">
                Mossaico
              </span>
            </Link>

            <span className="mos-meta hidden md:inline-block truncate opacity-85">
              / {publicationTitle}
              {issueNumber !== undefined ? ` · Nº ${issueNumber}` : ''}
            </span>
          </div>

          {/* Navegación en píldoras (altura táctil >= 44 px, activa en terracota con texto blanco) */}
          <nav className="flex flex-wrap items-center gap-2" aria-label="Navegación de edición">
            <Link
              to="/issue"
              className={`mos-pill-btn ${isIssuePage ? activePillClass : inactivePillClass}`}
            >
              <span>01 · Pauta</span>
            </Link>

            {isWorkshopPage && (
              <span className={`mos-pill-btn ${activePillClass}`} aria-current="page">
                <span>02 · Taller</span>
              </span>
            )}

            <Link
              to="/issue/export"
              className={`mos-pill-btn ${isExportPage ? activePillClass : inactivePillClass}`}
            >
              <span>03 · Auditoría</span>
            </Link>
          </nav>

          {/* Estado de persistencia y acciones contextuales */}
          {(syncStatus !== 'idle' || rightActions) && (
            <div className="flex items-center gap-2">
              {syncStatus !== 'idle' && (
                <span
                  role="status"
                  className={`mos-meta px-3 py-2 rounded-full ${
                    syncStatus === 'saving'
                      ? 'bg-mos-ambar text-mos-ink'
                      : syncStatus === 'saved'
                        ? 'bg-mos-verde text-white'
                        : 'bg-mos-terracota text-white'
                  }`}
                >
                  {syncStatus === 'saving'
                    ? 'GUARDANDO · DRAFT'
                    : syncStatus === 'saved'
                      ? 'SINCRONIZADO'
                      : 'FALLO DE GUARDADO'}
                </span>
              )}
              {rightActions}
            </div>
          )}
        </div>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
};
