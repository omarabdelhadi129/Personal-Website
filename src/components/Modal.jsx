import { useLayoutEffect, useRef } from "react";
import { Icon } from "./Icons";
import "./modal.css";

export function Modal({ kind, label, onClose, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={kind}
      aria-label={label}
      onCancel={onClose}
      onClick={(e) => {
        if (e.target === ref.current) onClose();
      }}
    >
      <button className="close" onClick={onClose} aria-label="Close">
        <Icon name="close" size={18} />
      </button>
      {children}
    </dialog>
  );
}
