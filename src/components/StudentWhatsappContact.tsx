import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { MessageCircle } from 'lucide-react';
import AppButton from '@/components/AppButton';
import FeedbackMessage from '@/components/FeedbackMessage';
import ModalShell from '@/components/ModalShell';
import { useStudentWhatsappContact } from '@/app/useStudentWhatsappContact';

export default function StudentWhatsappContact() {
  const { contact, loadError, avatarUrl, retry } = useStudentWhatsappContact();
  const [open, setOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    const trigger = triggerRef.current;
    dialogRef.current?.querySelector<HTMLElement>('button')?.focus();
    return () => trigger?.focus();
  }, [open]);

  if (!contact && !loadError) return null;

  const handleDialogKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== 'Tab' || !dialogRef.current) return;
    const controls = Array.from(dialogRef.current.querySelectorAll<HTMLElement>('button:not([disabled]), a[href]'));
    const first = controls[0];
    const last = controls[controls.length - 1];
    if (!first || !last) return;
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <>
      <button
        aria-label="Contactar a mi coach por WhatsApp"
        className="app-button app-button-secondary flex min-h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-semibold transition-colors"
        onClick={() => setOpen(true)}
        ref={triggerRef}
        type="button"
      >
        <MessageCircle aria-hidden="true" size={19} /> WhatsApp
      </button>
      {open && (
        <ModalShell contentRef={dialogRef} darkBackdrop onClose={() => setOpen(false)} onKeyDown={handleDialogKeyDown} size="sm" title="Contactar a tu coach">
          {avatarUrl && !imageFailed && (
            <div className="mx-auto mb-4 h-48 max-w-48 overflow-hidden motion-safe:animate-fade-in">
              <img alt="" className="h-full w-full object-contain object-top" onError={() => setImageFailed(true)} src={avatarUrl} />
            </div>
          )}
          {loadError && <FeedbackMessage kind="error" message="No se pudo cargar el contacto de tu coach." onRetry={() => { setOpen(false); retry(); }} />}
          {contact && <p className="text-sm" style={{ color: 'var(--tenant-text)' }}>¿Deseas comunicarte con {contact.coachName} por WhatsApp?</p>}
          <div className="mt-5 flex flex-wrap justify-end gap-2">
            <AppButton onClick={() => setOpen(false)} type="button" variant="secondary">Cancelar</AppButton>
            {contact && (
              <a className="app-button app-button-primary flex min-h-10 items-center justify-center gap-2 rounded-xl px-4 text-sm font-semibold" href={`https://wa.me/${contact.number}`} rel="noopener noreferrer" target="_blank">
                <MessageCircle aria-hidden="true" size={16} /> Abrir WhatsApp
              </a>
            )}
          </div>
        </ModalShell>
      )}
    </>
  );
}