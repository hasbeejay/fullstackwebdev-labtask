import { getProductGradient } from '../data/seed';
import { formatMoney, formatPrice } from '../utils/order';
import { TrashIcon } from './Icons';
import QuantityStepper from './QuantityStepper';

export default function CartItem({ line, onQuantityChange, onRemove }) {
  const { product, quantity, lineTotal } = line;

  return (
    <article className="cart-item">
      <div
        className="cart-item-media"
        style={{ background: getProductGradient(product.id) }}
        aria-hidden="true"
      >
        <span>{product.emoji}</span>
      </div>

      <div className="cart-item-info">
        <span className="category-pill">{product.category}</span>
        <h3 className="cart-item-name">{product.name}</h3>
        <p className="cart-item-meta">
          {formatPrice(product.price)} each &middot;{' '}
          {product.stock <= 10
            ? `Only ${product.stock} left`
            : `${product.stock} in stock`}
        </p>
        <div className="cart-item-mobile-buy">
          <QuantityStepper
            value={quantity}
            min={1}
            max={product.stock}
            onChange={onQuantityChange}
            size="sm"
            label={`Quantity for ${product.name}`}
          />
          <span className="cart-item-mobile-price">{formatMoney(lineTotal)}</span>
        </div>
      </div>

      <div className="cart-item-qty">
        <QuantityStepper
          value={quantity}
          min={1}
          max={product.stock}
          onChange={onQuantityChange}
          size="sm"
          label={`Quantity for ${product.name}`}
        />
      </div>

      <div className="cart-item-total">{formatMoney(lineTotal)}</div>

      <button
        type="button"
        className="icon-btn cart-remove"
        onClick={onRemove}
        aria-label={`Remove ${product.name} from bag`}
        title="Remove item"
      >
        <TrashIcon size={17} />
      </button>
    </article>
  );
}
