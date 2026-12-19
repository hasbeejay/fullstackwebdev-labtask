import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useSectionNav } from '../hooks/useSectionNav';
import { getInitials } from '../utils/order';
import {
  BagIcon,
  CloseIcon,
  LogoutIcon,
  MenuIcon,
  MoonIcon,
  SparklesIcon,
  SunIcon,
  UserIcon,
} from './Icons';

export default function Navbar() {
  const {
    theme,
    toggleTheme,
    cartCount,
    user,
    logout,
  } = useStore();
  const location = useLocation();
  const goToSection = useSectionNav();
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  const handleSection = (id) => {
    setMobileOpen(false);
    goToSection(id);
  };

  return (
    <header className="site-header">
      <div className="topbar">
        <div className="container topbar-inner">
          <span className="topbar-item">
            <SparklesIcon size={14} />
            Free express shipping over $150
          </span>
          <span className="topbar-dot" aria-hidden="true">
            ·
          </span>
          <span className="topbar-item topbar-item--muted">
            30-day easy returns on every order
          </span>
          <span className="topbar-pill">New season drop is live</span>
        </div>
      </div>

      <div className="navbar">
        <div className="container navbar-inner">
          <Link to="/" className="brand" aria-label="hasbeejay's Marketplace home">
            <span className="brand-mark" aria-hidden="true">
              <SparklesIcon size={19} />
            </span>
            <span className="brand-text">
              <span className="brand-name">hasbeejay&rsquo;s</span>
              <span className="brand-sub">Marketplace</span>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Primary navigation">
            <Link
              to="/"
              className={`nav-link ${location.pathname === '/' ? 'is-active' : ''}`}
            >
              Home
            </Link>
            <button
              type="button"
              className="nav-link"
              onClick={() => handleSection('products')}
            >
              Shop
            </button>
            <button
              type="button"
              className="nav-link"
              onClick={() => handleSection('reviews')}
            >
              Reviews
            </button>
          </nav>

          <div className="nav-actions">
            <button
              type="button"
              className="icon-btn theme-toggle"
              onClick={toggleTheme}
              aria-label={
                theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'
              }
              title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            >
              {theme === 'dark' ? <SunIcon size={18} /> : <MoonIcon size={18} />}
            </button>

            {user ? (
              <div className="account-chip">
                <span className="avatar avatar--sm" aria-hidden="true">
                  {getInitials(user.name)}
                </span>
                <span className="account-chip-name">
                  {String(user.name).split(' ')[0]}
                </span>
                <button
                  type="button"
                  className="account-logout"
                  onClick={logout}
                  aria-label="Log out"
                  title="Log out"
                >
                  <LogoutIcon size={16} />
                </button>
              </div>
            ) : (
              <div className="header-auth">
                <Link to="/login" className="nav-link nav-link--text">
                  Log in
                </Link>
                <Link to="/signup" className="btn btn-primary btn-sm">
                  Sign up
                </Link>
              </div>
            )}

            <Link
              to="/cart"
              className={`cart-btn ${location.pathname === '/cart' ? 'is-active' : ''}`}
              aria-label={`Shopping bag, ${cartCount} ${
                cartCount === 1 ? 'item' : 'items'
              }`}
            >
              <BagIcon size={19} />
              <span className="cart-btn-label">Bag</span>
              {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
            </Link>

            <button
              type="button"
              className="icon-btn menu-toggle"
              onClick={() => setMobileOpen((open) => !open)}
              aria-expanded={mobileOpen}
              aria-controls="mobile-menu"
              aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            >
              {mobileOpen ? <CloseIcon size={20} /> : <MenuIcon size={20} />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div id="mobile-menu" className="mobile-panel">
            <div className="container">
              <nav className="mobile-nav" aria-label="Mobile navigation">
                <Link
                  to="/"
                  className="mobile-link"
                  onClick={() => setMobileOpen(false)}
                >
                  Home
                </Link>
                <button
                  type="button"
                  className="mobile-link"
                  onClick={() => handleSection('products')}
                >
                  Shop the collection
                </button>
                <button
                  type="button"
                  className="mobile-link"
                  onClick={() => handleSection('reviews')}
                >
                  Customer reviews
                </button>
                <Link
                  to="/cart"
                  className="mobile-link"
                  onClick={() => setMobileOpen(false)}
                >
                  Your bag {cartCount > 0 ? `(${cartCount})` : ''}
                </Link>
              </nav>

              <div className="mobile-account">
                {user ? (
                  <div className="mobile-user">
                    <span className="avatar avatar--sm" aria-hidden="true">
                      {getInitials(user.name)}
                    </span>
                    <span className="mobile-user-text">
                      <strong>{user.name}</strong>
                      <small>{user.email}</small>
                    </span>
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => {
                        logout();
                        setMobileOpen(false);
                      }}
                    >
                      <LogoutIcon size={15} /> Log out
                    </button>
                  </div>
                ) : (
                  <div className="mobile-auth-actions">
                    <Link
                      to="/login"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setMobileOpen(false)}
                    >
                      <UserIcon size={15} /> Log in
                    </Link>
                    <Link
                      to="/signup"
                      className="btn btn-primary btn-sm"
                      onClick={() => setMobileOpen(false)}
                    >
                      Sign up
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  );
}
