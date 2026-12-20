'use strict';

/* ==========================================================
   EDIT THIS SECTION
   Everything you will change (links, lab titles, descriptions)
   lives here. Add a new lab by copying one object in LABS and
   giving it the next id: the card, task page, counter and
   previous/next links all update automatically.
   ========================================================== */

const CONFIG = {
  timezone: 'Asia/Karachi',
  github: {
    username: 'hasbeejay',
    url: 'https://github.com/hasbeejay',
    repoUrl: 'https://github.com/hasbeejay/fullstackwebdev-labtask',
  },
  student: 'Haseeb Jalil',
  rollNo: '241908',
  className: 'BSCS V-A',
  instructor: 'Hafiz Obaid Ullah',
  course: 'Full Stack Web Development',
};

// Each lab needs: id, title, description and repo (the full GitHub URL of that
// lab's repository). If `repo` is left empty, the card links to your GitHub
// profile instead, so a link never breaks.
// liveUrl is the link to the hosted lab page. Clicking the lab card opens it
// (in a new tab). While liveUrl is empty, the card opens the built-in task page
// instead, so it never leads nowhere.
// Optional: objectives (list), outcome (sentence), tech (list of tools), date.
// Anything left empty is simply hidden.
const LABS = [
  {
    id: 1,
    title: 'Simple Static CSS Calculator',
    description: 'Aesthetic Glassmorphism Calculator with simple and scientific modes, built with pure HTML5 and CSS3.',
    repo: 'https://github.com/hasbeejay/fullstackwebdev-labtask/tree/main/Lab%201%20Tasks',
    objectives: [
      'Design an ultra-modern glassmorphic UI using CSS backdrop-filter and blurred organic gradient meshes',
      'Implement pure CSS simple and scientific calculator mode toggles using radio buttons',
      'Structure accessible keypad layouts with macOS-style window controls and form reset'
    ],
    outcome: 'A responsive, high-fidelity glassmorphism calculator supporting simple and scientific layouts with zero JavaScript dependencies.',
    tech: ['HTML5', 'CSS3'],
    liveUrl: 'Lab 1 Tasks/index.html',
    date: '',
    status: 'Completed',
    colors: ['#5ac8fa', '#0a84ff'],
  },
  {
    id: 2,
    title: 'Multiple designed pages in CSS',
    description: 'Full Stack Web Development, lab task 2. The complete source code is available on GitHub.',
    repo: 'https://github.com/hasbeejay/fullstackwebdev-labtask/tree/main/Lab%202%20Tasks',
    objectives: [],
    outcome: '',
    tech: ['HTML5', 'CSS3'],
    liveUrl: 'Lab 2 Tasks/custom_ui.html',
    date: '',
    status: 'Completed',
    colors: ['#ffb340', '#ff453a'],
  },
   {
    id: 3,
    title: 'Bootstrap & E-Commerce Store',
    description: 'Lab 3 focuses on converting the previous lab tasks to Bootstrap and building a responsive e-commerce store using Bootstrap components.',
    repo: 'https://github.com/hasbeejay/fullstackwebdev-labtask/tree/main/Lab%203%20Tasks',
    objectives: [
      'Modify all Lab 2 tasks and implement them using Bootstrap',
      'Build a responsive e-commerce store using Bootstrap',
      'Apply Bootstrap components and responsive utilities to create structured web interfaces'
    ],
    outcome: 'A collection of Bootstrap-powered Lab 2 tasks together with a responsive e-commerce store interface.',
    tech: ['HTML5', 'CSS3', 'Bootstrap'],
    liveUrl: 'Lab 3 Tasks/index.html',
    date: '',
    status: 'Completed',
    colors: ['#7952b3', '#563d7c'],
  },
   {
  id: 4,
  title: 'JavaScript Hands-on Practice',
  description: 'Lab 4 focuses on JavaScript fundamentals through hands-on practice tasks involving variables, data types, objects, arrays, functions, operators, and console-based programming.',
  repo: 'https://github.com/hasbeejay/fullstackwebdev-labtask/tree/main/Lab%204%20Tasks',
  objectives: [
    'Practice JavaScript fundamentals and syntax',
    'Work with variables, data types, operators, and expressions',
    'Create and manipulate JavaScript objects and arrays',
    'Implement functions and basic programming logic',
    'Use the browser console to execute and test JavaScript code'
  ],
  outcome: 'A collection of JavaScript practice tasks demonstrating fundamental programming concepts and console-based JavaScript execution.',
  tech: ['HTML5', 'CSS3', 'JavaScript'],
  liveUrl: 'Lab 4 Tasks/index.html',
  date: '',
  status: 'Completed',
  colors: ['#f7df1e', '#323330'],
},
   {
  id: 5,
  title: 'Advanced JavaScript — Hands-on Practice',
  description: 'Lab 5 focuses on advanced JavaScript concepts through eight hands-on tasks involving data validation, academic analytics, object manipulation, inheritance, ES modules, JSON processing, callbacks, Promises, and asynchronous API handling.',
  repo: 'https://github.com/hasbeejay/fullstackwebdev-labtask/tree/main/Lab%205%20Tasks',
  objectives: [
    'Implement data sanitization, admission decisions, and merit calculations',
    'Use array methods to process academic results and generate department statistics',
    'Apply object destructuring, spread syntax, optional chaining, and immutable updates',
    'Implement class inheritance, method overriding, polymorphism, call(), and bind()',
    'Organize JavaScript code using ES modules and validate JSON data with error handling',
    'Build asynchronous workflows using callbacks and error-first conventions',
    'Implement Promise chains and use Promise combinators for independent services',
    'Fetch and aggregate data concurrently using async/await, with timeout and error handling'
  ],
  outcome: 'A collection of eight advanced JavaScript practice tasks demonstrating data validation, academic data processing, object-oriented programming, modular architecture, fault-tolerant JSON handling, and asynchronous service workflows using Node.js.',
  tech: ['JavaScript ES6+', 'Node.js', 'ES Modules', 'Promises', 'Async/Await'],
  liveUrl: 'Lab 5 Tasks/index.html',
  date: '',
  status: 'Completed',
  colors: ['#8EE3D0', '#102A43'],
},
   {
  id: 6,
  title: 'Asynchronous JavaScript — Async/Await & Promise.all',
  description: 'Lab 6 focuses on asynchronous JavaScript through two hands-on tasks: fetching a validated user object with async/await and error handling, and running parallel operations with Promise.all, accepting or rejecting the combined result based on the validity of both responses.',
  repo: 'https://github.com/hasbeejay/fullstackwebdev-labtask/tree/main/Lab%206%20Tasks',
  objectives: [
    'Implement an async/await function that fetches data from an API and returns a valid user object',
    'Handle failed requests, bad HTTP statuses, and corrupt data with try/catch and meaningful errors',
    'Validate fetched data before resolving a promise',
    'Run multiple asynchronous operations concurrently using Promise.all',
    'Accept or reject the main promise based on the validity of both fetched results'
  ],
  outcome: 'A set of two asynchronous JavaScript tasks demonstrating validated API fetching with async/await and concurrent promise handling with Promise.all, presented on a showcase page with source code, live runs, and output screenshots.',
  tech: ['JavaScript ES6+', 'Node.js', 'Async/Await', 'Promises', 'Promise.all'],
  liveUrl: 'Lab 6 Tasks/index.html',
  date: '',
  status: 'Completed',
  colors: ['#B8A9FF', '#1B1740'],
},
  {
    id: 7,
    title: 'RESTful APIs — Student Management & Persistent E-Commerce',
    description: 'Lab 7 focuses on backend REST API development with Node.js built-in HTTP module: Part 1 implements an in-memory Student Management System with 4 CRUD modules (Student, Teacher, Attendance, Marks). Part 2 implements an atomic file-persisted REST API for an E-Commerce Store with Products, Cart, Orders, and Auth.',
    repo: 'https://github.com/hasbeejay/fullstackwebdev-labtask/tree/main/Lab%207%20Tasks',
    objectives: [
      'Build modular RESTful APIs using Node.js native http module without external frameworks',
      'Implement full CRUD operations for Student, Teacher, Attendance, and Marks modules',
      'Design atomic file persistence using fs/promises, temporary files, and serialized write queues',
      'Implement E-Commerce REST endpoints for Products, Users, Cart, Checkout, and Reviews',
      'Handle HTTP status codes, payload validations, query parameters, and CORS headers'
    ],
    outcome: 'Two complete backend REST API implementations featuring in-memory and persistent storage architectures with automated test suites and an interactive documentation showcase.',
    tech: ['Node.js', 'Native HTTP', 'REST APIs', 'Atomic Persistence', 'CRUD Operations', 'Async/Await'],
    liveUrl: 'Lab 7 Tasks/index.html',
    date: '25/10/26',
    status: 'Completed',
    colors: ['#4facfe', '#0072ff'],
  },
  {
    id: 8,
    title: 'NestJS E-Commerce Store Backend',
    description: 'Task 8 extends the marketplace with a modular NestJS REST API for products, user accounts, carts, and order checkout.',
    repo: 'https://github.com/hasbeejay/fullstackwebdev-labtask/tree/main/Lab%208%20Tasks',
    objectives: [
      'Create NestJS controllers, services, and models for the marketplace',
      'Provide product listing and product detail endpoints',
      'Implement registration, login, cart management, and order checkout APIs',
      'Validate request payloads and return meaningful HTTP errors'
    ],
    outcome: 'A modular NestJS backend for the e-commerce storefront with REST endpoints for products, authentication, cart operations, and order management.',
    tech: ['NestJS', 'TypeScript', 'REST API', 'Class Validator'],
    liveUrl: 'Lab 8 Tasks/Ecom Store with Backend/ecom.html',
    date: '',
    status: 'Completed',
    colors: ['#36cfc9', '#116466'],
  },
  {
    id: 9,
    title: 'NestJS Request Pipeline & Refined E-Commerce Store',
    description: 'Lab 9 enhances the e-commerce storefront with a complete NestJS request pipeline (Middleware, Guards, Interceptors, Pipes, and Exception Filters), expanded products and reviews, interactive cart/checkout, and light/dark mode switching.',
    repo: 'https://github.com/hasbeejay/fullstackwebdev-labtask/tree/main/Lab%209%20Tasks',
    objectives: [
      'Implement the full NestJS request lifecycle: RequestLoggerMiddleware, AuthGuard with @Public(), TransformLoggingInterceptor, custom Pipes, and AllExceptionsFilter',
      'Expand the backend with 12 curated products and a dedicated Reviews module with validation',
      'Refine the storefront UI with category filters, live search, sorting, interactive cart & checkout, and persistent dark mode switching',
      'Connect the storefront to the NestJS API with graceful offline demo fallback'
    ],
    outcome: 'A full-stack NestJS e-commerce application showcasing the complete request pipeline, standardized API envelopes, expanded catalog and reviews, and a polished dark-mode-enabled storefront.',
    tech: ['NestJS', 'TypeScript', 'Middleware', 'Guards', 'Interceptors', 'Pipes', 'Exception Filters', 'Bootstrap', 'Tailwind CSS'],
    liveUrl: 'Lab 9 Tasks/Ecom Store with Nest Pipeline/ecom.html',
    date: '29/11/26',
    status: 'Completed',
    colors: ['#5b74ff', '#1e293b'],
  },
  {
    id: 10,
    title: 'PostgreSQL + TypeORM E-Commerce Store',
    description: 'Lab 10 migrates the NestJS e-commerce backend from in-memory storage to PostgreSQL using TypeORM, with entities, relations, repositories, an idempotent data seeder, and a pgAdmin-ready schema.',
    repo: 'https://github.com/hasbeejay/fullstackwebdev-labtask/tree/main/Lab%2010%20Tasks',
    objectives: [
      'Connect the NestJS application to PostgreSQL with @nestjs/typeorm and the pg driver',
      'Model products, reviews, users, carts, orders, and order items as TypeORM entities with relations',
      'Replace in-memory arrays and Maps with TypeORM repositories in every service',
      'Seed the database with products, reviews, a demo user, and a sample order on first start',
      'Inspect and query the generated tables in pgAdmin 4'
    ],
    outcome: 'A full-stack NestJS marketplace backed by PostgreSQL, with persistent carts and orders, relational reviews, automatic schema creation, sample data seeding, and a documented pgAdmin workflow.',
    tech: ['NestJS', 'TypeScript', 'PostgreSQL', 'TypeORM', 'pgAdmin', 'pg'],
    liveUrl: 'Lab 10 Tasks/Ecom Store with Postgrade SQL/ecom.html',
    date: '03/12/26',
    status: 'Completed',
    colors: ['#336791', '#1e3a5f'],
  },
  {
    id: 11,
    title: 'React Components E-Commerce Store',
    description: 'Lab 11 rebuilds the e-commerce storefront as a complete React 19 single-page application using Vite 8 and React Router 7, featuring reusable UI components, shared context state, an editorial light/dark design system, and integration with the NestJS + PostgreSQL API with graceful offline demo fallback.',
    repo: 'https://github.com/hasbeejay/fullstackwebdev-labtask/tree/main/Lab%2011%20Tasks',
    objectives: [
      'Rebuild the multi-page storefront as a React SPA using Vite and HashRouter',
      'Design reusable components for product cards, quick view modal, reviews, cart items, order summary, and auth shell',
      'Manage shared catalogue, cart, favorites, auth, theme, and toast state via StoreContext with localStorage persistence',
      'Integrate the frontend with the NestJS + PostgreSQL API with clear live/demo status indicators and offline fallback',
      'Build a responsive editorial design system with light/dark themes and self-hosted Manrope and Fraunces typography'
    ],
    outcome: 'A complete React single-page e-commerce storefront with reusable components, persistent state, live NestJS + PostgreSQL integration, offline demo mode, and a production Vite build.',
    tech: ['React', 'Vite', 'React Router', 'Context API', 'NestJS', 'PostgreSQL'],
    liveUrl: 'Lab 11 Tasks/Ecom Store with React Components/dist/index.html',
    date: '19/12/26',
    status: 'Completed',
    colors: ['#5b4bff', '#ff7a59'],
  },
  {
    id: 12,
    title: 'React & Axios E-Commerce Store',
    description: 'Lab 12 upgrades the React e-commerce storefront API layer by replacing the native fetch wrapper with a shared Axios client configured with base URL, request timeouts, auth headers, response-envelope unwrapping, and unified network/API error handling against the NestJS + PostgreSQL backend.',
    repo: 'https://github.com/hasbeejay/fullstackwebdev-labtask/tree/main/Lab%2012%20Tasks',
    objectives: [
      'Replace the native fetch wrapper in src/api/client.js with a shared axios.create instance',
      'Configure request timeouts, Authorization Bearer tokens, and x-user-id headers for API requests',
      'Unwrap the NestJS { success, data, meta } response envelope consistently across all endpoints',
      'Classify Axios failures into network/timeout errors (demo fallback) and API errors (backend messages)',
      'Connect catalogue, reviews, authentication, cart sync, and order checkout calls through Axios'
    ],
    outcome: 'A full-stack React + Axios storefront seamlessly integrated with the NestJS + PostgreSQL API, featuring robust error classification, offline demo fallback, and an updated production build.',
    tech: ['React', 'Axios', 'Vite', 'React Router', 'NestJS', 'PostgreSQL'],
    liveUrl: 'Lab 12 Tasks/Ecom Store with Axios /dist/index.html',
    date: '19/12/26',
    status: 'Completed',
    colors: ['#5a29e4', '#1e1b4b'],
  },
  {
    id: 13,
    title: 'E-Commerce Store with Docker & CI/CD',
    description: 'Lab 13 deploys the React e-commerce store, NestJS API, and PostgreSQL database as Docker images and designs a complete CI/CD pipeline that builds, tests, scans, publishes, and deploys the e-commerce store application, with Nginx serving the app and proxying /api requests.',
    repo: 'https://github.com/hasbeejay/fullstackwebdev-labtask/tree/main/Lab%2013%20Tasks',
    objectives: [
      'Create multi-stage Dockerfiles for the React storefront (Nginx) and the NestJS backend',
      'Run the storefront, API, and PostgreSQL as a hardened Docker Compose stack with health checks',
      'Proxy /api requests through Nginx and serve the Vite production build with security headers',
      'Add a GitHub Actions pipeline that builds, tests, scans with Trivy, and smoke-tests the containers',
      'Publish immutable images to GHCR and deploy them over SSH on main'
    ],
    outcome: 'A containerised full-stack e-commerce store with a working Compose stack, Nginx API proxy, end-to-end smoke tests, and an automated CI/CD pipeline for building, scanning, publishing, and deploying images.',
    tech: ['React', 'Axios', 'NestJS', 'PostgreSQL', 'Docker', 'Docker Compose', 'Nginx', 'GitHub Actions', 'Trivy', 'GHCR'],
    liveUrl: 'Lab 13 Tasks/Ecom Store Docker and CI:CD/dist/index.html',
    date: '20/12/26',
    status: 'Completed',
    colors: ['#2496ed', '#0db7ed'],
  },
];

