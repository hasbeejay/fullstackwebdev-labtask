import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useSectionNav } from '../hooks/useSectionNav';
import { ArrowRightIcon, SparklesIcon } from './Icons';

export default function Footer() {
  const { notify, apiOnline, apiChecked } = useStore();
  const goToSection = useSectionNav();
  const [email, setEmail] = useState('');

  const handleSubscribe = (event) => {
    event.preventDefault();
    const clean = email.trim();
    if (!clean) return;
    notify(`You're on the list! Look out for drops at ${clean}.`);
    setEmail('');
  };

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div className="footer-brand">
            <Link to="/" className="brand brand--footer" aria-label="hasbeejay's Marketplace home">
              <span className="brand-mark" aria-hidden="true">
                <SparklesIcon size={19} />
              </span>
              <span className="brand-text">
                <span className="brand-name">hasbeejay&rsquo;s</span>
                <span className="brand-sub">Marketplace</span>
              </span>
            </Link>
            <p className="footer-copy">
              Small-batch goods for desks, kitchens and trails — picked by hand,
              tested by us, and backed by a complete NestJS request pipeline.
            </p>
            <div className="footer-status">
              <span
                className={`status-dot ${apiOnline ? 'status-dot--live' : 'status-dot--demo'}`}
                aria-hidden="true"
              />
              {apiChecked
                ? apiOnline
                  ? 'NestJS API connected'
                  : 'Demo mode · API offline'
                : 'Checking NestJS API…'}
            </div>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Explore</h3>
            <ul className="footer-links">
              <li>
                <button type="button" className="footer-link" onClick={() => goToSection('products')}>
                  All products
                </button>
              </li>
              <li>
                <button type="button" className="footer-link" onClick={() => goToSection('reviews')}>
                  Customer reviews
                </button>
              </li>
              <li>
                <Link to="/cart" className="footer-link">
                  Your bag
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="footer-link">
                  Checkout
                </Link>
              </li>
            </ul>
          </div>

          <div className="footer-col">
            <h3 className="footer-heading">Account</h3>
            <ul className="footer-links">
              <li>
                <Link to="/login" className="footer-link">
                  Log in
                </Link>
              </li>
              <li>
                <Link to="/signup" className="footer-link">
                  Create an account
                </Link>
              </li>
              <li>
                <Link to="/cart" className="footer-link">
                  Shopping bag
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="footer-link">
                  Secure checkout
                </Link>
              </li>
            </ul>
          </div>

          <div className="footer-newsletter">
            <h3 className="footer-heading">Stay in the loop</h3>
            <p className="footer-copy footer-copy--small">
              New drops, restocks and members-only offers. No noise, just the
              good stuff.
            </p>
            <form className="newsletter-form" onSubmit={handleSubscribe}>
              <label htmlFor="footer-email" className="sr-only">
                Email address
              </label>
              <input
                id="footer-email"
                type="email"
                className="input newsletter-input"
                placeholder="you@example.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
              <button
                type="submit"
                className="btn btn-primary newsletter-submit"
                aria-label="Subscribe to the newsletter"
              >
                <ArrowRightIcon size={17} />
              </button>
            </form>
            <p className="footer-fineprint">
              By subscribing you agree to our friendly privacy policy.
            </p>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2026 hasbeejay&rsquo;s Marketplace. All rights reserved.</p>
          <p className="footer-tech">
            <span>React 19</span>
            <span>Vite</span>
            <span>NestJS</span>
            <span>PostgreSQL</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
