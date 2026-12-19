import { useMemo, useState } from 'react';
import { useStore } from '../context/StoreContext';
import ReviewCard from './ReviewCard';
import ReviewForm from './ReviewForm';
import Stars from './Stars';

export default function ReviewsSection() {
  const { reviews, products } = useStore();
  const [showAll, setShowAll] = useState(false);

  const average = useMemo(() => {
    if (!reviews.length) return 0;
    return (
      reviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) /
      reviews.length
    );
  }, [reviews]);

  const catalogueRatings = useMemo(
    () => products.reduce((sum, product) => sum + (product.reviewsCount || 0), 0),
    [products],
  );

  const visibleReviews = showAll ? reviews : reviews.slice(0, 4);
  const hasMore = reviews.length > 4;

  return (
    <section id="reviews" className="section reviews-section">
      <div className="container">
        <div className="section-head section-head--reviews">
          <div className="section-head-copy">
            <span className="kicker">Loved by shoppers</span>
            <h2 className="section-title">
              What customers <em>say</em>
            </h2>
            <p className="section-sub">
              Real reviews from verified buyers — the good, the honest and the
              tiny details that matter.
            </p>
          </div>

          <div className="reviews-summary">
            <div className="reviews-summary-score">
              {average.toFixed(1)}
              <span>/5</span>
            </div>
            <div className="reviews-summary-meta">
              <Stars rating={average} size={18} />
              <p>
                Based on <strong>{reviews.length}</strong> featured review
                {reviews.length === 1 ? '' : 's'}
              </p>
              <span>
                {catalogueRatings.toLocaleString('en-US')} ratings across the
                catalogue
              </span>
            </div>
          </div>
        </div>

        <div className="reviews-layout">
          <div className="reviews-main">
            <div className="reviews-grid">
              {visibleReviews.map((review, index) => (
                <ReviewCard
                  key={review.id ?? `${review.author}-${index}`}
                  review={review}
                  index={index}
                  product={products.find(
                    (product) => product.id === review.productId,
                  )}
                />
              ))}
            </div>

            {hasMore && (
              <button
                type="button"
                className="btn btn-secondary reviews-more"
                onClick={() => setShowAll((value) => !value)}
              >
                {showAll
                  ? 'Show fewer reviews'
                  : `Show all ${reviews.length} reviews`}
              </button>
            )}
          </div>

          <aside className="review-form-card">
            <ReviewForm />
          </aside>
        </div>
      </div>
    </section>
  );
}