/* ==========================================================
   Helpers
   ========================================================== */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const esc = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const icon = (id, cls = 'ico') => `<svg class="${cls}" aria-hidden="true"><use href="#${id}"/></svg>`;
const repoUrl = (lab) => lab.repo || CONFIG.github.url;
const gradient = (lab) => `--c1:${lab.colors[0]};--c2:${lab.colors[1]}`;

/* ==========================================================
   GitHub links (one place to change: CONFIG.github)
   ========================================================== */

function applyGithubConfig() {
  $$('[data-github]').forEach((a) => { a.href = CONFIG.github.url; });
  $$('[data-github-repo]').forEach((a) => { a.href = CONFIG.github.repoUrl; });
  $$('[data-github-handle]').forEach((el) => { el.textContent = '@' + CONFIG.github.username; });
}

/* ==========================================================
   Theme (light / dark, remembers the choice)
   ========================================================== */

const root = document.documentElement;
const themeBtn = $('#theme-toggle');
const themeMeta = $('meta[name="theme-color"]');

function applyTheme(theme) {
  root.dataset.theme = theme;
  themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  if (themeMeta) themeMeta.content = theme === 'dark' ? '#000000' : '#f5f5f7';
}

function initTheme() {
  let saved = null;
  try { saved = localStorage.getItem('theme'); } catch (e) { /* storage unavailable */ }
  const system = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  applyTheme(saved === 'dark' || saved === 'light' ? saved : system);

  themeBtn.addEventListener('click', () => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    try { localStorage.setItem('theme', next); } catch (e) { /* ignore */ }
  });
}

