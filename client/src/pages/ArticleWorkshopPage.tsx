import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { mossaicoApi } from '../api/mossaicoApi';
import { AppShell } from '../components/layout/AppShell';
import { BlockEditorList } from '../components/workshop/BlockEditorList';
import { LiveEditorialPreview } from '../components/workshop/LiveEditorialPreview';
import { SynthesisPanel } from '../components/workshop/SynthesisPanel';
import { injectThemeTokens } from '../renderer/themeTokens';
import {
  ArticleStatus,
  ArticleWorkshopResponse,
  Block,
  BlockType,
  SourceNote,
} from '../types';

export const ArticleWorkshopPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [workshop, setWorkshop] = useState<ArticleWorkshopResponse | null>(null);
  const [title, setTitle] = useState('');
  const [thesis, setThesis] = useState('');
  const [status, setStatus] = useState<ArticleStatus>('idea');
  const [blocks, setBlocks] = useState<Block[]>([]);
  const [notes, setNotes] = useState<SourceNote[]>([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');

  const articleTimerRef = useRef<number | null>(null);
  const blockTimersRef = useRef<Record<string, number>>({});

  const loadWorkshop = useCallback(async () => {
    if (!id) return;
    try {
      setLoading(true);
      setError(null);
      const data = await mossaicoApi.getArticleWorkshop(id);
      setWorkshop(data);
      setTitle(data.article.title);
      setThesis(data.article.thesis ?? '');
      setStatus(data.article.status);
      setBlocks(data.blocks);
      setNotes(data.source_notes);
      injectThemeTokens(data.theme);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadWorkshop();
    return () => {
      if (articleTimerRef.current) window.clearTimeout(articleTimerRef.current);
      Object.values(blockTimersRef.current).forEach((t) => window.clearTimeout(t));
    };
  }, [loadWorkshop]);

  // Autoguardado con debounce (< 700ms, cumpliendo ventana < 3s RNF-07) para título y tesis
  const scheduleArticleSave = (nextTitle: string, nextThesis: string) => {
    if (!id) return;
    setSyncStatus('saving');
    if (articleTimerRef.current) {
      window.clearTimeout(articleTimerRef.current);
    }
    articleTimerRef.current = window.setTimeout(async () => {
      try {
        await mossaicoApi.updateArticle(id, {
          title: nextTitle.trim() || 'Pieza sin título',
          thesis: nextThesis,
        });
        setSyncStatus('saved');
      } catch {
        setSyncStatus('error');
      }
    }, 650);
  };

  const handleTitleChange = (nextTitle: string) => {
    setTitle(nextTitle);
    scheduleArticleSave(nextTitle, thesis);
  };

  const handleThesisChange = (nextThesis: string) => {
    setThesis(nextThesis);
    scheduleArticleSave(title, nextThesis);
  };

  const handleStatusChange = async (nextStatus: ArticleStatus) => {
    if (!id) return;
    setStatus(nextStatus);
    setSyncStatus('saving');
    try {
      await mossaicoApi.updateArticle(id, { status: nextStatus });
      setSyncStatus('saved');
    } catch {
      setSyncStatus('error');
    }
  };

  // Edición reactiva inmediata (< 16ms en preview) + autoguardado con debounce por bloque
  const handleLocalChangeBlockContent = (blockId: string, nextContent: string) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === blockId ? { ...b, content: nextContent } : b))
    );
    setSyncStatus('saving');

    if (blockTimersRef.current[blockId]) {
      window.clearTimeout(blockTimersRef.current[blockId]);
    }

    blockTimersRef.current[blockId] = window.setTimeout(async () => {
      try {
        await mossaicoApi.updateBlock(blockId, { content: nextContent });
        setSyncStatus('saved');
      } catch {
        setSyncStatus('error');
      }
    }, 600);
  };

  const handleChangeBlockType = async (blockId: string, nextType: BlockType) => {
    setSyncStatus('saving');
    try {
      const updated = await mossaicoApi.updateBlock(blockId, { block_type: nextType });
      setBlocks((prev) => prev.map((b) => (b.id === blockId ? updated : b)));
      setSyncStatus('saved');
    } catch {
      setSyncStatus('error');
    }
  };

  const handleAddBlock = async (blockType: BlockType, afterBlockId?: string) => {
    if (!id) return;
    setSyncStatus('saving');
    try {
      await mossaicoApi.createBlock({
        article_id: id,
        block_type: blockType,
        after_block_id: afterBlockId,
      });
      const refreshed = await mossaicoApi.listBlocks(id);
      setBlocks(refreshed);
      setSyncStatus('saved');
    } catch {
      setSyncStatus('error');
    }
  };

  const handleMoveBlock = async (blockId: string, direction: 'up' | 'down') => {
    setSyncStatus('saving');
    try {
      const refreshed = await mossaicoApi.moveBlock(blockId, direction);
      setBlocks(refreshed);
      setSyncStatus('saved');
    } catch {
      setSyncStatus('error');
    }
  };

  const handleDeleteBlock = async (blockId: string) => {
    if (!id) return;
    setSyncStatus('saving');
    try {
      await mossaicoApi.deleteBlock(blockId);
      const refreshed = await mossaicoApi.listBlocks(id);
      setBlocks(refreshed);
      setSyncStatus('saved');
    } catch {
      setSyncStatus('error');
    }
  };

  const handleAddNote = async (body: string) => {
    if (!id) return;
    const created = await mossaicoApi.createNote({ article_id: id, body });
    setNotes((prev) => [...prev, created]);
  };

  const handleUpdateNote = async (noteId: string, body: string) => {
    const updated = await mossaicoApi.updateNote(noteId, { body });
    setNotes((prev) => prev.map((n) => (n.id === noteId ? updated : n)));
  };

  const handleDeleteNote = async (noteId: string) => {
    await mossaicoApi.deleteNote(noteId);
    setNotes((prev) => prev.filter((n) => n.id !== noteId));
  };

  const handleInsertNoteAsQuote = async (body: string) => {
    if (!id) return;
    setSyncStatus('saving');
    try {
      await mossaicoApi.createBlock({
        article_id: id,
        block_type: 'quote',
        content: body,
      });
      const refreshed = await mossaicoApi.listBlocks(id);
      setBlocks(refreshed);
      setSyncStatus('saved');
    } catch {
      setSyncStatus('error');
    }
  };

  return (
    <AppShell
      publicationTitle={workshop?.publication.title}
      issueBadge={workshop ? `Edición Nº ${workshop.issue.issue_number}` : undefined}
      syncStatus={syncStatus}
    >
      {loading ? (
        <div className="p-10 text-center text-sm text-slate-500">
          Abriendo taller de redacción y síntesis...
        </div>
      ) : error || !workshop ? (
        <div className="max-w-3xl mx-auto p-8">
          <div className="bg-rose-50 border border-rose-200 text-rose-800 rounded-xl p-4 text-sm">
            {error || 'No se encontró la pieza solicitada.'}
          </div>
        </div>
      ) : (
        <div className="flex flex-col h-[calc(100vh-3.5rem)]">
          {/* Subcabecera del artículo: retorno a pauta, título editable y selector de estado */}
          <div className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 min-w-[260px]">
              <Link
                to="/issue"
                className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 hover:text-slate-900 shrink-0"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Pauta</span>
              </Link>
              <span className="text-slate-300">|</span>
              <input
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Título del artículo..."
                className="w-full font-serif text-xl font-bold text-slate-900 focus:outline-none focus:underline decoration-slate-300 underline-offset-4"
              />
            </div>

            <div className="flex items-center gap-2.5">
              <label htmlFor="workshop-status-select" className="text-xs text-slate-500">
                Estado editorial:
              </label>
              <select
                id="workshop-status-select"
                value={status}
                onChange={(e) => handleStatusChange(e.target.value as ArticleStatus)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border focus:outline-none focus:ring-2 focus:ring-slate-900 ${
                  status === 'ready'
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-300'
                    : status === 'draft'
                      ? 'bg-amber-50 text-amber-800 border-amber-300'
                      : 'bg-slate-100 text-slate-700 border-slate-300'
                }`}
              >
                <option value="idea">Idea (idea)</option>
                <option value="draft">Borrador en redacción (draft)</option>
                <option value="ready">Listo para edición (ready)</option>
              </select>
            </div>
          </div>

          {/* Mesa de trabajo tripartita: Síntesis | Editor Modular | Vista Previa en Vivo */}
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 min-h-0 overflow-hidden">
            <div className="lg:col-span-3 h-full overflow-y-auto">
              <SynthesisPanel
                thesis={thesis}
                onChangeThesis={handleThesisChange}
                notes={notes}
                onAddNote={handleAddNote}
                onUpdateNote={handleUpdateNote}
                onDeleteNote={handleDeleteNote}
                onInsertNoteAsQuote={handleInsertNoteAsQuote}
              />
            </div>

            <div className="lg:col-span-4 h-full overflow-y-auto p-4 sm:p-5 bg-slate-50 border-r border-slate-200">
              <BlockEditorList
                blocks={blocks}
                onLocalChangeContent={handleLocalChangeBlockContent}
                onChangeBlockType={handleChangeBlockType}
                onMoveBlock={handleMoveBlock}
                onDeleteBlock={handleDeleteBlock}
                onAddBlock={handleAddBlock}
              />
            </div>

            <div className="lg:col-span-5 h-full overflow-hidden">
              <LiveEditorialPreview
                publicationTitle={workshop.publication.title}
                issueNumber={workshop.issue.issue_number}
                articleTitle={title}
                articleThesis={thesis}
                blocks={blocks}
                theme={workshop.theme}
              />
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
};
