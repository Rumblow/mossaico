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
      {/* Apartado colapsable: Tesis */}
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
            <span className="type-module text-mos-ink">Tesis</span>
          </button>

          <button
            type="button"
            onClick={() => setThesisCollapsed((v) => !v)}
            className="mos-meta text-mos-ink/45 hover:text-mos-terracota cursor-pointer"
          >
            {thesisCollapsed ? 'Expandir' : 'Contraer'}
          </button>
        </div>

        {thesisCollapsed ? (
          <button
            type="button"
            onClick={() => setThesisCollapsed(false)}
            className="w-full text-left rounded-tile border border-mos-line bg-mos-paper/60 px-3.5 py-2.5 cursor-pointer hover:border-mos-ink/30 transition-colors"
          >
            <p className="type-quote text-mos-ink/70 line-clamp-2">
              {thesis.trim() || 'Sin tesis consignada (haz clic para redactar)...'}
            </p>
          </button>
        ) : (
          <>
            <label htmlFor="article-thesis-input" className="sr-only">
              Tesis rectora de la pieza
            </label>
            <textarea
              id="article-thesis-input"
              rows={4}
              value={thesis}
              onChange={(e) => onChangeThesis(e.target.value)}
              placeholder="Idea central de la pieza..."
              className="mos-field type-quote resize-y"
            />
          </>
        )}
      </div>

      {/* Apartado colapsable: Notas vinculadas */}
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
            <span className="mos-meta text-mos-ink/60">Notas ({notes.length})</span>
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
                <span>Cerrar</span>
              </>
            ) : (
              <>
                <Plus className="w-3.5 h-3.5" />
                <span>Nueva nota</span>
              </>
            )}
          </button>
        </div>

        {/* Formulario desplegable bajo demanda para no saturar la columna */}
        {showNewNoteForm && !notesSectionCollapsed && (
          <form onSubmit={handleCreateNote} className="space-y-2.5 pt-1">
            <label htmlFor="new-source-note" className="sr-only">
              Nueva nota de síntesis
            </label>
            <textarea
              id="new-source-note"
              rows={3}
              value={newNoteBody}
              onChange={(e) => setNewNoteBody(e.target.value)}
              placeholder="Registrar apunte, fuente o cifra verificada..."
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
              <span>Guardar nota</span>
            </MagneticPillButton>
          </form>
        )}

        {!notesSectionCollapsed && (
          <div className="space-y-2.5 pt-1">
            {notes.length === 0 ? (
              <p className="text-[13px] text-mos-ink/50 py-2">
                Sin apuntes registrados. Usa «+ Nueva nota» cuando lo necesites.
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
                            Editar nota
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
                              aria-label="Cancelar edición"
                              className="mos-icon-btn !w-9 !h-9"
                            >
                              <X className="w-4 h-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(note.id)}
                              aria-label="Guardar nota"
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
                              <span>Insertar cita</span>
                            </button>

                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingId(note.id);
                                  setEditingBody(note.body);
                                }}
                                title="Editar nota"
                                aria-label="Editar nota"
                                className="mos-icon-btn !w-8 !h-8"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => onDeleteNote(note.id)}
                                title="Eliminar nota"
                                aria-label="Eliminar nota"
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