/* ==========================================================
   Clock and greeting widgets
   ========================================================== */

const tz = CONFIG.timezone;
const partsFmt = new Intl.DateTimeFormat('en-GB', { timeZone: tz, hourCycle: 'h23', hour: 'numeric', minute: 'numeric', second: 'numeric' });
const timeFmt = new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: '2-digit', hour12: true });
const dateFmt = new Intl.DateTimeFormat('en-GB', { timeZone: tz, weekday: 'long', day: 'numeric', month: 'long' });

function timeParts(date) {
  const out = {};
  partsFmt.formatToParts(date).forEach((p) => { if (p.type !== 'literal') out[p.type] = Number(p.value); });
  return out;
}

function greetingFor(hour) {
  if (hour >= 5 && hour < 12) return 'Good morning';
  if (hour >= 12 && hour < 17) return 'Good afternoon';
  if (hour >= 17 && hour < 21) return 'Good evening';
  return 'Good night';
}

function buildTicks() {
  const g = $('#clock-ticks');
  let markup = '';
  for (let i = 0; i < 60; i++) {
    const major = i % 5 === 0;
    const len = major ? 10 : 4;
    markup += `<line class="tick${major ? ' tick-hour' : ''}" x1="100" y1="${4 + 0}" x2="100" y2="${4 + len}" transform="rotate(${i * 6} 100 100)"/>`;
  }
  g.innerHTML = markup;
}

