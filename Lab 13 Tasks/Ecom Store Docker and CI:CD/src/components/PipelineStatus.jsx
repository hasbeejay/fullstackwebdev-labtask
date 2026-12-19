import { useStore } from '../context/StoreContext';
import {
  CheckIcon,
  RefreshIcon,
  ShieldIcon,
  SparklesIcon,
  TruckIcon,
} from './Icons';

const STAGES = [
  'Middleware',
  'Auth guard',
  'Interceptor',
  'Validation pipes',
  'Exception filter',
];

export function PipelineStatus() {
  const { apiOnline, apiChecked } = useStore();

  return (
    <section className="container pipeline-wrap" aria-label="NestJS API status">
      <div className="pipeline-card">
        <div className="pipeline-head">
          <div className="pipeline-status">
            <span
              className={`pipeline-dot ${
                !apiChecked
                  ? 'pipeline-dot--checking'
                  : apiOnline
                    ? 'pipeline-dot--live'
                    : 'pipeline-dot--demo'
              }`}
              aria-hidden="true"
            />
            <div>
              <strong>
                {!apiChecked
                  ? 'Connecting to the NestJS pipeline…'
                  : apiOnline
                    ? 'NestJS pipeline is live'
                    : 'Demo mode — API is offline'}
              </strong>
              <span>
                {apiOnline
                  ? 'Products, reviews and orders are synced with PostgreSQL at localhost:3000/api.'
                  : 'Showing local sample data. Start the NestJS backend to sync carts, reviews and orders.'}
              </span>
            </div>
          </div>
          <span className="pipeline-tag">
            <span className="pipeline-tag-dot" aria-hidden="true" />
            localhost:3000/api
          </span>
        </div>

        <div className="pipeline-stages" aria-label="Request lifecycle stages">
          {STAGES.map((stage, index) => (
            <span className="pipeline-stage-wrap" key={stage}>
              <span className="pipeline-stage">
                <span className="pipeline-stage-num">{index + 1}</span>
                {stage}
              </span>
              {index < STAGES.length - 1 && (
                <span className="pipeline-arrow" aria-hidden="true">
                  →
                </span>
              )}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}

const TRUST_ITEMS = [
  {
    icon: SparklesIcon,
    tone: 'violet',
    title: 'Small-batch tested',
    text: 'Every product is tried and reviewed by our own team before it hits the shelf.',
  },
  {
    icon: TruckIcon,
    tone: 'mint',
    title: 'Free shipping over $150',
    text: 'Carbon-neutral delivery in 2–4 business days, tracked from door to door.',
  },
  {
    icon: RefreshIcon,
    tone: 'amber',
    title: '30-day easy returns',
    text: 'Changed your mind? Send it back within 30 days for a full refund, no fuss.',
  },
  {
    icon: ShieldIcon,
    tone: 'rose',
    title: 'Secure checkout',
    text: 'Encrypted payments, saved addresses and real-time order updates.',
  },
];

export function TrustStrip() {
  return (
    <section className="trust-section" aria-label="Why shop with us">
      <div className="container">
        <div className="trust-grid">
          {TRUST_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <article className="trust-card" key={item.title}>
                <span className={`trust-icon trust-icon--${item.tone}`}>
                  <Icon size={20} />
                </span>
                <div>
                  <h3 className="trust-title">{item.title}</h3>
                  <p className="trust-text">{item.text}</p>
                </div>
              </article>
            );
          })}
        </div>
        <div className="trust-note">
          <CheckIcon size={15} />
          <span>
            Backed by a real NestJS request pipeline — middleware, guards,
            interceptors, pipes and exception filters.
          </span>
        </div>
      </div>
    </section>
  );
}
