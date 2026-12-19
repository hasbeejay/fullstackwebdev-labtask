import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { apiRequest } from '../api/client';
import {
  DEFAULT_CART,
  DEFAULT_PRODUCTS,
  DEFAULT_REVIEWS,
} from '../data/seed';
import {
  buildCartLines,
  calculateTotals,
  readJsonStorage,
  writeJsonStorage,
} from '../utils/order';

const THEME_KEY = 'ecom-theme';
const CART_KEY = 'ecom-cart-v2';
const USER_KEY = 'ecom-user-v2';
const REVIEWS_KEY = 'ecom-reviews-v2';
const LAST_ORDER_KEY = 'ecom-last-order-v2';
const FAVORITES_KEY = 'ecom-favorites-v1';

const StoreContext = createContext(null);

function getInitialTheme() {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    /* ignore */
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

export function StoreProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [reviews, setReviews] = useState(() => {
    const saved = readJsonStorage(REVIEWS_KEY, null);
    return Array.isArray(saved) && saved.length ? saved : DEFAULT_REVIEWS;
  });
  const [cart, setCart] = useState(() =>
    readJsonStorage(CART_KEY, DEFAULT_CART),
  );
  const [user, setUser] = useState(() => readJsonStorage(USER_KEY, null));
  const [favorites, setFavorites] = useState(() => {
    const saved = readJsonStorage(FAVORITES_KEY, []);
    return Array.isArray(saved) ? saved : [];
  });
  const [lastOrder, setLastOrder] = useState(() =>
    readJsonStorage(LAST_ORDER_KEY, null),
  );
  const [apiOnline, setApiOnline] = useState(false);
  const [apiChecked, setApiChecked] = useState(false);
  const [toast, setToast] = useState(null);
  const toastTimer = useRef(null);

  /* ---------- Theme ---------- */
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#0a0912' : '#f6f4ef');
    }
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((current) => (current === 'dark' ? 'light' : 'dark'));
  }, []);

  /* ---------- Persistence ---------- */
  useEffect(() => {
    writeJsonStorage(CART_KEY, cart);
  }, [cart]);
  useEffect(() => {
    writeJsonStorage(REVIEWS_KEY, reviews);
  }, [reviews]);
  useEffect(() => {
    writeJsonStorage(FAVORITES_KEY, favorites);
  }, [favorites]);
  useEffect(() => {
    if (user) writeJsonStorage(USER_KEY, user);
    else {
      try {
        localStorage.removeItem(USER_KEY);
      } catch {
        /* ignore */
      }
    }
  }, [user]);
  useEffect(() => {
    if (lastOrder) writeJsonStorage(LAST_ORDER_KEY, lastOrder);
  }, [lastOrder]);

  /* ---------- Toast ---------- */
  const dismissToast = useCallback(() => {
    window.clearTimeout(toastTimer.current);
    setToast(null);
  }, []);

  const notify = useCallback((message, tone = 'success') => {
    window.clearTimeout(toastTimer.current);
    setToast({ id: Date.now(), message, tone });
    toastTimer.current = window.setTimeout(() => setToast(null), 3400);
  }, []);

  useEffect(
    () => () => {
      window.clearTimeout(toastTimer.current);
    },
    [],
  );

  /* ---------- Load catalogue from NestJS API (with demo fallback) ---------- */
  useEffect(() => {
    let cancelled = false;

    async function loadCatalogue() {
      try {
        const [apiProducts, apiReviews] = await Promise.all([
          apiRequest('/products'),
          apiRequest('/reviews'),
        ]);
        if (cancelled) return;
        if (Array.isArray(apiProducts) && apiProducts.length) {
          setProducts(apiProducts);
        }
        if (Array.isArray(apiReviews) && apiReviews.length) {
          setReviews(apiReviews);
        }
        setApiOnline(true);
      } catch {
        if (!cancelled) setApiOnline(false);
      } finally {
        if (!cancelled) setApiChecked(true);
      }
    }

    loadCatalogue();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSyncError = useCallback((error) => {
    if (error?.isNetworkError) setApiOnline(false);
  }, []);

  /* ---------- Cart ---------- */
  const addToCart = useCallback(
    (productId, quantity = 1) => {
      const product = products.find((item) => item.id === productId);
      if (!product) return false;

      const existing = cart.find((item) => item.productId === productId);
      const current = existing?.quantity ?? 0;
      const nextQuantity = Math.min(product.stock, current + quantity);

      if (nextQuantity === current) {
        notify(`Only ${product.stock} in stock for ${product.name}.`, 'error');
        return false;
      }

      setCart((previous) =>
        existing
          ? previous.map((item) =>
              item.productId === productId
                ? { ...item, quantity: nextQuantity }
                : item,
            )
          : [...previous, { productId, quantity: nextQuantity }],
      );

      notify(`${product.name} added to your bag.`);

      if (apiOnline) {
        const userId = user?.id ?? 1;
        apiRequest(`/cart/${userId}/items`, {
          method: 'POST',
          user,
          body: { productId, quantity },
        }).catch(handleSyncError);
      }
      return true;
    },
    [apiOnline, cart, handleSyncError, notify, products, user],
  );

  const updateQuantity = useCallback(
    (productId, quantity) => {
      const product = products.find((item) => item.id === productId);
      const max = product?.stock || 1;
      const clamped = Math.max(1, Math.min(max, Math.round(Number(quantity) || 1)));
      setCart((previous) =>
        previous.map((item) =>
          item.productId === productId ? { ...item, quantity: clamped } : item,
        ),
      );
    },
    [products],
  );

  const removeFromCart = useCallback(
    (productId) => {
      const product = products.find((item) => item.id === productId);
      setCart((previous) =>
        previous.filter((item) => item.productId !== productId),
      );
      notify(
        product ? `${product.name} removed from your bag.` : 'Item removed.',
        'info',
      );
      if (apiOnline) {
        const userId = user?.id ?? 1;
        apiRequest(`/cart/${userId}/items/${productId}`, {
          method: 'DELETE',
          user,
        }).catch(handleSyncError);
      }
    },
    [apiOnline, handleSyncError, notify, products, user],
  );

  const clearCart = useCallback(() => {
    setCart([]);
    if (apiOnline) {
      const userId = user?.id ?? 1;
      apiRequest(`/cart/${userId}`, { method: 'DELETE', user }).catch(
        handleSyncError,
      );
    }
  }, [apiOnline, handleSyncError, user]);

  const cartLines = useMemo(
    () => buildCartLines(cart, products),
    [cart, products],
  );
  const totals = useMemo(() => calculateTotals(cartLines), [cartLines]);
  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart],
  );

  /* ---------- Wishlist ---------- */
  const toggleFavorite = useCallback(
    (productId) => {
      const product = products.find((item) => item.id === productId);
      setFavorites((previous) => {
        const exists = previous.includes(productId);
        if (product) {
          notify(
            exists
              ? `${product.name} removed from saved items.`
              : `${product.name} saved for later.`,
            'info',
          );
        }
        return exists
          ? previous.filter((id) => id !== productId)
          : [...previous, productId];
      });
    },
    [notify, products],
  );

  /* ---------- Reviews ---------- */
  const submitReview = useCallback(
    async ({ productId, author, rating, comment }) => {
      const product = products.find((item) => item.id === productId);
      if (!product) throw new Error('Please choose a product.');

      let created = {
        id: Date.now(),
        productId,
        productName: product.name,
        author: author.trim(),
        rating: Number(rating),
        comment: comment.trim(),
        verified: true,
        createdAt: new Date().toISOString(),
      };

      if (apiOnline) {
        try {
          const apiReview = await apiRequest('/reviews', {
            method: 'POST',
            user,
            body: { productId, author: author.trim(), rating: Number(rating), comment: comment.trim() },
          });
          if (apiReview && typeof apiReview === 'object') {
            created = {
              ...created,
              ...apiReview,
              productName: apiReview.productName || product.name,
            };
          }
        } catch (error) {
          if (error?.isApiError) throw error;
          setApiOnline(false);
        }
      }

      setReviews((previous) => [created, ...previous]);
      notify('Thanks! Your review is now live.');
      return created;
    },
    [apiOnline, notify, products, user],
  );

  /* ---------- Auth ---------- */
  const login = useCallback(
    async (email, password) => {
      let payload;
      try {
        payload = await apiRequest('/auth/login', {
          method: 'POST',
          body: { email, password },
        });
      } catch (error) {
        if (error?.isApiError) throw error;
        setApiOnline(false);
        payload = {
          user: {
            id: 1,
            name: email.split('@')[0] || 'Demo Shopper',
            email,
          },
          token: 'demo-1',
        };
      }

      const session = {
        ...payload.user,
        token: payload.token || `demo-${payload.user.id}`,
      };
      setUser(session);
      notify(`Welcome back, ${String(session.name).split(' ')[0]}!`);
      return session;
    },
    [notify],
  );

  const signup = useCallback(
    async ({ firstName, lastName, email, password }) => {
      const name = `${firstName} ${lastName}`.trim();
      let account;
      try {
        account = await apiRequest('/auth/register', {
          method: 'POST',
          body: { name, email, password },
        });
      } catch (error) {
        if (error?.isApiError) throw error;
        setApiOnline(false);
        account = { id: 1, name, email };
      }

      const session = {
        ...account,
        name: account?.name || name,
        token: `demo-${account?.id ?? 1}`,
      };
      setUser(session);
      notify(`Welcome to the marketplace, ${firstName}!`);
      return session;
    },
    [notify],
  );

  const logout = useCallback(() => {
    setUser(null);
    notify('You have been logged out.', 'info');
  }, [notify]);

  /* ---------- Orders ---------- */
  const placeOrder = useCallback(
    async (customer, paymentMethod) => {
      const lines = buildCartLines(cart, products);
      if (!lines.length) throw new Error('Your bag is empty.');

      const orderTotals = calculateTotals(lines);
      const localOrder = {
        id: Date.now(),
        createdAt: new Date().toISOString(),
        customer: {
          name: customer.name.trim(),
          email: customer.email.trim(),
          address: customer.address.trim(),
          city: customer.city.trim(),
          zip: customer.zip.trim(),
        },
        paymentMethod,
        items: lines.map((line) => ({
          productId: line.productId,
          name: line.product.name,
          emoji: line.product.emoji,
          quantity: line.quantity,
          unitPrice: line.product.price,
          lineTotal: line.lineTotal,
        })),
        subtotal: orderTotals.subtotal,
        shipping: orderTotals.shipping,
        tax: orderTotals.tax,
        total: orderTotals.total,
        status: 'placed',
        source: 'demo',
      };

      let order = localOrder;

      if (apiOnline) {
        try {
          const apiOrder = await apiRequest(`/users/${user?.id ?? 1}/orders`, {
            method: 'POST',
            user,
            body: {
              customer: localOrder.customer,
              paymentMethod,
              items: lines.map((line) => ({
                productId: line.productId,
                quantity: line.quantity,
              })),
            },
          });
          order = {
            ...localOrder,
            id: apiOrder?.id ?? localOrder.id,
            status: apiOrder?.status ?? 'placed',
            createdAt: apiOrder?.createdAt ?? localOrder.createdAt,
            source: 'api',
          };
        } catch (error) {
          if (error?.isApiError) throw error;
          setApiOnline(false);
        }
      }

      setLastOrder(order);
      setCart([]);
      notify('Order placed — thank you for shopping with us!');
      return order;
    },
    [apiOnline, cart, notify, products, user],
  );

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      products,
      reviews,
      apiOnline,
      apiChecked,
      cart,
      cartLines,
      cartCount,
      totals,
      user,
      favorites,
      lastOrder,
      toast,
      notify,
      dismissToast,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleFavorite,
      submitReview,
      login,
      signup,
      logout,
      placeOrder,
    }),
    [
      theme,
      toggleTheme,
      products,
      reviews,
      apiOnline,
      apiChecked,
      cart,
      cartLines,
      cartCount,
      totals,
      user,
      favorites,
      lastOrder,
      toast,
      notify,
      dismissToast,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toggleFavorite,
      submitReview,
      login,
      signup,
      logout,
      placeOrder,
    ],
  );

  return (
    <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) {
    throw new Error('useStore must be used inside a <StoreProvider>.');
  }
  return context;
}