function initClock() {
  buildTicks();
  const hourHand = $('#hand-h');
  const minHand = $('#hand-m');
  const secHand = $('#hand-s');
  const timeEl = $('#clock-time');
  const dateEl = $('#clock-date');
  const greetEl = $('#greeting-time');
  let lastMinute = -1;
  let rafId = 0;
  let timerId = 0;

  const rotate = (el, deg) => el.setAttribute('transform', `rotate(${deg} 100 100)`);

  function update() {
    const now = new Date();
    const { hour, minute, second } = timeParts(now);
    const sec = second + (reduceMotion ? 0 : now.getMilliseconds() / 1000);

    rotate(secHand, sec * 6);
    rotate(minHand, (minute + sec / 60) * 6);
    rotate(hourHand, ((hour % 12) + minute / 60) * 30);

    if (minute !== lastMinute) {
      lastMinute = minute;
      timeEl.textContent = timeFmt.format(now);
      timeEl.setAttribute('datetime', now.toISOString());
      dateEl.textContent = dateFmt.format(now);
      greetEl.textContent = greetingFor(hour);
    }
  }

  function loop() {
    update();
    rafId = requestAnimationFrame(loop);
  }

  function start() {
    stop();
    update();
    if (reduceMotion) timerId = setInterval(update, 1000);
    else rafId = requestAnimationFrame(loop);
  }

  function stop() {
    cancelAnimationFrame(rafId);
    clearInterval(timerId);
  }

  document.addEventListener('visibilitychange', () => (document.hidden ? stop() : start()));
  start();
}

