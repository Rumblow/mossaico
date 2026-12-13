import React, { useState } from 'react';
import { Check, Edit2, Plus, Quote, Trash2, X } from 'lucide-react';
import { SourceNote } from '../../types';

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
    <aside className="flex flex-col h-full bg-mos-paper border-r-2 border-mos-ink">
      {/* Tesis rectora fijada en cabecera del panel de síntesis */}
      <div className="p-5 border-b-2 border-mos-ink space-y-2">
        <div className="flex items-center justify-between">
          <label htmlFor="article-thesis-input" className="mos-meta text-mos-ink">
            TESIS RECTORA DE LA PIEZA
          </label>
          <span className="mos-meta text-mos-terracota">SÍNTESIS</span>
        </div>
        <textarea
          id="article-thesis-input"
          rows={4}
          value={thesis}
          onChange={(e) => onChangeThesis(e.target.value)}
          placeholder="Consigna la premisa argumental que gobierna todos los bloques de esta pieza..."
          className="w-full rounded-tile border-2 border-mos-ink bg-mos-paper p-3 font-display italic font-medium text-[17px] leading-[1.4] text-mos-ink placeholder:text-mos-ink/60 resize-y"
        />
      </div>

      {/* Banco de notas de síntesis (teselas piedra) */}
      <div className="p-5 flex-1 overflow-y-auto space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="mos-meta">
            NOTAS DE SÍNTESIS ({String(notes.length).padStart(2, '0')})
          </h2>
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
            placeholder="Registrar cita, cifra verificada o fuente primaria vinculada a esta pieza..."
            className="w-full rounded-tile border-2 border-mos-ink bg-mos-paper p-3 text-[14px] text-mos-ink placeholder:text-mos-ink/60 resize-none"
          />
          <button
            type="submit"
            disabled={submittingNote || !newNoteBody.trim()}
            className="mos-pill-btn mos-pill-ink w-full"
          >
            <Plus className="w-4 h-4" />
            <span>Incorporar nota</span>
          </button>
        </form>

        <div className="space-y-2">
          {notes.length === 0 ? (
            <div className="mos-tile-empty p-5 text-center space-y-2">
              <span className="mos-meta block">00 · SIN NOTAS</span>
              <p className="text-[13px] text-mos-ink/75">
                Los fragmentos y fuentes que anotes aquí permanecerán junto al borrador.
              </p>
            </div>
          ) : (
            notes.map((note, idx) => (
              <div
                key={note.id}
                className="rounded-tile bg-mos-piedra text-mos-ink p-4 space-y-3"
              >
                <div className="flex items-center justify-between">
                  <span className="mos-meta">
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
                      className="w-full rounded-tile border-2 border-mos-ink bg-mos-paper p-2.5 text-[14px] text-mos-ink"
                    />
                    <div className="flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        aria-label="Cancelar edición de nota"
                        className="w-11 h-11 rounded-full border-2 border-mos-ink bg-mos-paper text-mos-ink inline-flex items-center justify-center"
                      >
                        <X className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(note.id)}
                        aria-label="Guardar nota"
                        className="w-11 h-11 rounded-full bg-mos-ink text-mos-paper inline-flex items-center justify-center"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-[14px] leading-relaxed whitespace-pre-wrap text-mos-ink">
                      {note.body}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-mos-ink/20">
                      <button
                        type="button"
                        onClick={() => onInsertNoteAsQuote(note.body)}
                        className="mos-pill-btn mos-pill-paper !px-3.5 !text-[13px]"
                      >
                        <Quote className="w-3.5 h-3.5" />
                        <span>Insertar cita</span>
                      </button>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(note.id);
                            setEditingBody(note.body);
                          }}
                          title="Editar nota"
                          aria-label="Editar nota"
                          className="w-11 h-11 rounded-full border border-mos-ink/40 text-mos-ink hover:bg-mos-ink hover:text-mos-paper inline-flex items-center justify-center transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteNote(note.id)}
                          title="Retirar nota"
                          aria-label="Retirar nota"
                          className="w-11 h-11 rounded-full border border-mos-ink/40 text-mos-ink hover:bg-mos-terracota hover:border-mos-terracota hover:text-white inline-flex items-center justify-center transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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
