import { CheckIcon } from './Icons';

const STEPS = ['Bag', 'Details', 'Confirmation'];

export default function Steps({ current = 1 }) {
  return (
    <ol className="steps" aria-label="Checkout progress">
      {STEPS.map((label, index) => {
        const stepNumber = index + 1;
        const state =
          stepNumber < current
            ? 'is-done'
            : stepNumber === current
              ? 'is-active'
              : '';
        return (
          <li key={label} className={`step ${state}`} aria-current={stepNumber === current ? 'step' : undefined}>
            <span className="step-bubble">
              {stepNumber < current ? <CheckIcon size={13} /> : stepNumber}
            </span>
            <span className="step-label">{label}</span>
            {index < STEPS.length - 1 && (
              <span className="step-line" aria-hidden="true" />
            )}
          </li>
        );
      })}
    </ol>
  );
}
