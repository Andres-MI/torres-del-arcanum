import { useEffect, useRef, type ReactNode } from 'react';
/** Hoja modal: sube desde abajo en móvil, centrada en escritorio. */
export function Sheet({ title, onClose, children, long }: { /** Pergamino de la crónica: se despliega al abrirse. */ long?: boolean; title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => { ref.current?.showModal(); }, []);
  return (
    <dialog ref={ref} aria-label={title} onCancel={(e) => { e.preventDefault(); onClose(); }} onClick={(e) => { if (e.target === ref.current) onClose(); }}>
      <div className="sheet" data-long={long || undefined}><div className="sheet-head"><h2>{title}</h2><button className="quiet" onClick={onClose}>Cerrar</button></div>{children}</div>
    </dialog>
  );
}
