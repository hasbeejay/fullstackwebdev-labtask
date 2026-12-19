import { StarIcon } from './Icons';

/** Fractional star rating rendered with a clipped overlay per star. */
export default function Stars({ rating = 0, size = 16, className = '' }) {
  const normalized = Math.max(0, Math.min(5, Number(rating) || 0));

  return (
    <span
      className={`stars ${className}`.trim()}
      role="img"
      aria-label={`${normalized.toFixed(1)} out of 5 stars`}
    >
      {[0, 1, 2, 3, 4].map((index) => {
        const fill = Math.max(0, Math.min(1, normalized - index));
        return (
          <span
            className="star"
            key={index}
            style={{ width: size, height: size }}
          >
            <StarIcon size={size} className="star-base" />
            <span className="star-fill" style={{ width: `${fill * 100}%` }}>
              <StarIcon size={size} />
            </span>
          </span>
        );
      })}
    </span>
  );
}
