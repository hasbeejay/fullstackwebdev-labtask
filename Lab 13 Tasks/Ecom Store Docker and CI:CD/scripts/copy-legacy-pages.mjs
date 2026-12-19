import { copyFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const outDir = resolve(root, 'dist');
const legacyPages = [
  'ecom.html',
  'cart.html',
  'checkout.html',
  'login.html',
  'signup.html',
  'success.html',
];

await Promise.all(
  legacyPages.map((page) => copyFile(resolve(root, page), resolve(outDir, page))),
);

console.log(`Copied ${legacyPages.length} legacy redirect pages to dist/`);
