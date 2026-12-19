import { useStore } from '../context/StoreContext';
import { CheckIcon, CloseIcon, SparklesIcon } from './Icons';

export default function Toast() {
  const { toast, dismissToast } = useStore();
  if (!toast) return null;

  const tone = toast.tone || 'success';
  const Icon = tone === 'error' ? CloseIcon : tone === 'info' ? SparklesIcon : CheckIcon;

  return (
    <div className="toast-region" aria-live="polite" aria-atomic="true">
      <div key={toast.id} className={`toast toast--${tone}`} role="status">
        <span className="toast-icon">
          <Icon size={16} />
        </span>
        <span className="toast-message">{toast.message}</span>
        <button
          type="button"
          className="toast-close"
          onClick={dismissToast}
          aria-label="Dismiss notification"
        >
          <CloseIcon size={14} />
        </button>
        <span className="toast-progress" aria-hidden="true" />
      </div>
    </div>
  );
}