/* ==========================================================
   Lab cards and progress widget
   ========================================================== */

function cardTarget(lab) {
  return lab.liveUrl
    ? { href: encodeURI(lab.liveUrl), ext: ' target="_blank" rel="noopener noreferrer"', label: 'Live Preview' }
    : { href: `#/lab/${lab.id}`, ext: '', label: 'Live Preview' };
}

function labCard(lab) {
  const go = cardTarget(lab);
  const chips = lab.tech.slice(0, 3).map((t) => `<li class="chip">${esc(t)}</li>`).join('');
  return `
    <article class="lab-card" style="${gradient(lab)}">
      <div class="lab-top">
        <div class="lab-icon" aria-hidden="true">${lab.id}</div>
        <span class="lab-label">Lab ${lab.id}</span>
      </div>
      <h3><a class="card-link" href="${esc(go.href)}"${go.ext}>${esc(lab.title)}${lab.liveUrl ? '<span class="sr-only"> (opens in a new tab)</span>' : ''}</a></h3>
      ${chips ? `<ul class="chips" aria-label="Technologies">${chips}</ul>` : ''}
      <div class="lab-actions">
        <a class="btn-card-action secondary" href="${esc(repoUrl(lab))}" target="_blank" rel="noopener noreferrer" aria-label="View code for Lab ${lab.id} on GitHub">
          ${icon('i-github')} View Code
        </a>
        <a class="btn-card-action primary" href="${esc(go.href)}"${go.ext} aria-label="Live preview for Lab ${lab.id}">
          ${icon('i-external')} Live Preview
        </a>
      </div>
    </article>`;
}

