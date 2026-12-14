import React, { useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { MossaicoMonogram, useMagneticButtons } from './MossaicoBrand';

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
  const mainRef = useRef<HTMLElement | null>(null);
  useMagneticButtons(mainRef);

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

  // Sección 9: Navegación en píldoras: la activa con relleno tinta (o papel sobre oscuro); las inactivas sin relleno. Sin efecto magnético.
  const activeNavClass = isDark
    ? 'bg-mos-paper text-mos-ink'
    : 'bg-mos-ink text-mos-paper';

  const inactiveNavClass = isDark
    ? 'bg-transparent text-mos-paper/85 hover:text-mos-paper hover:bg-mos-paper/10'
    : 'bg-transparent text-mos-ink/80 hover:text-mos-ink hover:bg-mos-ink/5';

  return (
    <div
      data-theme={themeMode}
      className={`min-h-screen flex flex-col ${
        isDark ? 'bg-mos-ink text-mos-paper' : 'bg-mos-paper text-mos-ink'
      }`}
    >
      {/* Barra de navegación v2: altura 72 px, fondo del tema, borde inferior 1 px, monograma 32 px */}
      <header
        style={{ minHeight: 'var(--bar-h)', borderBottomColor: 'var(--bar-line)' }}
        className={`no-print sticky top-0 z-30 border-b flex items-center ${
          isDark ? 'bg-mos-ink text-mos-paper' : 'bg-mos-paper text-mos-ink'
        }`}
      >
        <div className="mos-shell-inner w-full py-2 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <Link
              to="/issue"
              className="inline-flex items-center gap-4 min-h-[48px]"
            >
              <MossaicoMonogram size={32} inverted={isDark} />
              <span className="font-display font-black text-[24px] leading-[32px] tracking-tight">
                Mossaico
              </span>
            </Link>

            <span className="mos-meta hidden md:inline-block truncate opacity-75">
              / {publicationTitle}
              {issueNumber !== undefined
                ? ` · Nº ${String(issueNumber).padStart(2, '0')}`
                : ''}
            </span>
          </div>

          <nav className="flex flex-wrap items-center gap-2" aria-label="Navegación de edición">
            <Link
              to="/issue"
              className={`nav-pill ${isIssuePage ? activeNavClass : inactiveNavClass}`}
            >
              <span>01 · Pauta</span>
            </Link>

            {isWorkshopPage && (
              <span
                className={`nav-pill ${activeNavClass}`}
                aria-current="page"
              >
                <span>02 · Taller</span>
              </span>
            )}

            <Link
              to="/issue/export"
              className={`nav-pill ${isExportPage ? activeNavClass : inactiveNavClass}`}
            >
              <span>03 · Auditoría</span>
            </Link>
          </nav>

          {(syncStatus !== 'idle' || rightActions) && (
            <div className="flex items-center gap-4">
              {syncStatus !== 'idle' && (
                <span role="status" className="inline-flex items-center gap-2 mos-meta">
                  <span
                    className={`state-tessera ${
                      syncStatus === 'saving'
                        ? 'state-tessera-draft'
                        : syncStatus === 'saved'
                          ? 'state-tessera-ready'
                          : 'state-tessera-key'
                    }`}
                  />
                  <span>
                    {syncStatus === 'saving'
                      ? 'GUARDANDO'
                      : syncStatus === 'saved'
                        ? 'GUARDADO'
                        : 'ERROR DE GUARDADO'}
                  </span>
                </span>
              )}
              {rightActions}
            </div>
          )}
        </div>
      </header>

      <main ref={mainRef} className="flex-1">
        {children}
      </main>
    </div>
  );
};
