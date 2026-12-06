import { useEffect, useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

type SheetProps = Readonly<{
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
}>;

export function Sheet({ open, onOpenChange, title, children }: SheetProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={dialogRef}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        onOpenChange(false);
      }}
      className="sheet-bottom fixed top-auto right-4 bottom-4 left-4 z-50 m-0 mx-auto max-h-[85dvh] w-[calc(100%-2rem)] max-w-xl overflow-y-auto rounded-xl border border-ctp-surface1/50 bg-(--card)/95 p-0 text-ctp-text shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
    >
      <div aria-hidden="true" className="mx-auto mt-3 h-1 w-10 rounded-full bg-ctp-subtext0/50" />
      <div className="flex items-center justify-between border-b border-ctp-surface1/40 px-4 py-3">
        <h2 className="text-sm font-bold">{title}</h2>
        <button type="button" aria-label="Close sheet" onClick={() => onOpenChange(false)} className="rounded-md p-1.5 text-ctp-subtext1 transition-colors hover:bg-ctp-surface0 hover:text-ctp-text">
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
