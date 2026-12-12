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
    <aside className="flex flex-col h-full bg-white border-r border-slate-200">
      {/* Tesis central fijada en cabecera del panel de síntesis (RF-05) */}
      <div className="p-4 border-b border-slate-200 bg-slate-50/70">
        <div className="flex items-center justify-between mb-1.5">
          <label
            htmlFor="article-thesis-input"
            className="text-xs font-bold uppercase tracking-wider text-slate-700"
          >
            Tesis Rectora de la Pieza
          </label>
          <span className="text-[11px] font-mono text-slate-400">Síntesis activa</span>
        </div>
        <textarea
          id="article-thesis-input"
          rows={4}
          value={thesis}
          onChange={(e) => onChangeThesis(e.target.value)}
          placeholder="Define la premisa o argumento central que gobierna esta pieza editorial..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-serif text-slate-800 leading-relaxed focus:outline-none focus:ring-2 focus:ring-slate-900 resize-y"
        />
      </div>

      {/* Banco de notas vinculadas source_notes (RF-06) */}
      <div className="p-4 flex-1 overflow-y-auto space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-600">
            Notas de Síntesis ({notes.length})
          </h2>
        </div>

        <form onSubmit={handleCreateNote} className="space-y-2">
          <textarea
            rows={3}
            value={newNoteBody}
            onChange={(e) => setNewNoteBody(e.target.value)}
            placeholder="Registrar apunte, hallazgo, cifra o referencia vinculada a este artículo..."
            className="w-full rounded-lg border border-slate-200 px-3 py-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900 resize-none"
          />
          <button
            type="submit"
            disabled={submittingNote || !newNoteBody.trim()}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-medium hover:bg-slate-800 disabled:opacity-40 transition-colors"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Añadir nota de apoyo</span>
          </button>
        </form>

        <div className="space-y-2.5">
          {notes.length === 0 ? (
            <p className="text-xs text-slate-400 italic text-center py-4">
              Aún no hay apuntes registrados para esta pieza.
            </p>
          ) : (
            notes.map((note) => (
              <div
                key={note.id}
                className="rounded-lg border border-slate-200 bg-slate-50/60 p-3 space-y-2"
              >
                {editingId === note.id ? (
                  <div className="space-y-2">
                    <textarea
                      rows={3}
                      value={editingBody}
                      onChange={(e) => setEditingBody(e.target.value)}
                      className="w-full rounded border border-slate-300 bg-white p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-slate-900"
                    />
                    <div className="flex justify-end gap-1.5">
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="p-1 rounded text-slate-500 hover:bg-slate-200"
                        title="Cancelar"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleSaveEdit(note.id)}
                        className="p-1 rounded bg-slate-900 text-white hover:bg-slate-700"
                        title="Guardar"
                      >
                        <Check className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    <p className="text-xs text-slate-700 leading-relaxed whitespace-pre-wrap">
                      {note.body}
                    </p>
                    <div className="flex items-center justify-between pt-1 border-t border-slate-200/70">
                      <button
                        type="button"
                        onClick={() => onInsertNoteAsQuote(note.body)}
                        className="inline-flex items-center gap-1 text-[11px] font-medium text-slate-600 hover:text-slate-900"
                        title="Insertar como bloque de cita en el cuerpo del artículo"
                      >
                        <Quote className="w-3 h-3" />
                        <span>Insertar al cuerpo</span>
                      </button>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingId(note.id);
                            setEditingBody(note.body);
                          }}
                          className="p-1 rounded text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
                          title="Editar nota"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteNote(note.id)}
                          className="p-1 rounded text-slate-400 hover:text-rose-600 hover:bg-rose-50"
                          title="Eliminar nota"
                        >
                          <Trash2 className="w-3 h-3" />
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
