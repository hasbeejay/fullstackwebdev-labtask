import { Link, useLocation } from 'react-router-dom';
import {
  ArrowRightIcon,
  CheckIcon,
  MapPinIcon,
  ShieldIcon,
} from '../components/Icons';
import Steps from '../components/Steps';
import { useStore } from '../context/StoreContext';
import { getProductGradient } from '../data/seed';
import { formatDate, formatMoney } from '../utils/order';

const TIMELINE = ['Confirmed', 'Packed', 'On its way', 'Delivered'];

export default function SuccessPage() {
  const { lastOrder, products } = useStore();
  const location = useLocation();
  const order = location.state?.order || lastOrder;

  const firstName = order?.customer?.name
    ? String(order.customer.name).trim().split(/\s+/)[0]
    : '';
  const paymentLabel =
    order?.paymentMethod === 'cash-on-delivery'
      ? 'Cash on delivery'
      : 'Credit / debit card';

  let estimatedDelivery = '';
  if (order?.createdAt) {
    const date = new Date(order.createdAt);
    if (!Number.isNaN(date.getTime())) {
      date.setDate(date.getDate() + 4);
      estimatedDelivery = formatDate(date);
    }
  }

  return (
    <section className="page-section success-page">
      <div className="container">
        <div className="success-steps">
          <Steps current={3} />
        </div>

        <div className="success-card panel">
          <div className="success-burst" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>

          <span className="success-check" aria-hidden="true">
            <CheckIcon size={34} />
          </span>
          <span className="kicker">Order confirmed</span>
          <h1 className="success-title">
            Thank you{firstName ? `, ${firstName}` : ''}!
          </h1>
          <p className="success-sub">
            {order
              ? 'Your order is in good hands. A confirmation email is on its way and your parcel ships within three days.'
              : 'Your order is confirmed. Head back to the shop to keep exploring the collection.'}
          </p>

          {order ? (
            <>
              <div className="success-ref">
                <div>
                  <span>Order number</span>
                  <strong>#{order.id}</strong>
                </div>
                <span
                  className={`source-badge ${
                    order.source === 'api' ? 'source-badge--live' : ''
                  }`}
                >
                  <span className="source-badge-dot" aria-hidden="true" />
                  {order.source === 'api'
                    ? 'Synced with NestJS + PostgreSQL'
                    : 'Demo confirmation'}
                </span>
              </div>

              <div className="success-meta-grid">
                <div className="success-meta">
                  <span>Total paid</span>
                  <strong>{formatMoney(order.total)}</strong>
                </div>
                <div className="success-meta">
                  <span>Payment</span>
                  <strong>{paymentLabel}</strong>
                </div>
                <div className="success-meta">
                  <span>Placed on</span>
                  <strong>{formatDate(order.createdAt)}</strong>
                </div>
                <div className="success-meta">
                  <span>Estimated delivery</span>
                  <strong>{estimatedDelivery || '2–4 business days'}</strong>
                </div>
              </div>

              {order.items?.length > 0 && (
                <div className="success-items">
                  <h2 className="success-section-title">In this order</h2>
                  <ul>
                    {order.items.map((item) => {
                      const product = products.find(
                        (candidate) => candidate.id === item.productId,
                      );
                      const emoji = item.emoji || product?.emoji || '📦';
                      return (
                        <li key={item.productId} className="success-item">
                          <span
                            className="success-item-media"
                            style={{
                              background: getProductGradient(item.productId),
                            }}
                            aria-hidden="true"
                          >
                            {emoji}
                          </span>
                          <span className="success-item-info">
                            <strong>{item.name || product?.name || 'Product'}</strong>
                            <small>Quantity {item.quantity}</small>
                          </span>
                          <span className="success-item-price">
                            {formatMoney(item.lineTotal)}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <div className="success-address">
                <span className="success-address-icon" aria-hidden="true">
                  <MapPinIcon size={18} />
                </span>
                <div>
                  <strong>Shipping to</strong>
                  <span>
                    {order.customer.name} &middot; {order.customer.address},{' '}
                    {order.customer.city} {order.customer.zip}
                  </span>
                </div>
              </div>

              <ol className="order-timeline" aria-label="Order progress">
                {TIMELINE.map((label, index) => (
                  <li
                    key={label}
                    className={`order-timeline-step ${
                      index === 0 ? 'is-active' : ''
                    }`}
                  >
                    <span className="order-timeline-dot" aria-hidden="true">
                      {index === 0 ? <CheckIcon size={12} /> : index + 1}
                    </span>
                    <span>{label}</span>
                  </li>
                ))}
              </ol>
            </>
          ) : (
            <p className="success-empty">
              We couldn&rsquo;t find a recent order in this browser. Add
              something to your bag and check out to see a confirmation here.
            </p>
          )}

          <div className="success-actions">
            <Link to="/" className="btn btn-primary btn-lg">
              Continue shopping <ArrowRightIcon size={18} />
            </Link>
          </div>

          <p className="success-note">
            <ShieldIcon size={15} /> Need a hand? 30-day easy returns on every
            order.
          </p>
        </div>
      </div>
    </section>
  );
}
