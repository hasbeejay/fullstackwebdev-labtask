import { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { getProductGradient } from '../data/seed';
import { formatPrice } from '../utils/order';
import {
  CloseIcon,
  HeartIcon,
  RefreshIcon,
  ShieldIcon,
  TruckIcon,
} from './Icons';
import QuantityStepper from './QuantityStepper';
import Stars from './Stars';

export default function ProductQuickView({ product, onClose }) {
  const { addToCart, favorites, toggleFavorite } = useStore();
  const [quantity, setQuantity] = useState(1);
  const closeRef = useRef(null);

  useEffect(() => {
    setQuantity(1);
    const previouslyFocused = document.activeElement;
    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = previousOverflow;
      if (previouslyFocused instanceof HTMLElement) previouslyFocused.focus();
    };
  }, [onClose, product.id]);

  if (!product) return null;

  const isFavorite = favorites.includes(product.id);
  const lowStock = product.stock > 0 && product.stock <= 10;
  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    const added = addToCart(product.id, quantity);
    if (added) onClose();
  };

  return (
    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="quick-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="quick-view-title"
        aria-describedby="quick-view-desc"
      >
        <button
          ref={closeRef}
          type="button"
          className="icon-btn modal-close"
          onClick={onClose}
          aria-label="Close quick view"
        >
          <CloseIcon size={18} />
        </button>

        <div
          className="quick-modal-media"
          style={{ background: getProductGradient(product.id) }}
        >
          {product.badge && (
            <span className="product-badge">{product.badge}</span>
          )}
          <span className="quick-modal-emoji" aria-hidden="true">
            {product.emoji}
          </span>
        </div>

        <div className="quick-modal-body">
          <div className="quick-modal-topline">
            <span className="category-pill">{product.category}</span>
            <button
              type="button"
              className={`wishlist-btn wishlist-btn--inline ${isFavorite ? 'is-active' : ''}`}
              onClick={() => toggleFavorite(product.id)}
              aria-pressed={isFavorite}
              aria-label={
                isFavorite
                  ? `Remove ${product.name} from saved items`
                  : `Save ${product.name} for later`
              }
            >
              <HeartIcon size={17} filled={isFavorite} />
            </button>
          </div>

          <h2 id="quick-view-title" className="quick-modal-title">
            {product.name}
          </h2>

          <div className="product-rating">
            <Stars rating={product.rating} size={16} />
            <span className="rating-value">
              {Number(product.rating).toFixed(1)}
            </span>
            <span className="rating-count">
              ({product.reviewsCount?.toLocaleString?.('en-US') ?? 0} reviews)
            </span>
          </div>

          <p id="quick-view-desc" className="quick-modal-desc">
            {product.description}
          </p>

          <ul className="quick-perks">
            <li>
              <TruckIcon size={16} /> Free shipping over $150
            </li>
            <li>
              <RefreshIcon size={16} /> 30-day easy returns
            </li>
            <li>
              <ShieldIcon size={16} /> Secure checkout
            </li>
          </ul>

          <div className="quick-modal-buy">
            <div>
              <span className="quick-price-label">Price</span>
              <p className="quick-modal-price">{formatPrice(product.price)}</p>
              <span
                className={`stock-pill ${lowStock ? 'stock-pill--low' : ''} ${
                  outOfStock ? 'stock-pill--out' : ''
                }`}
              >
                {outOfStock
                  ? 'Sold out'
                  : lowStock
                    ? `Only ${product.stock} left in stock`
                    : `${product.stock} in stock`}
              </span>
            </div>

            <div className="quick-modal-actions">
              <QuantityStepper
                value={quantity}
                min={1}
                max={Math.max(1, product.stock)}
                onChange={setQuantity}
                label={`Quantity for ${product.name}`}
              />
              <button
                type="button"
                className="btn btn-primary btn-lg btn-block"
                onClick={handleAdd}
                disabled={outOfStock}
              >
                Add {quantity > 1 ? `${quantity} ` : ''}to bag
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
