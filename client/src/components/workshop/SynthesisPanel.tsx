import React, { useState } from 'react';
import { Check, Edit2, Plus, Quote, Trash2, X } from 'lucide-react';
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
  const [newNoteBody, setNewNoteBody] = useState('');
  const [submittingNote, setSubmittingNote] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingBody, setEditingBody] = useState('');

  const handleCreateNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNoteBody.trim()) return;
    setSubmittingNote(true);
    try {
      await onAddNote(newNoteBody.trim());
      setNewNoteBody('');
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
      {/* Tesis rectora */}
      <div className="space-y-2 pb-6 border-b border-mos-line">
        <div className="flex items-center justify-between">
          <span className="mos-meta text-mos-ink/75">01 · SÍNTESIS</span>
        </div>
        <h2 className="type-module text-mos-ink">Tesis rectora</h2>
        <label htmlFor="article-thesis-input" className="sr-only">
          Tesis rectora de la pieza
        </label>
        <textarea
          id="article-thesis-input"
          rows={4}
          value={thesis}
          onChange={(e) => onChangeThesis(e.target.value)}
          placeholder="Consigna la premisa argumental que gobierna los bloques de esta pieza..."
          className="mos-field type-quote resize-y"
        />
      </div>

      {/* Banco de notas vinculadas */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="mos-meta text-mos-ink/75">
            NOTAS VINCULADAS ({String(notes.length).padStart(2, '0')})
          </span>
        </div>

        <form onSubmit={handleCreateNote} className="space-y-2">
          <label htmlFor="new-source-note" className="sr-only">
            Nueva nota de síntesis
          </label>
          <textarea
            id="new-source-note"
            rows={3}
            value={newNoteBody}
            onChange={(e) => setNewNoteBody(e.target.value)}
            placeholder="Registrar apunte, fuente o cifra verificada..."
            className="mos-field resize-none"
          />
          <MagneticPillButton
            type="submit"
            variant="secondary"
            disabled={submittingNote || !newNoteBody.trim()}
            className="w-full"
          >
            <Plus className="w-4 h-4" />
            <span>Incorporar nota</span>
          </MagneticPillButton>
        </form>

        <div className="space-y-4 pt-2">
          {notes.length === 0 ? (
            <div className="module-empty p-4 text-center gap-2">
              <span className="mos-meta text-mos-ink/70">00 · SIN NOTAS</span>
              <p className="text-[14px] leading-[24px] text-mos-ink/70">
                Los apuntes y fuentes quedarán vinculados a este taller.
              </p>
            </div>
          ) : (
            notes.map((note, idx) => (
              <div
                key={note.id}
                className="module-paper !p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="mos-meta text-mos-ink/75">
                    NOTA {String(idx + 1).padStart(2, '0')}
                  </span>
                </div>

                {editingId === note.id ? (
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
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Cancelar edición"
                        className="mos-icon-btn"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(note.id)}
                        aria-label="Guardar nota"
                        className="mos-icon-btn"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-[14px] leading-[24px] whitespace-pre-wrap text-mos-ink">
                      {note.body}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-mos-line">
                      <button
                        type="button"
                        onClick={() => onInsertNoteAsQuote(note.body)}
                        className="btn-tertiary !px-0"
                      >
                        <Quote className="w-3.5 h-3.5" />
                        <span>Insertar cita</span>
                      </button>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(note.id);
                            setEditingBody(note.body);
                          }}
                          title="Editar nota"
                          aria-label="Editar nota"
                          className="mos-icon-btn"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteNote(note.id)}
                          title="Retirar nota"
                          aria-label="Retirar nota"
                          className="mos-icon-btn"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </aside>
  );
};
