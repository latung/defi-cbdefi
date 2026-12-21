import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { ToastMessage } from '../types/dapp';

interface ToastProps {
  toast: ToastMessage | null;
  onClose: () => void;
}

export const Toast: React.FC<ToastProps> = ({ toast, onClose }) => {
  if (!toast) return null;

  const isSuccess = toast.type === 'success';
  const isError = toast.type === 'error';

  return (
    <div className="toast-wrapper" role="status" aria-live="polite">
      <div
        className={`toast-banner ${
          isSuccess ? 'toast-success' : isError ? 'toast-error' : 'toast-info'
        }`}
      >
        <div className="toast-icon">
          {isSuccess && <CheckCircle2 size={20} />}
          {isError && <AlertCircle size={20} />}
          {!isSuccess && !isError && <Info size={20} />}
        </div>
        <div className="toast-content">
          <div className="toast-title">{toast.title}</div>
          {toast.description && <div className="toast-desc">{toast.description}</div>}
        </div>
        <button className="toast-close" onClick={onClose} aria-label="Close notification">
          <X size={16} />
        </button>
      </div>
    </div>
  );
};
