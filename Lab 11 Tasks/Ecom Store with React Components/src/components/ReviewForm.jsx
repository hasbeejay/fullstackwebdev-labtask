import { useState } from 'react';
import { useStore } from '../context/StoreContext';
import { ChevronDownIcon, SparklesIcon, StarIcon } from './Icons';

const RATING_LABELS = {
  1: 'Meh',
  2: 'Okay',
  3: 'Good',
  4: 'Great',
  5: 'Loved it',
};

function StarPicker({ value, onChange }) {
  const [hovered, setHovered] = useState(0);
  const active = hovered || value;

  return (
    <div className="star-picker" role="radiogroup" aria-label="Your rating">
      <div className="star-picker-buttons">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={value === star}
            aria-label={`${star} star${star > 1 ? 's' : ''} — ${RATING_LABELS[star]}`}
            className={`star-choice ${star <= active ? 'is-on' : ''}`}
            onClick={() => onChange(star)}
            onMouseEnter={() => setHovered(star)}
            onMouseLeave={() => setHovered(0)}
            onFocus={() => setHovered(star)}
            onBlur={() => setHovered(0)}
          >
            <StarIcon size={23} filled={star <= active} />
          </button>
        ))}
      </div>
      <span className="star-picker-label">{RATING_LABELS[value] || 'Pick a rating'}</span>
    </div>
  );
}

export default function ReviewForm() {
  const { products, submitReview, user } = useStore();
  const defaultProductId = products[0]?.id ?? '';
  const [productId, setProductId] = useState(defaultProductId);
  const [author, setAuthor] = useState(user?.name || '');
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const selectedProductId = products.some(
    (product) => product.id === Number(productId),
  )
    ? productId
    : defaultProductId;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const cleanAuthor = author.trim();
    const cleanComment = comment.trim();

    if (!selectedProductId) {
      setError('Please choose a product to review.');
      return;
    }
    if (cleanAuthor.length < 2) {
      setError('Please tell us your name (at least 2 characters).');
      return;
    }
    if (cleanComment.length < 6) {
      setError('Tell us a little more about your experience (at least 6 characters).');
      return;
    }

    setSubmitting(true);
    try {
      await submitReview({
        productId: Number(selectedProductId),
        author: cleanAuthor,
        rating,
        comment: cleanComment,
      });
      setComment('');
      setRating(5);
      if (!user) setAuthor('');
    } catch (submitError) {
      setError(
        submitError?.message || 'Could not publish your review. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="review-form" onSubmit={handleSubmit} noValidate>
      <div className="review-form-head">
        <span className="review-form-icon" aria-hidden="true">
          <SparklesIcon size={18} />
        </span>
        <div>
          <h3 className="review-form-title">Share your experience</h3>
          <p className="review-form-sub">
            Bought something lately? Help the next shopper decide.
          </p>
        </div>
      </div>

      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}

      <div className="field">
        <label htmlFor="review-product" className="field-label">
          Product
        </label>
        <div className="select-wrap">
          <select
            id="review-product"
            className="select"
            value={selectedProductId}
            onChange={(event) => setProductId(event.target.value)}
          >
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
          <ChevronDownIcon size={16} className="select-chevron" />
        </div>
      </div>

      <div className="field">
        <label htmlFor="review-author" className="field-label">
          Your name
        </label>
        <input
          id="review-author"
          type="text"
          className="input"
          placeholder="e.g. Haseeb J."
          value={author}
          onChange={(event) => setAuthor(event.target.value)}
          minLength={2}
          maxLength={60}
          autoComplete="name"
          required
        />
      </div>

      <div className="field">
        <span className="field-label">Your rating</span>
        <StarPicker value={rating} onChange={setRating} />
      </div>

      <div className="field">
        <div className="field-label-row">
          <label htmlFor="review-comment" className="field-label">
            Your review
          </label>
          <span className="field-counter">{comment.length}/400</span>
        </div>
        <textarea
          id="review-comment"
          className="textarea"
          rows={4}
          placeholder="How does it fit into your day?"
          value={comment}
          onChange={(event) => setComment(event.target.value)}
          minLength={6}
          maxLength={400}
          required
        />
      </div>

      <button
        type="submit"
        className="btn btn-primary btn-lg btn-block"
        disabled={submitting}
      >
        {submitting ? 'Publishing…' : 'Publish review'}
      </button>
      <p className="review-form-note">
        Reviews sync to the NestJS API when it is running, otherwise they are
        saved right in your browser.
      </p>
    </form>
  );
}