function renderLabs() {
  $('#lab-grid').innerHTML = LABS.length
    ? LABS.map(labCard).join('')
    : '<p class="empty">No labs yet. Check back soon.</p>';

  $('#lab-count').textContent = LABS.length;
  $('#mini-stack').innerHTML = LABS
    .map((lab) => `<span class="mini-icon" style="${gradient(lab)}">${lab.id}</span>`)
    .join('');
}

/* ==========================================================
   Task (lab detail) view
   ========================================================== */

function taskHTML(lab) {
  const i = LABS.indexOf(lab);
  const prev = LABS[i - 1];
  const next = LABS[i + 1];

  const objectives = lab.objectives
    .map((o) => `<li><span class="check-dot">${icon('i-check')}</span><span>${esc(o)}</span></li>`)
    .join('');

  const rows = [
    ['Student', CONFIG.student],
    ['Roll number', CONFIG.rollNo],
    ['Class', CONFIG.className],
    ['Submitted to', CONFIG.instructor],
    ['Course', CONFIG.course],
    lab.date ? ['Date', lab.date] : null,
  ]
    .filter(Boolean)
    .map(([k, v]) => `<div class="list-row"><span>${esc(k)}</span><span>${esc(v)}</span></div>`)
    .join('');

  const statusRow = `<div class="list-row"><span>Status</span><span class="status">${esc(lab.status)}</span></div>`;
  const tech = lab.tech.map((t) => `<li class="chip">${esc(t)}</li>`).join('');

  return `
    <div class="wrap task" style="${gradient(lab)}">
      <a class="back" href="#labs">${icon('i-back')} All labs</a>

      <header class="task-head">
        <div class="lab-icon xl" aria-hidden="true">${lab.id}</div>
        <div>
          <p class="task-kicker">Lab ${lab.id}</p>
          <h1 id="task-title" tabindex="-1">${esc(lab.title)}</h1>
          <p class="lead">${esc(lab.description)}</p>
          <div class="actions">
            <a class="btn btn-primary" href="${esc(repoUrl(lab))}" target="_blank" rel="noopener noreferrer">
              ${icon('i-github')} View code on GitHub
            </a>
            ${lab.liveUrl ? `<a class="btn btn-ghost" href="${esc(encodeURI(lab.liveUrl))}" target="_blank" rel="noopener noreferrer">Open live demo</a>` : ''}
            <a class="btn btn-ghost" href="#labs">Back to labs</a>
          </div>
        </div>
      </header>

      <div class="task-grid">
        ${objectives ? `<section class="panel" aria-labelledby="obj-title">
          <h2 id="obj-title">Objectives</h2>
          <ul class="checks">${objectives}</ul>
          ${lab.outcome ? `<p class="outcome">${esc(lab.outcome)}</p>` : ''}
        </section>` : ''}

        <section class="panel" aria-labelledby="det-title">
          <h2 id="det-title">Details</h2>
          <div class="list">${rows}${statusRow}</div>
          ${tech ? `<ul class="chips tech" aria-label="Technologies used">${tech}</ul>` : ''}
        </section>
      </div>

      <nav class="pager" aria-label="Other labs">
        ${prev ? `<a class="prev" href="#/lab/${prev.id}"><small>Previous lab</small><strong>Lab ${prev.id}: ${esc(prev.title)}</strong></a>` : ''}
        ${next ? `<a class="next" href="#/lab/${next.id}"><small>Next lab</small><strong>Lab ${next.id}: ${esc(next.title)}</strong></a>` : ''}
      </nav>
    </div>`;
}

