import type { ReactNode } from "react";
import { Button } from "./Button";
import { CloseIcon } from "./Icons";
import "./ui.css";

export interface ModalProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
  actions?: ReactNode;
}

/** Centered 440px dialog for confirmations, city fallback prompt, and admin cancel reason. */
export function Modal({ open, title, onClose, children, actions }: ModalProps) {
  if (!open) return null;
  return (
    <div className="em-modal-backdrop" role="dialog" aria-modal="true" aria-label={title} onClick={onClose}>
      <div className="em-modal-dialog" onClick={(e) => e.stopPropagation()}>
        <div className="em-modal-header">
          <h2>{title}</h2>
          <Button variant="ghost" size="icon" aria-label="Close dialog" onClick={onClose}>
            <CloseIcon />
          </Button>
        </div>
        <div>{children}</div>
        {actions && <div className="em-modal-actions">{actions}</div>}
      </div>
    </div>
  );
}
