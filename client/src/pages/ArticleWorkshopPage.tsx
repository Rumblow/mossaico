import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { mossaicoApi } from '../api/mossaicoApi';
import { AppShell } from '../components/layout/AppShell';
import {
  EditorialHeadline,
  MagneticPillButton,
  MagneticPillLink,
} from '../components/layout/MossaicoBrand';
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

const STATE_TESSERA_CLASS: Record<ArticleStatus, string> = {
  idea: 'state-tessera-idea',
  draft: 'state-tessera-draft',
  ready: 'state-tessera-ready',
};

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

  return (
    <AppShell
      publicationTitle={workshop?.publication.title}
      issueNumber={workshop?.issue.issue_number}
      themeMode="light"
      syncStatus={syncStatus}
    >
      <div className="bento-auto">
        {loading ? (
          <div
            style={{ gridColumn: 'span 12' }}
            className="module-empty p-12 items-center justify-center text-center"
          >
            <p className="mos-meta">ABRIENDO TALLER DE COMPOSICIÓN...</p>
          </div>
        ) : error || !workshop ? (
          <div
            style={{ gridColumn: 'span 12' }}
            className="module flex-row items-center gap-4"
          >
            <span className="state-tessera state-tessera-draft" aria-hidden="true" />
            <p className="text-[14px] leading-[24px]">
              {error || 'Pieza no disponible.'}
            </p>
          </div>
        ) : (
          <>
            {/* Cabecera Bento del Taller (12 columnas): contiene el único Titular Display N1 y la única acción primaria de la vista */}
            <header
              style={{ gridColumn: 'span 12' }}
              className="module module-lg gap-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-4">
                <Link to="/issue" className="btn-tertiary !px-0">
                  <ArrowLeft className="w-4 h-4" />
                  <span>Volver a pauta</span>
                </Link>

                <div className="flex flex-wrap items-center gap-4">
                  <div className="inline-flex items-center gap-2">
                    <span
                      className={`state-tessera ${STATE_TESSERA_CLASS[status]}`}
                      aria-hidden="true"
                    />
                    <label htmlFor="workshop-status-select" className="mos-meta">
                      ESTADO:
                    </label>
                    <select
                      id="workshop-status-select"
                      value={status}
                      onChange={(e) =>
                        handleStatusChange(e.target.value as ArticleStatus)
                      }
                      className="mos-field !w-auto !py-0 font-mono !text-[12px] uppercase tracking-wider"
                    >
                      <option value="idea">IDEA</option>
                      <option value="draft">DRAFT</option>
                      <option value="ready">READY</option>
                    </select>
                  </div>

                  {/* Única acción primaria terracota en el Taller */}
                  {status !== 'ready' ? (
                    <MagneticPillButton
                      type="button"
                      variant="primary"
                      onClick={() => handleStatusChange('ready')}
                    >
                      <Check className="w-4 h-4" />
                      <span>Aprobar como listo</span>
                    </MagneticPillButton>
                  ) : (
                    <MagneticPillLink to="/issue/export" variant="primary">
                      <span>Exportar edición</span>
                      <ArrowRight className="w-4 h-4" />
                    </MagneticPillLink>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <EditorialHeadline
                  as="h1"
                  text={title}
                  className="type-display text-mos-ink"
                />

                <div className="max-w-2xl space-y-2">
                  <label
                    htmlFor="workshop-title-input"
                    className="mos-meta block text-mos-ink/75"
                  >
                    EDITAR TITULAR DE LA PIEZA
                  </label>
                  <input
                    id="workshop-title-input"
                    type="text"
                    value={title}
                    onChange={(e) => handleTitleChange(e.target.value)}
                    placeholder="Titular de la pieza..."
                    className="mos-field"
                  />
                </div>
              </div>
            </header>

            {/* Tres módulos Bento alineados sin huecos: Síntesis (3) + Bloques (4) + Galerada (5) = 12 columnas */}
            <div style={{ gridColumn: 'span 3' }}>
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

            <div style={{ gridColumn: 'span 4' }}>
              <BlockEditorList
                blocks={blocks}
                onLocalChangeContent={handleLocalChangeBlockContent}
                onChangeBlockType={handleChangeBlockType}
                onMoveBlock={handleMoveBlock}
                onDeleteBlock={handleDeleteBlock}
                onAddBlock={handleAddBlock}
              />
            </div>

            <div style={{ gridColumn: 'span 5' }}>
              <LiveEditorialPreview
                publicationTitle={workshop.publication.title}
                issueNumber={workshop.issue.issue_number}
                articleTitle={title}
                articleThesis={thesis}
                blocks={blocks}
                theme={workshop.theme}
              />
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
};
