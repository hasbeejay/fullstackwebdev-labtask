import { Link } from 'react-router-dom';
import CartItem from '../components/CartItem';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  BagIcon,
  ShieldIcon,
  TrashIcon,
} from '../components/Icons';
import OrderSummary from '../components/OrderSummary';
import Steps from '../components/Steps';
import { useStore } from '../context/StoreContext';
import { useSectionNav } from '../hooks/useSectionNav';

export default function CartPage() {
  const {
    cartLines,
    totals,
    updateQuantity,
    removeFromCart,
    clearCart,
    notify,
    user,
  } = useStore();
  const goToSection = useSectionNav();

  const handleClear = () => {
    clearCart();
    notify('Your bag is now empty.', 'info');
  };

  const itemCount = cartLines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <section className="page-section">
      <div className="container">
        <div className="page-head">
          <div className="page-head-copy">
            <span className="kicker">Your bag</span>
            <h1 className="page-title">
              Almost <em>yours.</em>
            </h1>
            <p className="page-sub">
              Take a moment to review your picks — your bag is saved
              automatically, so you can come back any time.
            </p>
          </div>
          <Steps current={1} />
        </div>

        {cartLines.length === 0 ? (
          <div className="empty-state panel">
            <div className="empty-illustration" aria-hidden="true">
              <span className="empty-emoji empty-emoji--one">🎧</span>
              <span className="empty-emoji empty-emoji--two">🎒</span>
              <span className="empty-emoji empty-emoji--three">💡</span>
              <span className="empty-bag">
                <BagIcon size={42} />
              </span>
            </div>
            <span className="kicker">Nothing here yet</span>
            <h2 className="empty-title">Your bag is feeling light</h2>
            <p className="empty-text">
              Add a few small-batch favourites and they&rsquo;ll show up right
              here, ready whenever you are.
            </p>
            <div className="empty-actions">
              <button
                type="button"
                className="btn btn-primary btn-lg"
                onClick={() => goToSection('products')}
              >
                Browse the collection <ArrowRightIcon size={18} />
              </button>
              {!user && (
                <Link to="/signup" className="btn btn-secondary btn-lg">
                  Create an account
                </Link>
              )}
            </div>
          </div>
        ) : (
          <div className="cart-layout">
            <section className="panel cart-panel" aria-label="Items in your bag">
              <div className="panel-head">
                <div>
                  <h2 className="panel-title">Your picks</h2>
                  <p className="panel-sub">
                    {itemCount} {itemCount === 1 ? 'item' : 'items'} ready to go
                  </p>
                </div>
                <button
                  type="button"
                  className="text-btn text-btn--danger"
                  onClick={handleClear}
                >
                  <TrashIcon size={15} /> Clear bag
                </button>
              </div>

              <div className="cart-list">
                {cartLines.map((line) => (
                  <CartItem
                    key={line.productId}
                    line={line}
                    onQuantityChange={(quantity) =>
                      updateQuantity(line.productId, quantity)
                    }
                    onRemove={() => removeFromCart(line.productId)}
                  />
                ))}
              </div>

              <div className="cart-panel-footer">
                <button
                  type="button"
                  className="btn btn-ghost"
                  onClick={() => goToSection('products')}
                >
                  <ArrowLeftIcon size={17} /> Continue shopping
                </button>
                <span className="secure-note">
                  <ShieldIcon size={15} /> Free 30-day returns on everything
                </span>
              </div>
            </section>

            <OrderSummary lines={cartLines} totals={totals}>
              <Link
                to="/checkout"
                className="btn btn-primary btn-lg btn-block summary-cta"
              >
                Proceed to checkout <ArrowRightIcon size={18} />
              </Link>
              {!user && (
                <Link to="/login" className="summary-subcta">
                  Have an account? <strong>Log in</strong> for faster checkout
                </Link>
              )}
            </OrderSummary>
          </div>
        )}
      </div>
    </section>
  );
}