/* ==========================================================
   Router (hash based, so it works when opened from a file)
   ========================================================== */

const homeView = $('#home-view');
const taskView = $('#task-view');
const baseTitle = document.title;

function showTask(lab) {
  taskView.innerHTML = taskHTML(lab);
  homeView.hidden = true;
  taskView.hidden = false;
  document.title = `Lab ${lab.id}: ${lab.title} | ${CONFIG.student}`;
  window.scrollTo({ top: 0, behavior: 'instant' });
  $('#task-title').focus({ preventScroll: true });
}

function showHome(anchor) {
  const wasHidden = homeView.hidden;
  taskView.hidden = true;
  taskView.innerHTML = '';
  homeView.hidden = false;
  document.title = baseTitle;

  const target = anchor && document.getElementById(anchor);
  if (target) {
    target.scrollIntoView({ behavior: wasHidden ? 'instant' : 'smooth' });
  } else if (wasHidden || anchor === '/') {
    window.scrollTo({ top: 0, behavior: wasHidden ? 'instant' : 'smooth' });
  }
}

function route() {
  const hash = location.hash;
  const match = hash.match(/^#\/lab\/(\d+)$/);
  const lab = match && LABS.find((l) => l.id === Number(match[1]));

  if (lab) showTask(lab);
  else showHome(hash.slice(1));
}

/* ==========================================================
   Init
   ========================================================== */

function init() {
  initTheme();
  applyGithubConfig();
  renderLabs();
  initClock();
  route();
  window.addEventListener('hashchange', route);

  // Play the entrance animation once, then remove it so it never replays.
  document.body.classList.add('intro');
  setTimeout(() => document.body.classList.remove('intro'), 2600);
}

init();
