export const FREE_SHIPPING_THRESHOLD = 150;
export const FLAT_SHIPPING = 12;
export const TAX_RATE = 0.08;

export function formatPrice(value) {
  const amount = Number(value) || 0;
  return Number.isInteger(amount) ? `$${amount}` : `$${amount.toFixed(2)}`;
}

export function formatMoney(value) {
  return `$${(Number(value) || 0).toFixed(2)}`;
}

export function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

/** Turn localStorage cart entries into rich line items using the catalogue. */
export function buildCartLines(cart, products) {
  return cart
    .map((entry) => {
      const product = products.find((item) => item.id === entry.productId);
      if (!product) return null;
      const quantity = Math.max(1, Number(entry.quantity) || 1);
      return {
        product,
        productId: product.id,
        quantity,
        lineTotal: roundMoney(product.price * quantity),
      };
    })
    .filter(Boolean);
}

export function calculateTotals(lines) {
  const subtotal = roundMoney(
    lines.reduce((sum, line) => sum + line.lineTotal, 0),
  );
  const shipping =
    subtotal === 0 || subtotal >= FREE_SHIPPING_THRESHOLD ? 0 : FLAT_SHIPPING;
  const tax = roundMoney(subtotal * TAX_RATE);
  const total = roundMoney(subtotal + shipping + tax);
  const remainingForFreeShipping = Math.max(
    0,
    roundMoney(FREE_SHIPPING_THRESHOLD - subtotal),
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((subtotal / FREE_SHIPPING_THRESHOLD) * 100),
  );

  return {
    subtotal,
    shipping,
    tax,
    total,
    remainingForFreeShipping,
    freeShippingProgress,
  };
}

export function getInitials(name = '') {
  const parts = String(name).trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'U';
  return parts
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('');
}

export function formatDate(value) {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return '';
  return new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  }).format(date);
}

export function readJsonStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeJsonStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage can be unavailable in private mode — ignore */
  }
}
