import { useId, useLayoutEffect, useRef } from 'react';

export default function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const trigger = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      // React may have removed the dialog before native focus restoration.
      if (trigger instanceof HTMLElement && document.activeElement === document.body) {
        trigger.focus({ preventScroll: true });
      }
    };
  }, [open]);

  if (!open) return null;

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      className="fixed inset-0 m-0 h-full max-h-full w-full max-w-full bg-transparent p-4 open:flex items-center justify-center backdrop:bg-black/50"
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="bg-white dark:bg-gray-900 rounded-lg max-h-full overflow-y-auto max-w-sm w-full p-6 text-gray-900 dark:text-white border border-gray-200 dark:border-gray-800">
        <h3 id={titleId} tabIndex={-1} className="text-lg font-semibold mb-4">{title}</h3>
        {children}
      </div>
    </dialog>
  );
}
