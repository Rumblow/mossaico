import React, { useState } from 'react';
import {
  Check,
  ChevronDown,
  ChevronRight,
  Edit2,
  Plus,
  Quote,
  Trash2,
  X,
} from 'lucide-react';
import { useI18n } from '../../i18n/I18nContext';
import { SourceNote } from '../../types';
import { MagneticPillButton } from '../layout/MossaicoBrand';

export interface SynthesisPanelProps {
  thesis: string;
  onChangeThesis: (nextThesis: string) => void;
  notes: SourceNote[];
  onAddNote: (body: string) => Promise<void>;
  onUpdateNote: (noteId: string, body: string) => Promise<void>;
  onDeleteNote: (noteId: string) => Promise<void>;
  onInsertNoteAsQuote: (body: string) => Promise<void>;
}

export const SynthesisPanel: React.FC<SynthesisPanelProps> = ({
  thesis,
  onChangeThesis,
  notes,
  onAddNote,
  onUpdateNote,
  onDeleteNote,
  onInsertNoteAsQuote,
}) => {
  const { t } = useI18n();
  const [thesisCollapsed, setThesisCollapsed] = useState(false);
  const [notesSectionCollapsed, setNotesSectionCollapsed] = useState(false);
  const [showNewNoteForm, setShowNewNoteForm] = useState(false);
  const [collapsedNoteIds, setCollapsedNoteIds] = useState<Record<string, boolean>>({});

  const [newNoteBody, setNewNoteBody] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingBody, setEditingBody] = useState('');

  const toggleNoteCollapse = (noteId: string) => {
    setCollapsedNoteIds((prev) => ({ ...prev, [noteId]: !prev[noteId] }));
  };

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteBody.trim()) return;
    setSubmittingNote(true);
    try {
      await onAddNote(newNoteBody.trim());
      setNewNoteBody('');
      setShowNewNoteForm(false);
      setNotesSectionCollapsed(false);
    } finally {
      setSubmittingNote(false);
    }
  };

  const handleSaveEdit = async (noteId: string) => {
    if (!editingBody.trim()) return;
    await onUpdateNote(noteId, editingBody.trim());
    setEditingId(null);
    setEditingBody('');
  };

  return (
    <aside className="module !justify-start gap-6 h-full">
      <div className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setThesisCollapsed((v) => !v)}
            aria-expanded={!thesisCollapsed}
            className="inline-flex items-center gap-2 text-left cursor-pointer group"
          >
            {thesisCollapsed ? (
              <ChevronRight className="w-4 h-4 text-mos-ink/45 group-hover:text-mos-terracota transition-colors" />
            ) : (
              <ChevronDown className="w-4 h-4 text-mos-ink/45 group-hover:text-mos-terracota transition-colors" />
            )}
            <span className="type-module text-mos-ink">
              {t.workshop.thesisHeading}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setThesisCollapsed((v) => !v)}
            className="mos-meta text-mos-ink/45 hover:text-mos-terracota cursor-pointer"
          >
            {thesisCollapsed ? t.workshop.expand : t.workshop.collapse}
          </button>
        </div>

        {thesisCollapsed ? (
          <button
            type="button"
            onClick={() => setThesisCollapsed(false)}
            className="w-full text-left rounded-tile border border-mos-line bg-mos-paper/60 px-3.5 py-2.5 cursor-pointer hover:border-mos-ink/30 transition-colors"
          >
            <p className="type-quote text-mos-ink/70 line-clamp-2">
              {thesis.trim() || t.workshop.emptyThesisCollapsed}
            </p>
          </button>
        ) : (
          <>
            <label htmlFor="article-thesis-input" className="sr-only">
              {t.workshop.thesisHeading}
            </label>
            <textarea
              id="article-thesis-input"
              rows={4}
              value={thesis}
              onChange={(e) => onChangeThesis(e.target.value)}
              placeholder={t.workshop.thesisPlaceholder}
              className="mos-field type-quote resize-y"
            />
          </>
        )}
      </div>

      <div className="space-y-3 pt-4 border-t border-mos-line/70">
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setNotesSectionCollapsed((v) => !v)}
            aria-expanded={!notesSectionCollapsed}
            className="inline-flex items-center gap-2 cursor-pointer group"
          >
            {notesSectionCollapsed ? (
              <ChevronRight className="w-4 h-4 text-mos-ink/45 group-hover:text-mos-terracota transition-colors" />
            ) : (
              <ChevronDown className="w-4 h-4 text-mos-ink/45 group-hover:text-mos-terracota transition-colors" />
            )}
            <span className="mos-meta text-mos-ink/60">
              {t.workshop.notesHeading} ({notes.length})
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setNotesSectionCollapsed(false);
              setShowNewNoteForm((v) => !v);
            }}
            className="inline-flex items-center gap-1 mos-meta text-mos-terracota hover:underline cursor-pointer"
          >
            {showNewNoteForm ? (
              <>
                <X className="w-3.5 h-3.5" />
                <span>{t.workshop.close}</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>{t.workshop.newNote}</span>
              </>
            )}
          </button>
        </div>

        {showNewNoteForm && !notesSectionCollapsed && (
          <form onSubmit={handleCreateNote} className="space-y-2.5 pt-1">
            <label htmlFor="new-source-note" className="sr-only">
              {t.workshop.newNote}
            </label>
            <textarea
              id="new-source-note"
              rows={3}
              value={newNoteBody}
              onChange={(e) => setNewNoteBody(e.target.value)}
              placeholder={t.workshop.newNotePlaceholder}
              autoFocus
              className="mos-field resize-y"
            />
            <MagneticPillButton
              type="submit"
              variant="secondary"
              disabled={submittingNote || !newNoteBody.trim()}
              className="w-full"
            >
              <Plus className="w-4 h-4" />
              <span>{t.workshop.saveNote}</span>
            </MagneticPillButton>
          </form>
        )}

        {!notesSectionCollapsed && (
          <div className="space-y-2.5 pt-1">
            {notes.length === 0 ? (
              <p className="text-[13px] text-mos-ink/50 py-2">
                {t.workshop.noNotesHint}
              </p>
            ) : (
              notes.map((note, idx) => {
                const isCollapsed = Boolean(collapsedNoteIds[note.id]);

                return (
                  <div
                    key={note.id}
                    className="rounded-xl border border-mos-line bg-mos-paper/65 px-3.5 py-3 space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => toggleNoteCollapse(note.id)}
                        aria-expanded={!isCollapsed}
                        className="inline-flex items-center gap-1.5 min-w-0 flex-1 text-left cursor-pointer group"
                      >
                        {isCollapsed ? (
                          <ChevronRight className="w-3.5 h-3.5 shrink-0 text-mos-ink/45 group-hover:text-mos-terracota" />
                        ) : (
                          <ChevronDown className="w-3.5 h-3.5 shrink-0 text-mos-ink/45 group-hover:text-mos-terracota" />
                        )}
                        <span className="mos-meta text-mos-ink/55 shrink-0">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                        {isCollapsed && (
                          <span className="text-[13px] text-mos-ink/70 truncate ml-1">
                            {note.body}
                          </span>
                        )}
                      </button>
                    </div>

                    {!isCollapsed &&
                      (editingId === note.id ? (
                        <div className="space-y-2">
                          <label htmlFor={`edit-note-${note.id}`} className="sr-only">
                            {t.workshop.editNote}
                          </label>
                          <textarea
                            id={`edit-note-${note.id}`}
                            rows={3}
                            value={editingBody}
                            onChange={(e) => setEditingBody(e.target.value)}
                            className="mos-field"
                          />
                          <div className="flex justify-end gap-1.5">
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              aria-label={t.workshop.close}
                              className="mos-icon-btn !w-9 !h-9"
                            >
                              <X className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(note.id)}
                              aria-label={t.workshop.saveNote}
                              className="mos-icon-btn !w-9 !h-9"
                            >
                              <Check className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : (
                        <>
                          <p className="text-[13.5px] leading-[21px] whitespace-pre-wrap text-mos-ink/85">
                            {note.body}
                          </p>
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-mos-line/70">
                            <button
                              type="button"
                              onClick={() => onInsertNoteAsQuote(note.body)}
                              className="btn-tertiary !min-h-[32px] !text-[13px]"
                            >
                              <Quote className="w-3.5 h-3.5" />
                              <span>{t.workshop.insertQuote}</span>
                            </button>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(note.id);
                                  setEditingBody(note.body);
                                }}
                                title={t.workshop.editNote}
                                aria-label={t.workshop.editNote}
                                className="mos-icon-btn !w-8 !h-8"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteNote(note.id)}
                                title={t.workshop.deleteNote}
                                aria-label={t.workshop.deleteNote}
                                className="mos-icon-btn !w-8 !h-8"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </>
                      ))}
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
