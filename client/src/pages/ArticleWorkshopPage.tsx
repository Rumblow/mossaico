import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check } from 'lucide-react';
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

  const selectStateStyle =
    status === 'ready'
      ? 'bg-mos-verde text-white border-mos-ink'
      : status === 'draft'
        ? 'bg-mos-ambar text-mos-ink border-mos-ink'
        : 'bg-mos-piedra text-mos-ink border-mos-ink';

  return (
    <AppShell
      publicationTitle={workshop?.publication.title}
      issueNumber={workshop?.issue.issue_number}
      themeMode="light"
      syncStatus={syncStatus}
    >
      {loading ? (
        <div className="mos-container py-12">
          <div className="mos-tile-empty p-12 text-center">
            <p className="mos-meta">ABRIENDO TALLER DE COMPOSICIÓN...</p>
          </div>
        </div>
      ) : error || !workshop ? (
        <div className="mos-container py-12">
          <div className="rounded-tile bg-mos-ambar text-mos-ink border-2 border-mos-ink p-5">
            <span className="mos-meta block mb-1">AVISO DE TALLER</span>
            <p className="font-semibold">{error || 'Pieza no disponible.'}</p>
          </div>
        </div>
      ) : (
        <div className="flex flex-col lg:h-[calc(100vh-70px)]">
          {/* Subcabecera normativa del Taller */}
          <div className="bg-mos-paper border-b-2 border-mos-ink px-4 sm:px-8 py-3 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 flex-1 min-w-[260px]">
              <Link to="/issue" className="mos-pill-btn mos-pill-paper !px-4 shrink-0">
                <ArrowLeft className="w-4 h-4" />
                <span>Pauta</span>
              </Link>

              <label htmlFor="workshop-title-input" className="sr-only">
                Titular de la pieza
              </label>
              <input
                id="workshop-title-input"
                type="text"
                value={title}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Titular de la pieza..."
                className="w-full min-h-[44px] bg-transparent font-display font-black text-[clamp(22px,2.5vw,32px)] leading-tight tracking-[-0.02em] text-mos-ink px-2"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <label htmlFor="workshop-status-select" className="mos-meta">
                ESTADO:
              </label>
              <select
                id="workshop-status-select"
                value={status}
                onChange={(e) => handleStatusChange(e.target.value as ArticleStatus)}
                className={`min-h-[44px] px-4 rounded-full border-2 font-mono text-[12px] uppercase tracking-wider font-medium cursor-pointer ${selectStateStyle}`}
              >
                <option value="idea" className="bg-mos-paper text-mos-ink">
                  IDEA
                </option>
                <option value="draft" className="bg-mos-paper text-mos-ink">
                  BORRADOR · DRAFT
                </option>
                <option value="ready" className="bg-mos-paper text-mos-ink">
                  LISTO · READY
                </option>
              </select>

              {status !== 'ready' && (
                <button
                  type="button"
                  onClick={() => handleStatusChange('ready')}
                  className="mos-pill-btn mos-pill-primary"
                >
                  <Check className="w-4 h-4" />
                  <span>Aprobar como listo</span>
                </button>
              )}
            </div>
          </div>

          {/* Mesa tripartita del Taller: Síntesis | Bloques | Galerada */}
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

            <div className="lg:col-span-4 h-full overflow-y-auto p-5 bg-mos-paper border-r-2 border-mos-ink">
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
