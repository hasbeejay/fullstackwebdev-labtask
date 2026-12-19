import { spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';

const CHROME =
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const PORT = 9333;
const BASE = 'http://127.0.0.1:5173/';
const OUT = new URL('./cdp/', import.meta.url).pathname;
mkdirSync(OUT, { recursive: true });

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--disable-component-update',
    '--hide-scrollbars',
    '--window-size=1440,1000',
    `--remote-debugging-port=${PORT}`,
    `--user-data-dir=${process.cwd()}/.screenshots/cdp-profile`,
    'about:blank',
  ],
  { stdio: ['ignore', 'ignore', 'ignore'] },
);

const results = [];
function check(name, cond, extra = '') {
  results.push({ name, ok: !!cond, extra });
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${name}${extra ? ` — ${extra}` : ''}`);
}

async function getTarget() {
  for (let i = 0; i < 80; i += 1) {
    try {
      const list = await fetch(`http://127.0.0.1:${PORT}/json/list`).then(
        (res) => res.json(),
      );
      const page = list.find((item) => item.type === 'page');
      if (page?.webSocketDebuggerUrl) return page.webSocketDebuggerUrl;
    } catch {
      /* retry */
    }
    await sleep(150);
  }
  throw new Error('Chrome CDP endpoint did not start');
}

let ws;
let nextId = 1;
const pending = new Map();
const listeners = new Map();
const consoleErrors = [];

function send(method, params = {}) {
  const id = nextId;
  nextId += 1;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject, method });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

function on(method, handler) {
  if (!listeners.has(method)) listeners.set(method, []);
  listeners.get(method).push(handler);
}

async function evaluate(expression) {
  const response = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
    userGesture: true,
  });
  if (response.exceptionDetails) {
    const detail =
      response.exceptionDetails.exception?.description ||
      response.exceptionDetails.text;
    throw new Error(`Evaluate failed: ${detail}\n${expression.slice(0, 200)}`);
  }
  return response.result?.value;
}

async function waitFor(expression, label = expression, timeout = 9000) {
  const start = Date.now();
  let lastError;
  while (Date.now() - start < timeout) {
    try {
      if (await evaluate(expression)) return true;
    } catch (error) {
      lastError = error;
    }
    await sleep(100);
  }
  throw new Error(
    `Timed out waiting for: ${label}${lastError ? ` (${lastError.message})` : ''}`,
  );
}

async function navigate(url, readyExpr = null) {
  await send('Page.navigate', { url });
  await sleep(250);
  await waitFor(
    `document.readyState === 'complete' && !!document.querySelector('#root')?.children.length`,
    `app boot at ${url}`,
  );
  if (readyExpr) await waitFor(readyExpr, `ready(${readyExpr}) at ${url}`);
  await sleep(220);
}

async function setViewport(width, height, mobile = false) {
  await send('Emulation.setDeviceMetricsOverride', {
    width,
    height,
    deviceScaleFactor: 1,
    mobile,
  });
  await sleep(250);
}

async function screenshot(name) {
  const { data } = await send('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
  });
  writeFileSync(`${OUT}${name}.png`, Buffer.from(data, 'base64'));
  console.log(`  saved ${name}.png`);
}

async function screenshotFull(name) {
  const metrics = await send('Page.getLayoutMetrics');
  const size = metrics.cssContentSize || metrics.contentSize;
  const height = Math.min(Math.ceil(size.height), 14000);
  const { data } = await send('Page.captureScreenshot', {
    format: 'png',
    fromSurface: true,
    captureBeyondViewport: true,
    clip: {
      x: 0,
      y: 0,
      width: Math.ceil(size.width),
      height,
      scale: 1,
    },
  });
  writeFileSync(`${OUT}${name}.png`, Buffer.from(data, 'base64'));
  console.log(`  saved ${name}.png (${Math.ceil(size.width)}x${height})`);
}

