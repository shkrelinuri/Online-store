import { useEffect, useRef } from 'react'

/** A window over the page. The browser keeps the focus inside and closes it with Escape. */
export function Dialog({ open, onClose, label, className = '', children }) {
  const box = useRef(null)
  useEffect(() => { if (open && !box.current.open) box.current.showModal(); if (!open && box.current.open) box.current.close() }, [open])
  return (
    <dialog ref={box} className={`window ${className}`} aria-label={label} onClose={onClose} onClick={(event) => { if (event.target === box.current) onClose() }}>
      {open && <div><button type="button" className="close" aria-label="Close" onClick={onClose}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 5 14 14M19 5 5 19" /></svg></button>{children}</div>}
    </dialog>
  )
}
