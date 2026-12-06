import { Plus, StickyNote, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Sheet } from './hangry-ui/components/sheet';

const NOTES_KEY = 'starboard-notes';
type Note = { id: string; title: string; description: string };

type EditableFieldProps = Readonly<{
  value: string;
  label: string;
  className: string;
  onChange: (value: string) => void;
}>;

function EditableField({ value, label, className, onChange }: EditableFieldProps) {
  const fieldRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (fieldRef.current && fieldRef.current.textContent !== value) fieldRef.current.textContent = value;
  }, [value]);
  return (
    <div
      ref={fieldRef}
      aria-label={label}
      contentEditable
      suppressContentEditableWarning
      onInput={(event) => onChange(event.currentTarget.textContent ?? '')}
      className={className}
    />
  );
}

export default function NotesPanel() {
  const [notes, setNotes] = useState<Note[]>(() => {
    const saved = localStorage.getItem(NOTES_KEY);
    if (!saved) return [];
    try {
      const parsed = JSON.parse(saved) as Array<{ id?: unknown; title?: unknown; description?: unknown; text?: unknown }>;
      if (Array.isArray(parsed)) return parsed
        .filter((note): note is { id: string; title?: unknown; description?: unknown; text?: unknown } => Boolean(note) && typeof note.id === 'string')
        .map((note) => {
          const description = typeof note.description === 'string'
            ? note.description
            : typeof note.text === 'string' ? note.text : '';
          return {
            id: note.id,
            title: typeof note.title === 'string' ? note.title : '',
            description,
          };
        });
    } catch {
      return [{ id: crypto.randomUUID(), title: '', description: saved }];
    }
    return [];
  });
  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [draftTitle, setDraftTitle] = useState('');
  const [draftDescription, setDraftDescription] = useState('');

  useEffect(() => {
    localStorage.setItem(NOTES_KEY, JSON.stringify(notes));
  }, [notes]);

  const openNote = (note: Note) => {
    setEditingNoteId(note.id);
    setDraftTitle(note.title);
    setDraftDescription(note.description);
    setSheetOpen(true);
  };

  const handleNoteKeyDown = (event: React.KeyboardEvent<HTMLElement>, note: Note) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      openNote(note);
    }
  };

  const noteGrid = (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {notes.map((note) => (
          <article key={note.id} role="button" tabIndex={0} onClick={() => openNote(note)} onKeyDown={(event) => handleNoteKeyDown(event, note)} className="group relative flex min-h-36 w-full min-w-0 cursor-pointer flex-col overflow-hidden rounded-xl border border-ctp-surface1/50 bg-(--card)/60 leading-normal shadow-sm outline-1 outline-ctp-surface1/20 backdrop-blur-xl transition-colors hover:bg-(--muted)/70">
            <div className="inline-flex min-w-0 items-center gap-1 p-2 text-base text-ctp-text">
              <StickyNote className="size-5 shrink-0 rounded-md bg-ctp-surface0 p-1 text-ctp-mauve" aria-hidden="true" />
              <span aria-hidden="true" className="text-ctp-surface1">|</span>
              <EditableField value={note.title} label="Note title" onChange={(title) => setNotes((current) => current.map((item) => item.id === note.id ? { ...item, title } : item))} className="min-w-0 flex-1 truncate font-medium outline-none" />
            </div>
            {!note.title && <span aria-hidden="true" className="pointer-events-none absolute left-16 top-3 text-base text-ctp-overlay0">Title</span>}
            <div aria-hidden="true" className="mx-2 border-t border-ctp-surface1/40" />
            <EditableField value={note.description} label="Note description" onChange={(description) => setNotes((current) => current.map((item) => item.id === note.id ? { ...item, description } : item))} className="min-h-24 whitespace-pre-wrap p-2 text-sm text-ctp-subtext1 outline-none" />
            {!note.description && <span aria-hidden="true" className="pointer-events-none absolute left-5 top-14 text-sm text-ctp-overlay0">Description</span>}
            <button type="button" aria-label="Delete note" onClick={(event) => { event.stopPropagation(); setNotes((current) => current.filter((item) => item.id !== note.id)); }} className="absolute right-2 top-2 rounded-md p-1.5 text-ctp-subtext1 opacity-0 transition-colors hover:bg-ctp-surface0 hover:text-ctp-red group-hover:opacity-100 focus-visible:opacity-100">
              <Trash2 className="size-4" aria-hidden="true" />
            </button>
          </article>
        ))}
        <button type="button" onClick={() => { setEditingNoteId(null); setDraftTitle(''); setDraftDescription(''); setSheetOpen(true); }} className="flex min-h-36 items-center justify-center gap-2 rounded-xl border border-ctp-surface1/50 bg-(--card)/60 text-sm font-bold text-ctp-subtext1 shadow-sm outline-1 outline-ctp-surface1/20 backdrop-blur-xl transition-colors hover:bg-(--muted)/70 hover:text-ctp-text">
          <Plus className="size-5" aria-hidden="true" />
          Add note
        </button>
    </div>
  );

  return (
    <>
      {!sheetOpen && <section className="mx-auto w-full max-w-5xl p-4">{noteGrid}</section>}
      <Sheet open={sheetOpen} onOpenChange={(open) => { setSheetOpen(open); if (!open) setEditingNoteId(null); }} title={editingNoteId ? 'Edit note' : 'Add note'}>
        <section className="grid gap-4 p-4">
          <div className="min-w-0 overflow-clip rounded-lg border border-ctp-surface1/50 bg-(--card)/60 shadow-sm">
            <div className="relative flex min-w-0 items-center gap-2 px-3 py-3 text-sm font-medium text-ctp-text">
              <StickyNote className="size-5 shrink-0 rounded-md bg-ctp-surface0 p-1 text-ctp-mauve" aria-hidden="true" />
              <span aria-hidden="true" className="shrink-0 text-ctp-surface1">|</span>
              <EditableField value={draftTitle} label="Note title" onChange={setDraftTitle} className="min-w-0 flex-1 outline-none" />
              {!draftTitle && <span aria-hidden="true" className="pointer-events-none absolute left-18 text-sm text-ctp-overlay0">Title</span>}
            </div>
            <div aria-hidden="true" className="mx-3 border-t border-ctp-surface1/40" />
            <div className="relative min-w-0">
              <EditableField value={draftDescription} label="Note description" onChange={setDraftDescription} className="min-h-32 w-full whitespace-pre-wrap p-3 text-sm leading-6 text-ctp-subtext1 outline-none" />
              {!draftDescription && <span aria-hidden="true" className="pointer-events-none absolute left-3 top-3 text-sm text-ctp-overlay0">Description</span>}
            </div>
          </div>
          <div className="-mx-4 -mb-4 border-t border-ctp-surface1/40 bg-(--card)/80 p-4">
            <button type="button" onClick={() => { setNotes((current) => editingNoteId ? current.map((note) => note.id === editingNoteId ? { ...note, title: draftTitle, description: draftDescription } : note) : [...current, { id: crypto.randomUUID(), title: draftTitle, description: draftDescription }]); setEditingNoteId(null); setSheetOpen(false); }} className="inline-flex min-h-10 w-full items-center justify-center rounded-md bg-ctp-mauve px-4 text-xs font-bold text-ctp-base transition-colors hover:bg-ctp-lavender">
              {editingNoteId ? 'Save note' : 'Add note'}
            </button>
          </div>
        </section>
      </Sheet>
    </>
  );
}
