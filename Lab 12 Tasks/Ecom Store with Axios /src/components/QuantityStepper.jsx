import { MinusIcon, PlusIcon } from './Icons';

export default function QuantityStepper({
  value,
  min = 1,
  max = 99,
  onChange,
  size = 'md',
  label = 'Quantity',
}) {
  const current = Number(value) || min;

  return (
    <div
      className={`qty-stepper qty-stepper--${size}`}
      role="group"
      aria-label={label}
    >
      <button
        type="button"
        className="qty-btn"
        onClick={() => onChange(Math.max(min, current - 1))}
        disabled={current <= min}
        aria-label={`Decrease ${label.toLowerCase()}`}
      >
        <MinusIcon size={size === 'sm' ? 14 : 16} />
      </button>
      <span className="qty-value" aria-live="polite">
        {current}
      </span>
      <button
        type="button"
        className="qty-btn"
        onClick={() => onChange(Math.min(max, current + 1))}
        disabled={current >= max}
        aria-label={`Increase ${label.toLowerCase()}`}
      >
        <PlusIcon size={size === 'sm' ? 14 : 16} />
      </button>
    </div>
  );
}
