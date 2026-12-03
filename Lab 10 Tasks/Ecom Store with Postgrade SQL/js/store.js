'use strict';

(() => {
  const API_BASE = 'http://localhost:3000/api';
  const THEME_KEY = 'ecom-theme';
  const CART_KEY = 'ecom-cart-v2';
  const USER_KEY = 'ecom-user-v2';
  const REVIEWS_KEY = 'ecom-reviews-v2';
  const LAST_ORDER_KEY = 'ecom-last-order-v2';

  const GRADIENTS = {
    1: 'tw-from-indigo-300 tw-to-blue-500',
    2: 'tw-from-amber-200 tw-to-orange-400',
    3: 'tw-from-emerald-300 tw-to-teal-500',
    4: 'tw-from-rose-200 tw-to-pink-400',
    5: 'tw-from-sky-300 tw-to-indigo-500',
    6: 'tw-from-yellow-200 tw-to-red-400',
    7: 'tw-from-lime-200 tw-to-green-500',
    8: 'tw-from-violet-300 tw-to-fuchsia-500',
    9: 'tw-from-slate-400 tw-to-indigo-600',
    10: 'tw-from-cyan-300 tw-to-blue-500',
    11: 'tw-from-amber-300 tw-to-stone-500',
    12: 'tw-from-teal-300 tw-to-emerald-600',
  };

  const DEFAULT_PRODUCTS = [
    { id: 1, name: 'Aurora Wireless Headphones', category: 'Audio', price: 129, rating: 4.9, reviewsCount: 312, emoji: '🎧', badge: 'Bestseller', description: 'Active noise-cancelling over-ear headphones with 40-hour battery life.', stock: 24 },
    { id: 2, name: 'Linen Lounge Chair', category: 'Home', price: 249, rating: 4.8, reviewsCount: 148, emoji: '🪑', badge: 'Top Rated', description: 'Ergonomic lounge chair upholstered in breathable Belgian linen.', stock: 8 },
    { id: 3, name: 'Trailblazer Backpack', category: 'Outdoor', price: 89, rating: 4.9, reviewsCount: 274, emoji: '🎒', badge: 'Bestseller', description: 'Weather-resistant 28L pack with padded laptop sleeve and YKK zips.', stock: 31 },
    { id: 4, name: 'Ceramic Pour-Over Set', category: 'Kitchen', price: 54, rating: 4.7, reviewsCount: 195, emoji: '☕', description: 'Hand-glazed stoneware coffee dripper paired with a thermal mug.', stock: 16 },
    { id: 5, name: 'Chrono Smartwatch', category: 'Tech', price: 199, rating: 4.8, reviewsCount: 221, emoji: '⌚', badge: 'New', description: 'AMOLED fitness & notification watch with 10-day battery and GPS.', stock: 12 },
    { id: 6, name: 'Sunset Sneakers', category: 'Fashion', price: 119, rating: 4.7, reviewsCount: 164, emoji: '👟', description: 'Featherweight breathable knit sneakers for daily city miles.', stock: 19 },
    { id: 7, name: 'Botanica Plant Trio', category: 'Home', price: 39, rating: 4.9, reviewsCount: 289, emoji: '🪴', description: 'Three low-maintenance air-purifying desk plants in matte pots.', stock: 40 },
    { id: 8, name: 'Lumen Desk Lamp', category: 'Home', price: 45, rating: 4.8, reviewsCount: 207, emoji: '💡', badge: 'Popular', description: 'Stepless warm-to-cool LED task lamp with USB-C charging port.', stock: 27 },
    { id: 9, name: 'Keystone Mechanical Keyboard', category: 'Tech', price: 149, rating: 4.9, reviewsCount: 183, emoji: '⌨️', badge: 'New', description: 'Hot-swappable 75% wireless mechanical keyboard with tactile switches.', stock: 14 },
    { id: 10, name: 'Nomad Insulated Tumbler', category: 'Kitchen', price: 32, rating: 4.8, reviewsCount: 142, emoji: '🥤', description: 'Double-wall vacuum stainless tumbler that keeps drinks cold for 24h.', stock: 52 },
    { id: 11, name: 'Timber Monitor Stand', category: 'Tech', price: 78, rating: 4.7, reviewsCount: 96, emoji: '🖥️', description: 'Solid walnut desk shelf with hidden cable channel and pen tray.', stock: 11 },
    { id: 12, name: 'Alpine Merino Beanie', category: 'Fashion', price: 34, rating: 4.8, reviewsCount: 118, emoji: '🧶', badge: 'Limited', description: 'Ultra-soft 100% merino wool knit beanie for crisp mornings.', stock: 22 },
  ];

  const DEFAULT_REVIEWS = [
    { id: 1, productId: 1, productName: 'Aurora Wireless Headphones', author: 'Amina R.', rating: 5, comment: 'Battery lasts the whole week and the fit is comfortable for long study sessions.' },
    { id: 2, productId: 3, productName: 'Trailblazer Backpack', author: 'Daniyal K.', rating: 5, comment: 'Carried it through a four-day trek. Zips, straps and stitching all held up.' },
    { id: 3, productId: 4, productName: 'Ceramic Pour-Over Set', author: 'Sara M.', rating: 4, comment: 'Beautiful glaze and my morning coffee tastes cleaner. Packaging was a bit heavy.' },
    { id: 4, productId: 9, productName: 'Keystone Mechanical Keyboard', author: 'Zainab T.', rating: 5, comment: 'Crisp tactile feedback without waking up the whole house. Bluetooth switches cleanly.' },
    { id: 5, productId: 8, productName: 'Lumen Desk Lamp', author: 'Bilal H.', rating: 5, comment: 'Warm light mode saves my eyes during late-night NestJS debugging sessions.' },
    { id: 6, productId: 5, productName: 'Chrono Smartwatch', author: 'Hira S.', rating: 5, comment: 'Screen is super bright outdoors and I only charge it once every nine days.' },
  ];

  let products = [...DEFAULT_PRODUCTS];
  let apiOnline = false;

  const esc = (str) =>
    String(str).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---- Theme / Dark Mode ---- */
  function applyTheme(theme) {
    document.documentElement.dataset.theme = theme;
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.textContent = theme === 'dark' ? '☀️' : '🌙';
      btn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
      btn.title = theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
    }
  }

  function initTheme() {
    let saved = null;
    try { saved = localStorage.getItem(THEME_KEY); } catch {}
    const prefersDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    applyTheme(saved === 'dark' || saved === 'light' ? saved : (prefersDark ? 'dark' : 'light'));

    const btn = document.getElementById('theme-toggle');
    if (btn) {
      btn.addEventListener('click', () => {
        const next = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
        applyTheme(next);
        try { localStorage.setItem(THEME_KEY, next); } catch {}
      });
    }
  }

  /* ---- Toast ---- */
  function showToast(msg) {
    let el = document.getElementById('store-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'store-toast';
      el.className = 'store-toast';
      el.setAttribute('role', 'status');
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 2600);
  }

  /* ---- Storage & API Helpers ---- */
  function getUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch { return null; }
  }

  function setUser(user, token) {
    try { localStorage.setItem(USER_KEY, JSON.stringify({ ...user, token })); } catch {}
  }

  function getAuthHeaders() {
    const user = getUser();
    const uid = user?.id ?? 1;
    const token = user?.token ?? `demo-${uid}`;
    return {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
      'x-user-id': String(uid),
    };
  }

  async function apiFetch(path, options = {}) {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { ...getAuthHeaders(), ...(options.headers || {}) },
    });
    const json = await res.json();
    if (!res.ok || json.success === false) {
      const msg = Array.isArray(json.message) ? json.message.join(', ') : (json.message || 'Request failed');
      throw new Error(msg);
    }
    return json.data !== undefined ? json.data : json;
  }

  function getCart() {
    try {
      const raw = localStorage.getItem(CART_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return [
      { productId: 1, quantity: 1 },
      { productId: 3, quantity: 2 },
      { productId: 4, quantity: 1 },
    ];
  }

  function saveCart(items) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(items)); } catch {}
    updateCartBadge();
  }

  function updateCartBadge() {
    const count = getCart().reduce((sum, item) => sum + item.quantity, 0);
    document.querySelectorAll('.cart-badge').forEach((el) => { el.textContent = String(count); });
  }

  async function addToCart(productId) {
    const product = products.find((p) => p.id === productId);
    if (!product) return;
    const cart = getCart();
    const existing = cart.find((i) => i.productId === productId);
    if (existing) existing.quantity = Math.min(product.stock, existing.quantity + 1);
    else cart.push({ productId, quantity: 1 });
    saveCart(cart);
    showToast(`Added ${product.name} to cart`);

    if (apiOnline) {
      const uid = getUser()?.id ?? 1;
      apiFetch(`/cart/${uid}/items`, { method: 'POST', body: JSON.stringify({ productId, quantity: 1 }) }).catch(() => {});
    }
  }

  /* ---- Shop Page (ecom.html) ---- */
  function renderProductsGrid() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    const activeCat = document.querySelector('.filter-pill.active')?.dataset.category || 'All';
    const search = (document.getElementById('product-search')?.value || '').trim().toLowerCase();
    const sort = document.getElementById('product-sort')?.value || 'featured';

    let list = products.filter((p) => {
      const catOk = activeCat === 'All' || p.category === activeCat;
      const searchOk = !search || p.name.toLowerCase().includes(search) || p.description.toLowerCase().includes(search);
      return catOk && searchOk;
    });

    if (sort === 'price-asc') list.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') list.sort((a, b) => b.price - a.price);
    else if (sort === 'rating') list.sort((a, b) => b.rating - a.rating);

    const countEl = document.getElementById('products-count');
    if (countEl) countEl.textContent = `Showing ${list.length} of ${products.length} products`;

    if (!list.length) {
      grid.innerHTML = `<div class="col-12"><div class="bg-white rounded-4 p-5 text-center border">No matching products found. Try clearing your filters.</div></div>`;
      return;
    }

    grid.innerHTML = list.map((p) => `
      <div class="col-6 col-lg-3">
        <article class="card product-card h-100 border-0">
          <div class="product-thumb tw-h-48 tw-rounded-t-2xl tw-bg-gradient-to-br ${GRADIENTS[p.id] || 'tw-from-indigo-300 tw-to-blue-500'} tw-flex tw-items-center tw-justify-center tw-text-7xl">
            ${p.badge ? `<span class="product-badge">${esc(p.badge)}</span>` : ''}
            <span class="product-thumb-emoji">${p.emoji}</span>
          </div>
          <div class="card-body d-flex flex-column">
            <div class="d-flex justify-content-between align-items-center mb-2">
              <span class="badge rounded-pill text-bg-light">${esc(p.category)}</span>
              <span class="small text-secondary">${p.stock} in stock</span>
            </div>
            <h3 class="h6 fw-bold mb-1">${esc(p.name)}</h3>
            <p class="small text-secondary mb-2">${esc(p.description)}</p>
            <p class="text-warning small mb-2" aria-label="Rated ${p.rating} out of 5">
              ★★★★★ <span class="text-secondary">${p.rating} (${p.reviewsCount || 0})</span>
            </p>
            <div class="d-flex align-items-center justify-content-between mt-auto pt-2">
              <span class="h5 mb-0 fw-bold">$${p.price}</span>
              <button type="button" class="btn btn-brand btn-sm px-3" data-add-id="${p.id}">Add to cart</button>
            </div>
          </div>
        </article>
      </div>
    `).join('');

    grid.querySelectorAll('[data-add-id]').forEach((btn) => {
      btn.addEventListener('click', () => addToCart(Number(btn.dataset.addId)));
    });
  }

  function renderReviewsList(reviews) {
    const container = document.getElementById('reviews-grid');
    if (!container) return;
    container.innerHTML = reviews.map((r) => `
      <div class="col-md-4">
        <figure class="review-card h-100 mb-0 p-4">
          <p class="text-warning mb-2" aria-label="${r.rating} out of 5">${'★'.repeat(r.rating)}${'☆'.repeat(5 - r.rating)}</p>
          <blockquote class="mb-3">${esc(r.comment)}</blockquote>
          <figcaption class="small">
            <span class="fw-semibold">${esc(r.author)}</span>
            <span class="text-secondary d-block">Verified &middot; ${esc(r.productName)}</span>
          </figcaption>
        </figure>
      </div>
    `).join('');
  }

  async function initShopPage() {
    const grid = document.getElementById('products-grid');
    if (!grid) return;

    const searchInput = document.getElementById('product-search');
    const sortSelect = document.getElementById('product-sort');
    document.querySelectorAll('.filter-pill').forEach((pill) => {
      pill.addEventListener('click', () => {
        document.querySelectorAll('.filter-pill').forEach((p) => p.classList.remove('active'));
        pill.classList.add('active');
        renderProductsGrid();
      });
    });
    if (searchInput) searchInput.addEventListener('input', renderProductsGrid);
    if (sortSelect) sortSelect.addEventListener('change', renderProductsGrid);

    let reviews = [...DEFAULT_REVIEWS];
    try {
      const saved = localStorage.getItem(REVIEWS_KEY);
      if (saved) reviews = JSON.parse(saved);
    } catch {}

    renderProductsGrid();
    renderReviewsList(reviews);

    // Populate review product selector
    const revSelect = document.getElementById('review-product');
    if (revSelect) {
      revSelect.innerHTML = products.map((p) => `<option value="${p.id}">${esc(p.name)}</option>`).join('');
    }

    const revForm = document.getElementById('review-form');
    if (revForm) {
      revForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const productId = Number(document.getElementById('review-product').value);
        const author = document.getElementById('review-author').value.trim();
        const rating = Number(document.getElementById('review-rating').value);
        const comment = document.getElementById('review-comment').value.trim();
        const product = products.find((p) => p.id === productId);
        if (!product || !author || !comment) return;

        let created = { id: Date.now(), productId, productName: product.name, author, rating, comment };
        if (apiOnline) {
          try {
            created = await apiFetch('/reviews', {
              method: 'POST',
              body: JSON.stringify({ productId, author, rating, comment }),
            });
          } catch {}
        }
        reviews.unshift(created);
        try { localStorage.setItem(REVIEWS_KEY, JSON.stringify(reviews)); } catch {}
        renderReviewsList(reviews);
        revForm.reset();
        showToast('Thanks! Your review has been published.');
      });
    }

    // Try syncing with NestJS API
    try {
      const [apiProducts, apiReviews] = await Promise.all([
        apiFetch('/products'),
        apiFetch('/reviews'),
      ]);
      if (Array.isArray(apiProducts) && apiProducts.length) products = apiProducts;
      if (Array.isArray(apiReviews) && apiReviews.length) reviews = apiReviews;
      apiOnline = true;
      updatePipelineStatus(true);
      renderProductsGrid();
      renderReviewsList(reviews);
    } catch {
      updatePipelineStatus(false);
    }
  }

  function updatePipelineStatus(online) {
    const dot = document.getElementById('pipeline-dot');
    const label = document.getElementById('pipeline-status-text');
    if (dot) dot.classList.toggle('offline', !online);
    if (label) {
      label.textContent = online
        ? 'NestJS Pipeline Live (localhost:3000/api)'
        : 'Demo Mode (Start NestJS backend for live API)';
    }
  }

  /* ---- Cart Page (cart.html) ---- */
  function initCartPage() {
    const listEl = document.getElementById('cart-items-list');
    if (!listEl) return;

    function render() {
      const cart = getCart();
      if (!cart.length) {
        listEl.innerHTML = `<div class="py-5 text-center"><p class="h5 mb-2">Your cart is empty</p><p class="text-secondary mb-3">Add something from the collection to get started.</p><a class="btn btn-brand px-4" href="ecom.html#products">Browse products</a></div>`;
        updateTotals(0);
        return;
      }

      let subtotal = 0;
      listEl.innerHTML = cart.map((entry) => {
        const p = products.find((item) => item.id === entry.productId);
        if (!p) return '';
        const line = p.price * entry.quantity;
        subtotal += line;
        return `
          <div class="cart-item row align-items-center g-3 py-3 border-bottom">
            <div class="col-3 col-md-2">
              <div class="tw-h-20 tw-rounded-2xl tw-bg-gradient-to-br ${GRADIENTS[p.id] || 'tw-from-indigo-300 tw-to-blue-500'} tw-flex tw-items-center tw-justify-center tw-text-4xl">${p.emoji}</div>
            </div>
            <div class="col-9 col-md-4">
              <p class="fw-bold mb-0">${esc(p.name)}</p>
              <p class="small text-secondary mb-0">${esc(p.category)} &middot; $${p.price} each</p>
            </div>
            <div class="col-5 col-md-2">
              <input type="number" class="form-control form-control-sm" data-qty-id="${p.id}" value="${entry.quantity}" min="1" max="${p.stock}" aria-label="Quantity for ${esc(p.name)}">
            </div>
            <div class="col-4 col-md-2 fw-semibold text-md-end">$${line}</div>
            <div class="col-3 col-md-2 text-end">
              <button type="button" class="btn btn-sm btn-outline-danger" data-rm-id="${p.id}">Remove</button>
            </div>
          </div>
        `;
      }).join('');

      updateTotals(subtotal);

      listEl.querySelectorAll('[data-qty-id]').forEach((input) => {
        input.addEventListener('change', () => {
          const id = Number(input.dataset.qtyId);
          const qty = Math.max(1, Number(input.value) || 1);
          const next = getCart().map((i) => (i.productId === id ? { ...i, quantity: qty } : i));
          saveCart(next);
          render();
        });
      });

      listEl.querySelectorAll('[data-rm-id]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const id = Number(btn.dataset.rmId);
          saveCart(getCart().filter((i) => i.productId !== id));
          render();
          showToast('Item removed from cart');
        });
      });
    }

    function updateTotals(subtotal) {
      const shipping = subtotal === 0 || subtotal >= 150 ? 0 : 12;
      const tax = Math.round(subtotal * 0.08 * 100) / 100;
      const total = Math.round((subtotal + shipping + tax) * 100) / 100;
      const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
      set('summary-subtotal', `$${subtotal.toFixed(2)}`);
      set('summary-shipping', shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`);
      set('summary-tax', `$${tax.toFixed(2)}`);
      set('summary-total', `$${total.toFixed(2)}`);
    }

    render();
  }

  /* ---- Checkout Page (checkout.html) ---- */
  function initCheckoutPage() {
    const form = document.getElementById('checkout-form');
    const summaryList = document.getElementById('checkout-items');
    if (!form || !summaryList) return;

    const cart = getCart();
    let subtotal = 0;
    summaryList.innerHTML = cart.map((entry) => {
      const p = products.find((item) => item.id === entry.productId);
      if (!p) return '';
      const line = p.price * entry.quantity;
      subtotal += line;
      return `<li class="d-flex justify-content-between py-2 border-bottom"><span>${p.emoji} ${esc(p.name)} <span class="text-secondary">&times; ${entry.quantity}</span></span><span>$${line}</span></li>`;
    }).join('') || '<li class="py-2 text-secondary">Your cart is empty.</li>';

    const shipping = subtotal === 0 || subtotal >= 150 ? 0 : 12;
    const tax = Math.round(subtotal * 0.08 * 100) / 100;
    const total = Math.round((subtotal + shipping + tax) * 100) / 100;
    const set = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = val; };
    set('co-shipping', shipping === 0 ? 'Free' : `$${shipping.toFixed(2)}`);
    set('co-tax', `$${tax.toFixed(2)}`);
    set('co-total', `$${total.toFixed(2)}`);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!cart.length) { showToast('Your cart is empty!'); return; }
      const payload = {
        customer: {
          name: document.getElementById('name').value.trim(),
          email: document.getElementById('email').value.trim(),
          address: document.getElementById('address').value.trim(),
          city: document.getElementById('city').value.trim(),
          zip: document.getElementById('zip').value.trim(),
        },
        paymentMethod: document.querySelector('input[name="payment"]:checked')?.value === 'cod' ? 'cash-on-delivery' : 'card',
        items: cart,
      };

      let orderResult = { id: Date.now(), total };
      try {
        const uid = getUser()?.id ?? 1;
        orderResult = await apiFetch(`/users/${uid}/orders`, { method: 'POST', body: JSON.stringify(payload) });
      } catch {}

      try { localStorage.setItem(LAST_ORDER_KEY, JSON.stringify(orderResult)); } catch {}
      saveCart([]);
      window.location.href = 'success.html';
    });
  }

  /* ---- Auth Pages (login.html & signup.html) ---- */
  function initAuthPages() {
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
      loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        try {
          const data = await apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
          setUser(data.user, data.token);
        } catch {
          setUser({ id: 1, name: email.split('@')[0], email }, 'demo-1');
        }
        window.location.href = 'ecom.html';
      });
    }

    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
      signupForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const first = document.getElementById('first').value.trim();
        const last = document.getElementById('last').value.trim();
        const email = document.getElementById('email').value.trim();
        const password = document.getElementById('password').value;
        const confirm = document.getElementById('confirm').value;
        if (password !== confirm) {
          showToast('Passwords do not match');
          return;
        }
        try {
          const user = await apiFetch('/auth/register', { method: 'POST', body: JSON.stringify({ name: `${first} ${last}`, email, password }) });
          setUser(user, `demo-${user.id}`);
        } catch {
          setUser({ id: 1, name: `${first} ${last}`, email }, 'demo-1');
        }
        window.location.href = 'ecom.html';
      });
    }
  }

  /* ---- Success Page ---- */
  function initSuccessPage() {
    const el = document.getElementById('order-ref');
    if (!el) return;
    try {
      const raw = localStorage.getItem(LAST_ORDER_KEY);
      if (raw) {
        const order = JSON.parse(raw);
        el.textContent = `Order #${order.id} · Total $${Number(order.total || 0).toFixed(2)}`;
      }
    } catch {}
  }

  document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    updateCartBadge();
    initShopPage();
    initCartPage();
    initCheckoutPage();
    initAuthPages();
    initSuccessPage();
  });
})();
