import { getProductGradient } from '../data/seed';
import { formatMoney, formatPrice } from '../utils/order';
import {
  ShieldIcon,
  SparklesIcon,
  TruckIcon,
} from './Icons';

export default function OrderSummary({
  lines,
  totals,
  title = 'Order summary',
  showItems = false,
  children,
}) {
  const {
    subtotal,
    shipping,
    tax,
    total,
    remainingForFreeShipping,
    freeShippingProgress,
  } = totals;
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <aside className="summary-card">
      <div className="summary-head">
        <h2 className="summary-title">{title}</h2>
        <span className="summary-count">
          {itemCount} {itemCount === 1 ? 'item' : 'items'}
        </span>
      </div>

      {showItems && lines.length > 0 && (
        <ul className="summary-items">
          {lines.map((line) => (
            <li key={line.productId} className="summary-item">
              <span
                className="summary-item-media"
                style={{ background: getProductGradient(line.productId) }}
                aria-hidden="true"
              >
                {line.product.emoji}
              </span>
              <span className="summary-item-info">
                <strong>{line.product.name}</strong>
                <small>
                  {formatPrice(line.product.price)} &times; {line.quantity}
                </small>
              </span>
              <span className="summary-item-price">{formatMoney(line.lineTotal)}</span>
            </li>
          ))}
        </ul>
      )}

      {lines.length > 0 ? (
        <div className="shipping-meter">
          <div className="shipping-meter-copy">
            {remainingForFreeShipping > 0 ? (
              <p>
                You&rsquo;re <strong>{formatMoney(remainingForFreeShipping)}</strong>{' '}
                away from free shipping
              </p>
            ) : (
              <p className="shipping-meter-unlocked">
                <SparklesIcon size={15} /> Free shipping unlocked!
              </p>
            )}
            <TruckIcon size={17} />
          </div>
          <div
            className="shipping-meter-track"
            role="progressbar"
            aria-label="Progress toward free shipping"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={freeShippingProgress}
          >
            <span style={{ width: `${freeShippingProgress}%` }} />
          </div>
        </div>
      ) : null}

      <dl className="summary-rows">
        <div className="summary-row">
          <dt>Subtotal</dt>
          <dd>{formatMoney(subtotal)}</dd>
        </div>
        <div className="summary-row">
          <dt>Shipping</dt>
          <dd>
            {shipping === 0 ? (
              <span className="free-tag">Free</span>
            ) : (
              formatMoney(shipping)
            )}
          </dd>
        </div>
        <div className="summary-row">
          <dt>Estimated tax (8%)</dt>
          <dd>{formatMoney(tax)}</dd>
        </div>
        <div className="summary-row summary-row--total">
          <dt>Total</dt>
          <dd>{formatMoney(total)}</dd>
        </div>
      </dl>

      {children}

      <p className="summary-note">
        <ShieldIcon size={15} />
        Secure checkout &middot; 30-day easy returns
      </p>
    </aside>
  );
}