async function setInput(selector, value) {
  const result = await evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return '__missing__';
    const proto = el instanceof HTMLTextAreaElement
      ? HTMLTextAreaElement.prototype
      : el instanceof HTMLSelectElement
        ? HTMLSelectElement.prototype
        : HTMLInputElement.prototype;
    const setter = Object.getOwnPropertyDescriptor(proto, 'value').set;
    setter.call(el, ${JSON.stringify(value)});
    el.dispatchEvent(new Event(el instanceof HTMLSelectElement ? 'change' : 'input', { bubbles: true }));
    return el.value;
  })()`);
  if (result === '__missing__') throw new Error(`Missing input: ${selector}`);
  await sleep(90);
  return result;
}

async function click(selector, index = 0) {
  const ok = await evaluate(`(() => {
    const el = document.querySelectorAll(${JSON.stringify(selector)})[${index}];
    if (!el) return false;
    el.click();
    return true;
  })()`);
  if (!ok) throw new Error(`Could not click ${selector}[${index}]`);
  await sleep(140);
}

async function scrollToSelector(selector, offset = 92) {
  await evaluate(`(() => {
    const el = document.querySelector(${JSON.stringify(selector)});
    if (!el) return false;
    const top = el.getBoundingClientRect().top + window.scrollY - ${offset};
    window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
    return true;
  })()`);
  await sleep(300);
}

async function overflowInfo() {
  return evaluate(`(() => ({
    innerWidth: window.innerWidth,
    scrollWidth: document.documentElement.scrollWidth,
    bodyScrollWidth: document.body.scrollWidth,
    diff: document.documentElement.scrollWidth - window.innerWidth,
  }))()`);
}

async function text(selector) {
  return evaluate(
    `document.querySelector(${JSON.stringify(selector)})?.textContent?.trim() ?? ''`,
  );
}

async function toastText() {
  await waitFor(`!!document.querySelector('.toast-message')`, 'toast visible');
  return text('.toast-message');
}

function isIgnoredError(line) {
  return (
    line.includes('localhost:3000') ||
    line.includes('127.0.0.1:3000') ||
    line.includes('ERR_CONNECTION_REFUSED') ||
    line.includes('Failed to load resource') ||
    line.includes('favicon')
  );
}

try {
  ws = new WebSocket(await getTarget());
  await new Promise((resolve, reject) => {
    ws.addEventListener('open', resolve, { once: true });
    ws.addEventListener('error', reject, { once: true });
  });
  ws.addEventListener('message', (event) => {
    const message = JSON.parse(event.data);
    if (message.id && pending.has(message.id)) {
      const { resolve, reject, method } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) {
        reject(new Error(`${method}: ${message.error.message}`));
      } else {
        resolve(message.result);
      }
      return;
    }
    if (message.method === 'Runtime.exceptionThrown') {
      const details = message.params.exceptionDetails;
      consoleErrors.push(
        `exception: ${details.exception?.description || details.text}`,
      );
    }
    if (message.method === 'Runtime.consoleAPICalled') {
      if (message.params.type === 'error') {
        const line = message.params.args
          .map((arg) => arg.value ?? arg.description ?? '')
          .join(' ');
        if (!isIgnoredError(line)) consoleErrors.push(`console.error: ${line}`);
      }
    }
    if (message.method === 'Log.entryAdded') {
      const entry = message.params.entry;
      if (entry.level === 'error' && !isIgnoredError(entry.text)) {
        consoleErrors.push(`log: ${entry.text} ${entry.url || ''}`.trim());
      }
    }
    (listeners.get(message.method) || []).forEach((fn) => fn(message.params));
  });

  await send('Page.enable');
  await send('Runtime.enable');
  await send('Log.enable');
  await setViewport(1440, 1000, false);

  /* ============================================================
     1. Home: light theme, layout, full page
     ============================================================ */
  await navigate(BASE, `!!document.querySelector('.hero')`);
  await evaluate(`localStorage.clear()`);
  await evaluate(`localStorage.setItem('ecom-theme', 'light')`);
  await navigate(BASE, `!!document.querySelector('.product-card')`);
  await waitFor(`document.documentElement.dataset.theme === 'light'`, 'light theme');
  await waitFor(
    `document.querySelector('.pipeline-card')?.textContent.includes('Demo mode')`,
    'pipeline demo mode',
    7000,
  );

  const productCount = await evaluate(
    `document.querySelectorAll('.product-card').length`,
  );
  check('Home renders 12 product cards', productCount === 12, `count=${productCount}`);
  const heroOverflow = await overflowInfo();
  check('Desktop home has no horizontal overflow', heroOverflow.diff <= 1, JSON.stringify(heroOverflow));
  await screenshot('01-light-home');
  await screenshotFull('01-light-home-full');

  /* ============================================================
     2. Search / filter / sort
     ============================================================ */
  await scrollToSelector('#products');
  await setInput('.search-input', 'lamp');
  await waitFor(`document.querySelectorAll('.product-card').length === 1`, 'search lamp -> 1');
  const searchName = await text('.product-card .product-name');
  check('Search "lamp" finds Lumen Desk Lamp', /lamp/i.test(searchName), searchName);

  await click('.search-clear');
  await waitFor(`document.querySelectorAll('.product-card').length === 12`, 'clear search -> 12');
  check('Search clear restores 12 products', true);

  await evaluate(`(() => {
    const pill = [...document.querySelectorAll('.filter-pill')].find((el) => el.textContent.trim().startsWith('Audio'));
    pill?.click();
  })()`);
  await sleep(250);
  const audioCount = await evaluate(
    `document.querySelectorAll('.product-card').length`,
  );
  const audioNames = await evaluate(
    `[...document.querySelectorAll('.product-card .category-pill')].map((el) => el.textContent.trim())`,
  );
  check(
    'Category filter "Audio" only shows Audio items',
    audioCount >= 1 && audioNames.every((item) => item === 'Audio'),
    `${audioCount} items: ${audioNames.join(', ')}`,
  );

  await evaluate(`(() => {
    const pill = [...document.querySelectorAll('.filter-pill')].find((el) => el.textContent.trim().startsWith('All'));
    pill?.click();
  })()`);
  await sleep(200);

  await setInput('#product-sort', 'price-asc');
  await sleep(250);
  const prices = await evaluate(
    `[...document.querySelectorAll('.product-price')].map((el) => Number(el.textContent.replace(/[^0-9.]/g, '')))`,
  );
  const ascending = prices.every((value, index) => index === 0 || prices[index - 1] <= value);
  check('Sort price low→high orders correctly', ascending, prices.join(', '));

  await setInput('#product-sort', 'price-desc');
  await sleep(250);
  const pricesDesc = await evaluate(
    `[...document.querySelectorAll('.product-price')].map((el) => Number(el.textContent.replace(/[^0-9.]/g, '')))`,
  );
  const descending = pricesDesc.every((value, index) => index === 0 || pricesDesc[index - 1] >= value);
  check('Sort price high→low orders correctly', descending, pricesDesc.join(', '));

  await setInput('#product-sort', 'featured');
  await sleep(200);
  await scrollToSelector('#products');
  await screenshot('02-light-products');

  /* ============================================================
     3. Quick view modal
     ============================================================ */
  const cartBefore = Number(await text('.cart-count'));
  await click('.quick-view-btn', 0);
  await waitFor(`!!document.querySelector('.quick-modal')`, 'quick view opens');
  const quickTitle = await text('.quick-modal-title');
  check('Quick view opens with product details', quickTitle.length > 3, quickTitle);
  await screenshot('03-light-quickview');

  await evaluate(`document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
  await waitFor(`!document.querySelector('.quick-modal')`, 'quick view closes on Escape');
  check('Escape closes quick view', true);

  await click('.quick-view-btn', 0);
  await waitFor(`!!document.querySelector('.quick-modal')`, 'quick view re-opens');
  await click('.quick-modal-buy .btn-primary');
  await waitFor(`!document.querySelector('.quick-modal')`, 'quick view closes after add');
  const addToast = await toastText();
  const cartAfter = Number(await text('.cart-count'));
  check('Add to bag from quick view increments cart', cartAfter === cartBefore + 1, `${cartBefore} -> ${cartAfter}`);
  check('Add to bag shows confirmation toast', /added to your bag/i.test(addToast), addToast);

  /* ============================================================
     4. Reviews: layout, submission, persistence
     ============================================================ */
  await scrollToSelector('#reviews');
  await sleep(400);
  await screenshot('04-light-reviews');
  const initialVisibleReviews = await evaluate(
    `document.querySelectorAll('.review-card').length`,
  );
  const initialStoredReviews = await evaluate(
    `JSON.parse(localStorage.getItem('ecom-reviews-v2') || '[]').length`,
  );
  check('Reviews grid shows 4 latest reviews initially', initialVisibleReviews === 4, `count=${initialVisibleReviews}`);

  await setInput('#review-product', '1');
  await setInput('#review-author', 'CDP Tester');
  await click('.star-choice', 3);
  await setInput('#review-comment', 'Lovely build quality and quick delivery — would buy again.');
  await click('.review-form button[type="submit"]');
  await waitFor(
    `document.querySelector('.review-card')?.textContent.includes('CDP Tester')`,
    'new review visible first',
    5000,
  );
  const reviewToast = await toastText();
  const storedReviews = await evaluate(
    `JSON.parse(localStorage.getItem('ecom-reviews-v2') || '[]').length`,
  );
  const firstReviewText = await text('.review-card');
  check('Submitting a review prepends it to the grid', /CDP Tester/.test(firstReviewText), 'found CDP Tester');
  check('Review is persisted to localStorage', storedReviews === initialStoredReviews + 1, `${initialStoredReviews} -> ${storedReviews}`);
  check('Review submission shows toast', /review/i.test(reviewToast), reviewToast);
  await screenshot('04b-light-reviews-submitted');

  /* ============================================================
     5. Cart page: items, quantity, remove, totals
     ============================================================ */
  await navigate(`${BASE}#/cart`, `!!document.querySelector('.cart-item')`);
  await sleep(300);
  const cartItemCount = await evaluate(`document.querySelectorAll('.cart-item').length`);
  check('Cart page lists seeded bag items', cartItemCount === 3, `items=${cartItemCount}`);
  await screenshot('05-light-cart');
  await screenshotFull('05-light-cart-full');

  const totalBefore = await text('.summary-row--total dd');
  const qtyBefore = await text('.cart-item .qty-value');
  await click('.cart-item .qty-btn', 1);
  await sleep(250);
  const qtyAfter = await text('.cart-item .qty-value');
  const totalAfter = await text('.summary-row--total dd');
  check('Increasing quantity updates line and total', Number(qtyAfter) === Number(qtyBefore) + 1 && totalAfter !== totalBefore, `qty ${qtyBefore}->${qtyAfter}, total ${totalBefore}->${totalAfter}`);

  await click('.cart-remove', 2);
  await sleep(300);
  const cartItemCountAfterRemove = await evaluate(`document.querySelectorAll('.cart-item').length`);
  check('Remove item removes row from cart', cartItemCountAfterRemove === 2, `items=${cartItemCountAfterRemove}`);

  const removeToast = await toastText();
  check('Remove item shows info toast', /removed/i.test(removeToast), removeToast);

  /* ============================================================
     6. Checkout: validation + order placement
     ============================================================ */
  await click('a[href="#/checkout"]');
  await waitFor(`!!document.querySelector('#checkout-form')`, 'checkout page');
  await sleep(300);
  await evaluate(`window.scrollTo(0, 0)`);
  await screenshot('06-light-checkout');
  await screenshotFull('06-light-checkout-full');

  await click('.summary-cta[type="submit"]');
  await waitFor(`!!document.querySelector('#checkout-error')`, 'validation error shown');
  const emptyError = await text('#checkout-error');
  check('Empty checkout submit shows validation error', /full name/i.test(emptyError), emptyError);

  await setInput('#name', 'Haseeb Jalil');
  await setInput('#email', 'hasbeejay@example.com');
  await setInput('#phone', '+92 300 1234567');
  await setInput('#address', 'House 12, Street 4, F-8/3');
  await setInput('#city', 'Islamabad');
  await setInput('#zip', '44000');
  await setInput('#card', '4242424242424242');
  await setInput('#expiry', '1228');
  await setInput('#cvc', '123');
  const formattedCard = await evaluate(`document.querySelector('#card').value`);
  const formattedExpiry = await evaluate(`document.querySelector('#expiry').value`);
  check('Card number input auto-formats', formattedCard === '4242 4242 4242 4242', formattedCard);
  check('Expiry input auto-formats MM/YY', formattedExpiry === '12/28', formattedExpiry);

  await evaluate(`window.scrollTo(0, 0)`);
  await sleep(200);
  await click('.summary-cta[type="submit"]');
  await waitFor(`location.hash === '#/success' && !!document.querySelector('.success-card')`, 'navigate to success', 9000);
  await sleep(400);

  const successTitle = await text('.success-title');
  const orderRef = await text('.success-ref strong');
  const badgeText = await text('.source-badge');
  const metaCount = await evaluate(`document.querySelectorAll('.success-meta').length`);
  const successItems = await evaluate(`document.querySelectorAll('.success-item').length`);
  const cartCountAfterOrder = Number(await text('.cart-count'));
  const storedOrder = await evaluate(
    `JSON.parse(localStorage.getItem('ecom-last-order-v2') || 'null')`,
  );
  check('Order confirmation greets by first name', /Haseeb/.test(successTitle), successTitle);
  check('Order confirmation shows order number', /^#\d+/.test(orderRef), orderRef);
  check('Offline order shows demo confirmation badge', /Demo confirmation/.test(badgeText), badgeText);
  check('Confirmation lists 4 meta tiles', metaCount === 4, `tiles=${metaCount}`);
  check('Confirmation lists ordered items', successItems === 2, `items=${successItems}`);
  check('Order clears bag', cartCountAfterOrder === 0, `cartCount=${cartCountAfterOrder}`);
  check('Last order persisted to localStorage', !!storedOrder?.id && storedOrder?.source === 'demo', `id=${storedOrder?.id}, source=${storedOrder?.source}`);
  await evaluate(`window.scrollTo(0, 0)`);
  await sleep(200);
  await screenshot('07-light-success');
  await screenshotFull('07-light-success-full');

  const successOverflow = await overflowInfo();
  check('Desktop success page has no horizontal overflow', successOverflow.diff <= 1, JSON.stringify(successOverflow));

  /* ============================================================
     7. Auth: login, logout, signup, redirects
     ============================================================ */
  await navigate(`${BASE}#/login`, `!!document.querySelector('.auth-card')`);
  await sleep(350);
  await screenshot('08-light-login');
  const loginOverflow = await overflowInfo();
  check('Desktop login has no horizontal overflow', loginOverflow.diff <= 1, JSON.stringify(loginOverflow));

  await click('.demo-hint .btn');
  await sleep(150);
  const demoEmail = await evaluate(`document.querySelector('#login-email').value`);
  const demoPass = await evaluate(`document.querySelector('#login-password').value`);
  check('Demo login button fills credentials', demoEmail === 'demo@marketplace.test' && demoPass.length >= 8, `${demoEmail}`);

  await click('.auth-form button[type="submit"]');
  await waitFor(`!!document.querySelector('.account-chip') && location.hash === '#/'`, 'login redirects home', 8000);
  await sleep(250);
  const loginToast = await toastText();
  const chipName = await text('.account-chip-name');
  const storedUser = await evaluate(`JSON.parse(localStorage.getItem('ecom-user-v2') || 'null')`);
  check('Login succeeds offline as demo user', !!storedUser?.email, `${storedUser?.email} / chip=${chipName}`);
  check('Login shows welcome toast', /Welcome back/i.test(loginToast), loginToast);

  await navigate(`${BASE}#/signup`, `!!document.querySelector('.hero')`);
  await sleep(300);
  const signupRedirected = await evaluate(`!document.querySelector('.auth-card') && location.hash === '#/'`);
  check('Signup redirects home while logged in', signupRedirected, await evaluate(`location.hash`));

  await click('.account-logout');
  await sleep(300);
  const loggedOut = await evaluate(`!document.querySelector('.account-chip') && !localStorage.getItem('ecom-user-v2')`);
  check('Logout clears session', loggedOut);

  await navigate(`${BASE}#/signup`, `!!document.querySelector('.auth-card')`);
  await sleep(350);
  await screenshot('09-light-signup');

  await click('.auth-form button[type="submit"]');
  await sleep(400);
  const signupEmptyError = await text('.auth-form .form-error');
  check('Signup validates required fields', signupEmptyError.length > 0, signupEmptyError);

  await setInput('#first', 'Haseeb');
  await setInput('#last', 'Jalil');
  await setInput('#signup-email', 'haseeb@example.com');
  await setInput('#signup-password', 'password123');
  await setInput('#confirm', 'password123');
  await click('.checkbox--terms input');
  await sleep(150);
  await click('.auth-form button[type="submit"]');
  await waitFor(`!!document.querySelector('.account-chip') && location.hash === '#/'`, 'signup logs in and redirects', 8000);
  await sleep(200);
  const signupToast = await toastText();
  const signupChip = await text('.account-chip-name');
  check('Signup creates session and logs in', /Haseeb/i.test(signupChip), `chip=${signupChip}`);
  check('Signup shows welcome toast', /Welcome to the marketplace/i.test(signupToast), signupToast);
  await click('.account-logout');
  await sleep(300);

  /* ============================================================
     8. Dark theme
     ============================================================ */
  await navigate(BASE, `!!document.querySelector('.hero')`);
  await evaluate(`window.scrollTo(0, 0)`);
  await click('.theme-toggle');
  await waitFor(`document.documentElement.dataset.theme === 'dark'`, 'dark theme applied');
  await sleep(350);
  await screenshot('10-dark-home');
  const savedTheme = await evaluate(`localStorage.getItem('ecom-theme')`);
  check('Theme toggle switches to dark and persists', savedTheme === 'dark', savedTheme);

  await click('.add-btn', 0);
  await sleep(200);
  const addCardToast = await toastText();
  check('Product card Add to bag works', /added to your bag/i.test(addCardToast), addCardToast);

  await navigate(`${BASE}#/cart`, `!!document.querySelector('.cart-item')`);
  await sleep(300);
  await screenshot('11-dark-cart');
  await screenshotFull('11-dark-cart-full');

  await click('.text-btn--danger');
  await waitFor(`!!document.querySelector('.empty-state')`, 'clear bag shows empty state');
  const emptyCartTitle = await text('.empty-title');
  check('Clear bag shows empty state', /feeling light/i.test(emptyCartTitle), emptyCartTitle);
  await screenshot('12-dark-empty-cart');

  /* ============================================================
     9. Mobile: light theme, no overflow, key pages
     ============================================================ */
  await navigate(BASE, `!!document.querySelector('.hero')`);
  await click('.theme-toggle');
  await waitFor(`document.documentElement.dataset.theme === 'light'`, 'back to light theme');
  await click('.add-btn', 0);
  await sleep(150);
  await click('.add-btn', 1);
  await sleep(200);

  await setViewport(390, 844, true);
  check('Mobile viewport is 390px', (await evaluate(`window.innerWidth`)) === 390);

  await navigate(BASE, `!!document.querySelector('.hero')`);
  await waitFor(`document.querySelectorAll('.product-card').length === 12`, 'mobile products');
  await evaluate(`window.scrollTo(0, 0)`);
  await sleep(300);
  await screenshot('13-mobile-home');
  await screenshotFull('13-mobile-home-full');
  const mobileHomeOverflow = await overflowInfo();
  check('Mobile home has no horizontal overflow', mobileHomeOverflow.diff <= 1, JSON.stringify(mobileHomeOverflow));

  await scrollToSelector('#products', 12);
  await sleep(300);
  await screenshot('14-mobile-products');
  await scrollToSelector('#reviews', 12);
  await sleep(300);
  await screenshot('15-mobile-reviews');

  await scrollToSelector('#products', 40);
  await click('.quick-view-btn', 0);
  await waitFor(`!!document.querySelector('.quick-modal')`, 'mobile quick view opens');
  await sleep(350);
  await screenshot('16-mobile-quickview');
  const mobileModalOverflow = await overflowInfo();
  check('Mobile quick view has no horizontal overflow', mobileModalOverflow.diff <= 1, JSON.stringify(mobileModalOverflow));
  await click('.modal-close');
  await waitFor(`!document.querySelector('.quick-modal')`, 'mobile quick view closes');

  await navigate(`${BASE}#/cart`, `!!document.querySelector('.cart-item')`);
  await sleep(300);
  await evaluate(`window.scrollTo(0, 0)`);
  await screenshot('17-mobile-cart');
  await screenshotFull('17-mobile-cart-full');
  const mobileCartOverflow = await overflowInfo();
  check('Mobile cart has no horizontal overflow', mobileCartOverflow.diff <= 1, JSON.stringify(mobileCartOverflow));

  await click('a[href="#/checkout"]');
  await waitFor(`!!document.querySelector('#checkout-form')`, 'mobile checkout');
  await sleep(350);
  await evaluate(`window.scrollTo(0, 0)`);
  await screenshot('18-mobile-checkout');
  await screenshotFull('18-mobile-checkout-full');
  const mobileCheckoutOverflow = await overflowInfo();
  check('Mobile checkout has no horizontal overflow', mobileCheckoutOverflow.diff <= 1, JSON.stringify(mobileCheckoutOverflow));

  await navigate(`${BASE}#/login`, `!!document.querySelector('.auth-card')`);
  await sleep(350);
  await screenshot('19-mobile-login');
  await screenshotFull('19-mobile-login-full');
  const mobileLoginOverflow = await overflowInfo();
  check('Mobile login has no horizontal overflow', mobileLoginOverflow.diff <= 1, JSON.stringify(mobileLoginOverflow));

  await navigate(`${BASE}#/success`, `!!document.querySelector('.success-card')`);
  await sleep(350);
  await screenshot('20-mobile-success');
  await screenshotFull('20-mobile-success-full');
  const mobileSuccessOverflow = await overflowInfo();
  check('Mobile success has no horizontal overflow', mobileSuccessOverflow.diff <= 1, JSON.stringify(mobileSuccessOverflow));

  await navigate(`${BASE}#/not-a-page`, `!!document.querySelector('.notfound-card')`);
  await sleep(300);
  await screenshot('21-mobile-notfound');
  const mobileNotFoundOverflow = await overflowInfo();
  check('Mobile 404 has no horizontal overflow', mobileNotFoundOverflow.diff <= 1, JSON.stringify(mobileNotFoundOverflow));
  const notFoundTitle = await text('.empty-title');
  check('Unknown route renders 404 page', /couldn.t find/i.test(notFoundTitle), notFoundTitle);
} catch (error) {
  check('Test suite completed without throwing', false, error.message);
  console.error(error);
} finally {
  await sleep(200);
  console.log('\n===== SUMMARY =====');
  const failed = results.filter((item) => !item.ok);
  console.log(`Passed ${results.length - failed.length}/${results.length}`);
  if (failed.length) {
    console.log('FAILED:');
    failed.forEach((item) => console.log(` - ${item.name}${item.extra ? ` — ${item.extra}` : ''}`));
  }
  const filteredErrors = consoleErrors.filter((line) => !isIgnoredError(line));
  console.log(`Console/runtime errors (${filteredErrors.length}):`);
  [...new Set(filteredErrors)].forEach((line) => console.log(` - ${line}`));
  try {
    ws?.close();
  } catch {
    /* ignore */
  }
  chrome.kill('SIGKILL');
  process.exit(failed.length ? 1 : 0);
}
