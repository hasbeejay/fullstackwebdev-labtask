import assert from 'node:assert/strict';

const trimSlash = (value) => value.replace(/\/+$/, '');
const webUrl = trimSlash(process.env.WEB_URL || 'http://localhost:8080');
const apiUrl = trimSlash(process.env.API_URL || webUrl);

async function request(url, options = {}) {
  const response = await fetch(url, {
    redirect: 'manual',
    signal: AbortSignal.timeout(15000),
    ...options,
  });
  return response;
}

async function expectStatus(url, expected, options) {
  const response = await request(url, options);
  assert.equal(
    response.status,
    expected,
    `${options?.method || 'GET'} ${url} returned ${response.status}, expected ${expected}`,
  );
  return response;
}

async function expectData(path, options, expected = 200) {
  const response = await expectStatus(`${apiUrl}${path}`, expected, options);
  const body = await response.json();
  assert.equal(body.success, true, `API error from ${path}: ${JSON.stringify(body)}`);
  return body.data;
}

const checks = [];
function pass(name) {
  checks.push(name);
  console.log(`ok - ${name}`);
}

// Storefront and its same-origin API proxy.
const home = await expectStatus(`${webUrl}/`, 200);
const html = await home.text();
assert.match(html, /hasbeejay's Marketplace/i, 'storefront title is missing');
assert.match(html, /<div id="root"><\/div>/, 'React mount point is missing');
assert.equal(home.headers.get('x-content-type-options'), 'nosniff');
const framing = home.headers.get('x-frame-options');
if (new URL(webUrl).hostname.endsWith('-app.alternatefutures.ai') && framing === 'SAMEORIGIN') {
  // The edge rewrites X-Frame-Options. Require the stricter CSP on the public URL.
  assert.match(home.headers.get('content-security-policy') || '', /(?:^|;)\s*frame-ancestors 'none'\s*(?:;|$)/);
} else {
  assert.equal(framing, 'DENY');
}
assert.match(home.headers.get('content-security-policy') || '', /default-src 'self'/);
pass('storefront HTML and security headers');

const assetPath = html.match(/(?:src|href)="\.?\/?(assets\/[^"]+\.(?:js|css))"/)?.[1];
assert.ok(assetPath, 'fingerprinted Vite asset was not found in index.html');
const asset = await expectStatus(`${webUrl}/${assetPath}`, 200);
assert.match(asset.headers.get('cache-control') || '', /immutable/);
pass('fingerprinted assets are served with immutable caching');

const healthz = await expectStatus(`${webUrl}/healthz`, 200);
assert.equal((await healthz.text()).trim(), 'ok');
pass('container health endpoint');

const legacy = await expectStatus(`${webUrl}/cart.html`, 200);
assert.match(await legacy.text(), /\.\/#\/cart/);
pass('legacy redirect pages are present');

// API through the same origin the browser uses.
const health = await expectData('/api/health');
assert.equal(health.status, 'ok');
assert.equal(health.database, 'up');
pass('API health and database connectivity');

const products = await expectData('/api/products');
assert.ok(Array.isArray(products) && products.length >= 12, 'seeded catalogue is incomplete');
pass('catalogue is seeded');

const reviews = await expectData('/api/reviews');
assert.ok(Array.isArray(reviews) && reviews.length >= 6, 'seeded reviews are incomplete');
pass('reviews are seeded');

const login = await expectData(
  '/api/auth/login',
  {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      email: 'demo@marketplace.test',
      password: 'password123',
    }),
  },
  201,
);
assert.equal(login.user?.email, 'demo@marketplace.test');
assert.match(login.token || '', /^demo-\d+$/);
pass('demo login works');

console.log(`\nSmoke test passed (${checks.length} checks) against ${webUrl} and ${apiUrl}`);
