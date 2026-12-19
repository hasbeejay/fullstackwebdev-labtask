import { useEffect, useRef, useState } from 'react';
import { useStore } from '../context/StoreContext';
import { getProductGradient } from '../data/seed';
import { formatPrice } from '../utils/order';
import { CheckIcon, HeartIcon, PlusIcon } from './Icons';
import Stars from './Stars';

export default function ProductCard({ product, index = 0, onQuickView }) {
  const { addToCart, favorites, toggleFavorite } = useStore();
  const [justAdded, setJustAdded] = useState(false);
  const resetTimer = useRef(null);

  useEffect(
    () => () => {
      window.clearTimeout(resetTimer.current);
    },
    [],
  );

  const isFavorite = favorites.includes(product.id);
  const lowStock = product.stock > 0 && product.stock <= 10;
  const outOfStock = product.stock <= 0;

  const handleAdd = () => {
    const added = addToCart(product.id, 1);
    if (!added) return;
    setJustAdded(true);
    window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setJustAdded(false), 1500);
  };

  return (
    <article
      className="product-card"
      style={{ '--reveal-delay': `${Math.min(index, 7) * 55}ms` }}
    >
      <div
        className="product-media"
        style={{ background: getProductGradient(product.id) }}
      >
        {product.badge && (
          <span className="product-badge">{product.badge}</span>
        )}
        <button
          type="button"
          className={`wishlist-btn ${isFavorite ? 'is-active' : ''}`}
          onClick={() => toggleFavorite(product.id)}
          aria-label={
            isFavorite
              ? `Remove ${product.name} from saved items`
              : `Save ${product.name} for later`
          }
          aria-pressed={isFavorite}
          title={isFavorite ? 'Saved' : 'Save for later'}
        >
          <HeartIcon size={17} filled={isFavorite} />
        </button>
        <span className="product-emoji" aria-hidden="true">
          {product.emoji}
        </span>
        <button
          type="button"
          className="quick-view-btn"
          onClick={() => onQuickView?.(product)}
        >
          Quick view
        </button>
      </div>

      <div className="product-body">
        <div className="product-meta">
          <span className="category-pill">{product.category}</span>
          <span
            className={`stock-pill ${lowStock ? 'stock-pill--low' : ''} ${
              outOfStock ? 'stock-pill--out' : ''
            }`}
          >
            {outOfStock
              ? 'Sold out'
              : lowStock
                ? `Only ${product.stock} left`
                : `${product.stock} in stock`}
          </span>
        </div>

        <h3 className="product-name">{product.name}</h3>
        <p className="product-desc">{product.description}</p>

        <div className="product-rating">
          <Stars rating={product.rating} size={15} />
          <span className="rating-value">{Number(product.rating).toFixed(1)}</span>
          <span className="rating-count">
            ({product.reviewsCount?.toLocaleString?.('en-US') ?? 0})
          </span>
        </div>

        <div className="product-footer">
          <span className="product-price">{formatPrice(product.price)}</span>
          <button
            type="button"
            className={`btn add-btn ${justAdded ? 'is-added' : ''}`}
            onClick={handleAdd}
            disabled={outOfStock}
          >
            {justAdded ? (
              <>
                <CheckIcon size={16} /> Added
              </>
            ) : (
              <>
                <PlusIcon size={16} /> Add to bag
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
