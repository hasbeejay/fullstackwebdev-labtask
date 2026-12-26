import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CardIcon,
  LockIcon,
  PackageIcon,
} from '../components/Icons';
import OrderSummary from '../components/OrderSummary';
import Steps from '../components/Steps';
import { useStore } from '../context/StoreContext';
import { useSectionNav } from '../hooks/useSectionNav';
import { formatMoney } from '../utils/order';

const REQUIRED_FIELDS = [
  ['name', 'full name'],
  ['email', 'email address'],
  ['phone', 'phone number'],
  ['address', 'street address'],
  ['city', 'city'],
  ['zip', 'postal code'],
];

export default function CheckoutPage() {
  const {
    cartLines,
    totals,
    placeOrder,
    user,
    apiOnline,
  } = useStore();
  const navigate = useNavigate();
  const goToSection = useSectionNav();

  const demo = import.meta.env.VITE_PUBLIC_DEMO === 'true';
  const [form, setForm] = useState(demo ? {
    name: 'Demo Buyer', email: 'demo@marketplace.test', phone: '00000000000',
    address: 'Test Street', city: 'Islamabad', zip: '44000', payment: 'cod',
  } : {
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    zip: '',
    payment: 'card',
    card: '',
    expiry: '',
    cvc: '',
  });
  const [formError, setFormError] = useState('');
  const [placing, setPlacing] = useState(false);

  const updateField = (key) => (event) => {
    setForm((previous) => ({ ...previous, [key]: event.target.value }));
  };

  const handleCardChange = (event) => {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 16);
    const formatted = digits.replace(/(.{4})/g, '$1 ').trim();
    setForm((previous) => ({ ...previous, card: formatted }));
  };

  const handleExpiryChange = (event) => {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 4);
    const formatted =
      digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
    setForm((previous) => ({ ...previous, expiry: formatted }));
  };

  const handleCvcChange = (event) => {
    const digits = event.target.value.replace(/\D/g, '').slice(0, 4);
    setForm((previous) => ({ ...previous, cvc: digits }));
  };

  const showError = (message) => {
    setFormError(message);
    window.setTimeout(() => {
      document
        .getElementById('checkout-error')
        ?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, 60);
  };

  const validate = () => {
    for (const [key, label] of REQUIRED_FIELDS) {
      if (!String(form[key] || '').trim()) {
        return `Please enter your ${label}.`;
      }
    }
    if (!/^\S+@\S+\.\S+$/.test(form.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (form.payment === 'card') {
      const digits = form.card.replace(/\s/g, '');
      if (digits.length < 12) return 'Please enter a valid card number.';
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiry)) {
        return 'Please enter the card expiry as MM/YY.';
      }
      if (!/^\d{3,4}$/.test(form.cvc)) {
        return 'Please enter a valid CVC.';
      }
    }
    return '';
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (placing) return;

    const validationError = validate();
    if (validationError) {
      showError(validationError);
      return;
    }

    setFormError('');
    setPlacing(true);

    try {
      const order = await placeOrder(
        {
          name: form.name,
          email: form.email,
          address: form.address,
          city: form.city,
          zip: form.zip,
        },
        form.payment === 'card' ? 'card' : 'cash-on-delivery',
      );
      navigate('/success', { replace: true, state: { order } });
    } catch (error) {
      setPlacing(false);
      showError(
        error?.message || 'Something went wrong placing your order. Please try again.',
      );
    }
  };

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-head">
          <div className="page-head-copy">
            <span className="kicker">Checkout</span>
            <h1 className="page-title">
              Where should we <em>send it?</em>
            </h1>
            <p className="page-sub">
              Shipping details, payment and a final peek at your order — all in
              one calm step.
            </p>
          </div>
          <Steps current={2} />
        </div>

        {cartLines.length === 0 ? (
          <div className="empty-state panel">
            <div className="empty-illustration" aria-hidden="true">
              <span className="empty-bag">
                <PackageIcon size={42} />
              </span>
            </div>
            <span className="kicker">Nothing to check out</span>
            <h2 className="empty-title">Your bag is empty</h2>
            <p className="empty-text">
              Add a few favourites to your bag first, then come back here to
              complete your order.
            </p>
            <div className="empty-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => goToSection('products')}
              >
                Browse the collection <ArrowRightIcon size={18} />
              </button>
              <Link to="/cart" className="btn btn-secondary btn-lg">
                <ArrowLeftIcon size={17} /> Back to bag
              </Link>
            </div>
          </div>
        ) : (
          <form
            id="checkout-form"
            className="checkout-layout"
            onSubmit={handleSubmit}
            noValidate
          >
            {demo ? (
              <section className="panel checkout-panel">
                <h2>Lab checkout</h2>
                <p>This shared demo uses a fictional buyer and address. No payment or delivery will occur.</p>
                {formError && <p role="alert">{formError}</p>}
              </section>
            ) : <div className="checkout-main">
              <section className="panel checkout-panel">
                <div className="checkout-section-head">
                  <span className="step-badge">1</span>
                  <div>
                    <h2 className="panel-title">Contact &amp; shipping</h2>
                    <p className="panel-sub">
                      We&rsquo;ll send order updates to your email and phone.
                    </p>
                  </div>
                </div>

                <div className="form-grid">
                  <div className="field field--full">
                    <label htmlFor="name" className="field-label">
                      Full name
                    </label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      className="input"
                      placeholder="Haseeb Jalil"
                      value={form.name}
                      onChange={updateField('name')}
                      autoComplete="name"
                      required
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="email" className="field-label">
                      Email address
                    </label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      className="input"
                      placeholder="you@example.com"
                      value={form.email}
                      onChange={updateField('email')}
                      autoComplete="email"
                      required
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="phone" className="field-label">
                      Phone
                    </label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      className="input"
                      placeholder="+92 300 1234567"
                      value={form.phone}
                      onChange={updateField('phone')}
                      autoComplete="tel"
                      required
                    />
                  </div>

                  <div className="field field--full">
                    <label htmlFor="address" className="field-label">
                      Street address
                    </label>
                    <input
                      id="address"
                      name="address"
                      type="text"
                      className="input"
                      placeholder="House 12, Street 4, F-8/3"
                      value={form.address}
                      onChange={updateField('address')}
                      autoComplete="street-address"
                      required
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="city" className="field-label">
                      City
                    </label>
                    <input
                      id="city"
                      name="city"
                      type="text"
                      className="input"
                      placeholder="Islamabad"
                      value={form.city}
                      onChange={updateField('city')}
                      autoComplete="address-level2"
                      required
                    />
                  </div>

                  <div className="field">
                    <label htmlFor="zip" className="field-label">
                      Postal code
                    </label>
                    <input
                      id="zip"
                      name="zip"
                      type="text"
                      className="input"
                      placeholder="44000"
                      value={form.zip}
                      onChange={updateField('zip')}
                      autoComplete="postal-code"
                      required
                    />
                  </div>
                </div>
              </section>

              <section className="panel checkout-panel">
                <div className="checkout-section-head">
                  <span className="step-badge">2</span>
                  <div>
                    <h2 className="panel-title">Payment</h2>
                    <p className="panel-sub">
                      All transactions are encrypted and secure.
                    </p>
                  </div>
                </div>

                <div
                  className="pay-options"
                  role="radiogroup"
                  aria-label="Payment method"
                >
                  <label
                    className={`pay-option ${form.payment === 'card' ? 'is-selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="card"
                      className="sr-only"
                      checked={form.payment === 'card'}
                      onChange={() =>
                        setForm((previous) => ({ ...previous, payment: 'card' }))
                      }
                    />
                    <span className="pay-radio" aria-hidden="true" />
                    <span className="pay-icon">
                      <CardIcon size={20} />
                    </span>
                    <span className="pay-copy">
                      <strong>Credit / debit card</strong>
                      <small>Visa, Mastercard, Amex</small>
                    </span>
                  </label>

                  <label
                    className={`pay-option ${form.payment === 'cod' ? 'is-selected' : ''}`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value="cod"
                      className="sr-only"
                      checked={form.payment === 'cod'}
                      onChange={() =>
                        setForm((previous) => ({ ...previous, payment: 'cod' }))
                      }
                    />
                    <span className="pay-radio" aria-hidden="true" />
                    <span className="pay-icon">
                      <PackageIcon size={20} />
                    </span>
                    <span className="pay-copy">
                      <strong>Cash on delivery</strong>
                      <small>Pay when it arrives</small>
                    </span>
                  </label>
                </div>

                {form.payment === 'card' ? (
                  <div className="form-grid card-fields">
                    <div className="field field--full">
                      <label htmlFor="card" className="field-label">
                        Card number
                      </label>
                      <input
                        id="card"
                        name="card"
                        type="text"
                        className="input"
                        placeholder="1234 5678 9012 3456"
                        value={form.card}
                        onChange={handleCardChange}
                        inputMode="numeric"
                        autoComplete="cc-number"
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="expiry" className="field-label">
                        Expiry
                      </label>
                      <input
                        id="expiry"
                        name="expiry"
                        type="text"
                        className="input"
                        placeholder="MM/YY"
                        value={form.expiry}
                        onChange={handleExpiryChange}
                        inputMode="numeric"
                        autoComplete="cc-exp"
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="cvc" className="field-label">
                        CVC
                      </label>
                      <input
                        id="cvc"
                        name="cvc"
                        type="text"
                        className="input"
                        placeholder="123"
                        value={form.cvc}
                        onChange={handleCvcChange}
                        inputMode="numeric"
                        autoComplete="cc-csc"
                      />
                    </div>
                  </div>
                ) : (
                  <div className="cod-note">
                    <span className="cod-note-icon" aria-hidden="true">
                      <PackageIcon size={19} />
                    </span>
                    <p>
                      <strong>Pay when it arrives.</strong> Please keep the exact
                      amount ready for the courier. We&rsquo;ll text you a
                      delivery window before the parcel ships.
                    </p>
                  </div>
                )}
              </section>
            </div>}

            <OrderSummary
              lines={cartLines}
              totals={totals}
              title="Your order"
              showItems
            >
              {formError && (
                <p id="checkout-error" className="form-error" role="alert">
                  {formError}
                </p>
              )}

              <button
                type="submit"
                className="btn btn-primary btn-lg btn-block summary-cta"
                disabled={placing}
              >
                {placing ? (
                  'Placing your order…'
                ) : (
                  <>
                    <LockIcon size={16} /> Place order &middot;{' '}
                    {formatMoney(totals.total)}
                  </>
                )}
              </button>

              <Link to="/cart" className="btn btn-ghost btn-block">
                <ArrowLeftIcon size={16} /> Back to bag
              </Link>

              <p className="checkout-sync-note">
                {apiOnline
                  ? 'Order syncs to the NestJS API + PostgreSQL.'
                  : 'Demo mode — order confirmation is saved in your browser.'}
              </p>
            </OrderSummary>
          </form>
        )}
      </div>
    </section>
  );
}
