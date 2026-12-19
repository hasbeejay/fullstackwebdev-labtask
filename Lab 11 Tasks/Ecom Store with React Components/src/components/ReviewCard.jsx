import { CheckIcon } from './Icons';
import Stars from './Stars';
import { formatDate, getInitials } from '../utils/order';

const AVATAR_TONES = [
  ['#8b5cf6', '#6366f1'],
  ['#fb7185', '#f97316'],
  ['#34d399', '#0d9488'],
  ['#fbbf24', '#ea580c'],
  ['#38bdf8', '#4f46e5'],
  ['#f472b6', '#be185d'],
];

export default function ReviewCard({ review, index = 0, product }) {
  const [from, to] = AVATAR_TONES[index % AVATAR_TONES.length];
  const name = review.author || 'Verified buyer';
  const productName = review.productName || product?.name || 'Marketplace purchase';
  const emoji = product?.emoji;

  return (
    <article
      className="review-card"
      style={{ '--reveal-delay': `${Math.min(index, 5) * 65}ms` }}
    >
      <div className="review-top">
        <Stars rating={review.rating} size={15} />
        <span className="review-verified">
          <CheckIcon size={12} /> Verified
        </span>
      </div>

      <blockquote className="review-quote">
        &ldquo;{review.comment}&rdquo;
      </blockquote>

      <footer className="review-footer">
        <span
          className="avatar"
          style={{
            background: `linear-gradient(135deg, ${from}, ${to})`,
          }}
          aria-hidden="true"
        >
          {getInitials(name)}
        </span>
        <div className="review-author">
          <strong>{name}</strong>
          <span>
            {emoji ? `${emoji} ` : ''}
            {productName}
          </span>
        </div>
        {review.createdAt && (
          <time className="review-date" dateTime={review.createdAt}>
            {formatDate(review.createdAt)}
          </time>
        )}
      </footer>
    </article>
  );
}
