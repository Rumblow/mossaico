import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { mossaicoApi } from '../api/mossaicoApi';
import { AppShell } from '../components/layout/AppShell';
import {
  MagneticPillButton,
  MagneticPillLink,
} from '../components/layout/MossaicoBrand';
import { BlockEditorList } from '../components/workshop/BlockEditorList';
import { LiveEditorialPreview } from '../components/workshop/LiveEditorialPreview';
import { SynthesisPanel } from '../components/workshop/SynthesisPanel';
import { useI18n } from '../i18n/I18nContext';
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
  const { t } = useI18n();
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
  const pendingArticlePayloadRef = useRef<{
    articleId: string;
    title: string;
    thesis: string;
  } | null>(null);
  const pendingBlockPayloadsRef = useRef<Record<string, string>>({});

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
      // Volcar inmediatamente cualquier edición o imagen pendiente si el usuario cambia de pantalla antes del debounce
      if (articleTimerRef.current) {
        window.clearTimeout(articleTimerRef.current);
        articleTimerRef.current = null;
      }
      if (pendingArticlePayloadRef.current) {
        const p = pendingArticlePayloadRef.current;
        pendingArticlePayloadRef.current = null;
        void mossaicoApi.updateArticle(p.articleId, {
          title: p.title,
          thesis: p.thesis,
        });
      }

      Object.values(blockTimersRef.current).forEach((timerId) =>
        window.clearTimeout(timerId)
      );
      blockTimersRef.current = {};

      const pendingBlocks = pendingBlockPayloadsRef.current;
      pendingBlockPayloadsRef.current = {};
      Object.entries(pendingBlocks).forEach(([blkId, content]) => {
        void mossaicoApi.updateBlock(blkId, { content });
      });
    };
  }, [loadWorkshop]);

  const scheduleArticleSave = (nextTitle: string, nextThesis: string) => {
    if (!id) return;
    setSyncStatus('saving');
    const cleanTitle = nextTitle.trim() || 'Pieza sin título';
    pendingArticlePayloadRef.current = {
      articleId: id,
      title: cleanTitle,
      thesis: nextThesis,
    };

    if (articleTimerRef.current) {
      window.clearTimeout(articleTimerRef.current);
    }
    articleTimerRef.current = window.setTimeout(async () => {
      pendingArticlePayloadRef.current = null;
      try {
        await mossaicoApi.updateArticle(id, {
          title: cleanTitle,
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

  const handleLocalChangeBlockContent = (
    blockId: string,
    nextContent: string,
    immediate = false
  ) => {
    setBlocks((prev) =>
      prev.map((b) => (b.id === blockId ? { ...b, content: nextContent } : b))
    );
    setSyncStatus('saving');

    if (blockTimersRef.current[blockId]) {
      window.clearTimeout(blockTimersRef.current[blockId]);
      delete blockTimersRef.current[blockId];
    }

    if (immediate) {
      delete pendingBlockPayloadsRef.current[blockId];
      void mossaicoApi
        .updateBlock(blockId, { content: nextContent })
        .then(() => setSyncStatus('saved'))
        .catch(() => setSyncStatus('error'));
      return;
    }

    pendingBlockPayloadsRef.current[blockId] = nextContent;
    blockTimersRef.current[blockId] = window.setTimeout(async () => {
      delete pendingBlockPayloadsRef.current[blockId];
      delete blockTimersRef.current[blockId];
      try {
        await mossaicoApi.updateBlock(blockId, { content: nextContent });
        setSyncStatus('saved');
      } catch {
        setSyncStatus('error');
      }
    }, 550);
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
            <p className="mos-meta text-mos-ink/50">{t.workshop.loading}</p>
          </div>
        ) : error || !workshop ? (
          <div
            style={{ gridColumn: 'span 12' }}
            className="module flex-row items-center gap-4"
          >
            <span className="state-tessera state-tessera-draft" aria-hidden="true" />
            <p className="text-[14px]">{error || t.workshop.unavailable}</p>
          </div>
        ) : (
          <>
            <header
              style={{ gridColumn: 'span 12' }}
              className="module !py-5 !px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4 flex-1 min-w-0">
                <Link to="/issue" className="btn-tertiary shrink-0">
                  <ArrowLeft className="w-4 h-4" />
                  <span>{t.workshop.backToPlanning}</span>
                </Link>

                <span className="text-mos-line select-none">|</span>

                <label htmlFor="workshop-title-input" className="sr-only">
                  {t.workshop.titlePlaceholder}
                </label>
                <input
                  id="workshop-title-input"
                  type="text"
                  value={title}
                  onChange={(e) => handleTitleChange(e.target.value)}
                  placeholder={t.workshop.titlePlaceholder}
                  className="w-full bg-transparent font-display font-semibold text-[clamp(20px,2.2vw,28px)] leading-tight text-mos-ink focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <div className="inline-flex items-center gap-2 px-3 h-11 rounded-lg bg-mos-paper border border-mos-line">
                  <span
                    className={`state-tessera ${STATE_TESSERA_CLASS[status]}`}
                    aria-hidden="true"
                  />
                  <label htmlFor="workshop-status-select" className="sr-only">
                    {t.planning.fieldStatus}
                  </label>
                  <select
                    id="workshop-status-select"
                    value={status}
                    onChange={(e) =>
                      handleStatusChange(e.target.value as ArticleStatus)
                    }
                    className="bg-transparent text-[13.5px] font-medium text-mos-ink cursor-pointer focus:outline-none"
                  >
                    <option value="idea">{t.planning.articleStatus.idea}</option>
                    <option value="draft">{t.planning.articleStatus.draft}</option>
                    <option value="ready">{t.planning.articleStatus.ready}</option>
                  </select>
                </div>

                {status !== 'ready' ? (
                  <MagneticPillButton
                    type="button"
                    variant="primary"
                    onClick={() => handleStatusChange('ready')}
                  >
                    <Check className="w-4 h-4" />
                    <span>{t.workshop.approveReady}</span>
                  </MagneticPillButton>
                ) : (
                  <MagneticPillLink to="/issue/export" variant="primary">
                    <span>{t.workshop.goToAudit}</span>
                    <ArrowRight className="w-4 h-4" />
                  </MagneticPillLink>
                )}
              </div>
            </header>

            <div style={{ gridColumn: 'span 3' }} className="flex flex-col">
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

            <div style={{ gridColumn: 'span 4' }} className="flex flex-col">
              <BlockEditorList
                blocks={blocks}
                onLocalChangeContent={handleLocalChangeBlockContent}
                onChangeBlockType={handleChangeBlockType}
                onMoveBlock={handleMoveBlock}
                onDeleteBlock={handleDeleteBlock}
                onAddBlock={handleAddBlock}
              />
            </div>

            <div style={{ gridColumn: 'span 5' }} className="flex flex-col">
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
