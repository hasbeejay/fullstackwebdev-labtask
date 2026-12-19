import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useStore } from '../context/StoreContext';
import { useSectionNav } from '../hooks/useSectionNav';
import { getProductGradient } from '../data/seed';
import { formatPrice } from '../utils/order';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  StarIcon,
  TruckIcon,
} from './Icons';
import Stars from './Stars';

const COLLAGE_AVATARS = [
  { from: '#8b5cf6', to: '#6366f1', label: 'A' },
  { from: '#fb7185', to: '#f97316', label: 'M' },
  { from: '#34d399', to: '#0d9488', label: 'S' },
];

export default function Hero() {
  const { products, user, cartCount } = useStore();
  const goToSection = useSectionNav();

  const stats = useMemo(() => {
    const ratingCount = products.reduce(
      (sum, product) => sum + (product.reviewsCount || 0),
      0,
    );
    const weightedRating = products.reduce(
      (sum, product) => sum + product.rating * (product.reviewsCount || 0),
      0,
    );
    const average = ratingCount ? weightedRating / ratingCount : 4.8;
    return {
      productCount: products.length,
      ratingCount,
      average,
    };
  }, [products]);

  const heroProducts = useMemo(() => {
    const pick = (id, index) =>
      products.find((product) => product.id === id) || products[index];
    return {
      primary: pick(1, 0),
      secondary: pick(3, 1),
      tertiary: pick(8, 2),
    };
  }, [products]);

  const primary = heroProducts.primary;
  const secondary = heroProducts.secondary;
  const tertiary = heroProducts.tertiary;

  return (
    <section className="hero">
      <div className="hero-glow hero-glow--one" aria-hidden="true" />
      <div className="hero-glow hero-glow--two" aria-hidden="true" />
      <div className="hero-grid-lines" aria-hidden="true" />

      <div className="container hero-grid">
        <div className="hero-copy">
          <span className="eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            Small-batch goods · Season 2026
          </span>

          <h1 className="hero-title">
            Good things,
            <br />
            <em>picked by hand.</em>
          </h1>

          <p className="hero-lead">
            Headphones that last, bags that survive trails and desk gear that
            makes late-night coding kinder. Every item is tested by us before it
            is listed.
          </p>

          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => goToSection('products')}
            >
              Shop the collection
              <ArrowRightIcon size={18} />
            </button>
            <Link
              to={user ? '/cart' : '/signup'}
              className="btn btn-secondary btn-lg"
            >
              {user ? `View your bag${cartCount ? ` (${cartCount})` : ''}` : 'Create an account'}
            </Link>
          </div>

          <div className="hero-proof">
            <div className="avatar-stack" aria-hidden="true">
              {COLLAGE_AVATARS.map((avatar) => (
                <span
                  key={avatar.label}
                  className="avatar avatar--sm avatar--ring"
                  style={{
                    background: `linear-gradient(135deg, ${avatar.from}, ${avatar.to})`,
                  }}
                >
                  {avatar.label}
                </span>
              ))}
              <span className="avatar avatar--sm avatar--ring avatar--count">
                +2k
              </span>
            </div>
            <div className="hero-proof-text">
              <span className="hero-proof-stars">
                <Stars rating={stats.average} size={15} />
                <strong>{stats.average.toFixed(1)}</strong>
              </span>
              <span>
                Loved by {stats.ratingCount.toLocaleString('en-US')}+ happy shoppers
              </span>
            </div>
          </div>

          <dl className="hero-stats">
            <div className="hero-stat">
              <dt>{stats.productCount} items</dt>
              <dd>curated catalogue</dd>
            </div>
            <div className="hero-stat">
              <dt>{stats.average.toFixed(1)} / 5</dt>
              <dd>average rating</dd>
            </div>
            <div className="hero-stat">
              <dt>30 days</dt>
              <dd>free returns</dd>
            </div>
          </dl>
        </div>

        <div className="hero-visual" aria-hidden="true">
          <div className="hero-canvas">
            <div className="collage-blob" />

            {primary && (
              <article className="collage-card collage-card--a">
                <div
                  className="collage-media"
                  style={{ background: getProductGradient(primary.id) }}
                >
                  {primary.badge && (
                    <span className="product-badge">{primary.badge}</span>
                  )}
                  <span className="collage-emoji">{primary.emoji}</span>
                </div>
                <div className="collage-info">
                  <div>
                    <span className="collage-category">{primary.category}</span>
                    <p className="collage-name">{primary.name}</p>
                  </div>
                  <span className="collage-price">{formatPrice(primary.price)}</span>
                </div>
              </article>
            )}

            {secondary && (
              <article className="collage-card collage-card--b">
                <div
                  className="collage-media collage-media--small"
                  style={{ background: getProductGradient(secondary.id) }}
                >
                  {secondary.badge && (
                    <span className="product-badge">{secondary.badge}</span>
                  )}
                  <span className="collage-emoji">{secondary.emoji}</span>
                </div>
                <div className="collage-info">
                  <div>
                    <span className="collage-category">{secondary.category}</span>
                    <p className="collage-name">{secondary.name}</p>
                  </div>
                  <span className="collage-price">{formatPrice(secondary.price)}</span>
                </div>
              </article>
            )}

            {tertiary && (
              <article className="collage-card collage-card--c">
                <div
                  className="collage-mini-media"
                  style={{ background: getProductGradient(tertiary.id) }}
                >
                  <span>{tertiary.emoji}</span>
                </div>
                <div className="collage-mini-info">
                  <p className="collage-name">{tertiary.name}</p>
                  <span className="collage-price">{formatPrice(tertiary.price)}</span>
                </div>
              </article>
            )}

            <div className="collage-float collage-float--rating">
              <span className="collage-float-icon">
                <StarIcon size={15} />
              </span>
              <div>
                <strong>4.9 average rating</strong>
                <span>from verified buyers</span>
              </div>
            </div>

            <div className="collage-float collage-float--shipping">
              <span className="collage-float-icon collage-float-icon--mint">
                <TruckIcon size={16} />
              </span>
              <div>
                <strong>Free shipping</strong>
                <span>on orders over $150</span>
              </div>
            </div>

            <span className="collage-shop-chip">
              Explore the edit <ArrowUpRightIcon size={15} />
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
