import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { BookOpen, FileOutput, Layers } from 'lucide-react';

export interface AppShellProps {
  publicationTitle?: string;
  issueBadge?: string;
  syncStatus?: 'idle' | 'saving' | 'saved' | 'error';
  rightActions?: React.ReactNode;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({
  publicationTitle = 'Cuadernos Mossaico',
  issueBadge,
  syncStatus = 'idle',
  rightActions,
  children,
}) => {
  const location = useLocation();
  const isIssuePage = location.pathname === '/issue' || location.pathname === '/';
  const isExportPage = location.pathname.startsWith('/issue/export');
  const isWorkshopPage = location.pathname.startsWith('/articles/');

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-slate-200">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              to="/issue"
              className="flex items-center gap-2.5 text-slate-900 hover:text-slate-700 transition-colors"
            >
              <span className="w-7 h-7 rounded bg-slate-900 text-white font-serif font-bold text-sm flex items-center justify-center">
                M
              </span>
              <span className="font-serif font-bold tracking-tight text-lg">Mossaico</span>
            </Link>

            <span className="text-slate-300 select-none">/</span>

            <span className="text-sm font-medium text-slate-700 truncate">
              {publicationTitle}
            </span>

            {issueBadge && (
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-xs font-mono bg-slate-100 text-slate-600 border border-slate-200">
                {issueBadge}
              </span>
            )}
          </div>

          <nav className="flex items-center gap-1" aria-label="Navegación editorial">
            <Link
              to="/issue"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                isIssuePage
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>1. Pauta y Edición</span>
            </Link>

            {isWorkshopPage && (
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-slate-900 text-white">
                <BookOpen className="w-3.5 h-3.5" />
                <span>2. Taller Editorial</span>
              </span>
            )}

            <Link
              to="/issue/export"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                isExportPage
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              <FileOutput className="w-3.5 h-3.5" />
              <span>3. Auditoría y Exportación</span>
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            {syncStatus !== 'idle' && (
              <span
                className={`text-xs font-mono px-2 py-0.5 rounded border ${
                  syncStatus === 'saving'
                    ? 'bg-amber-50 text-amber-700 border-amber-200'
                    : syncStatus === 'saved'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {syncStatus === 'saving'
                  ? 'Guardando...'
                  : syncStatus === 'saved'
                    ? 'Guardado'
                    : 'Error de sincronización'}
              </span>
            )}
            {rightActions}
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
};
