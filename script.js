/* =====================================================================
   STRIVERS ACADEMY LEARNING MANAGEMENT SYSTEM  ·  script.js
   Vanilla JavaScript, no frameworks, no external libraries.

   MAP OF THIS FILE
   01 Core utilities, localStorage wrapper, icons, toasts, modals
   02 Translations (English / Amharic)
   03 Generated artwork + the central Image Library (copy, download, ZIP)
   04 Demo database (seed data) and shared helpers
   05 Authentication (DEMO ONLY) and role permissions
   06 Online store: products, cart, checkout, orders, reviews, payments
   07 Courses, library, projects, news, teachers
   08 LMS: student / teacher dashboards, exams, assignments, attendance
   09 Director dashboard, Administration dashboard, generic CRUD
   10 Gallery page and administrator image tools
   11 Search, routing, global events, boot

   DEMO vs PRODUCTION
   Everything is stored in this browser's localStorage under the "sa_" prefix.
   That is for demonstration only. A real deployment needs a backend with a
   database, server-side password hashing, role checks on every request,
   verified payment webhooks (Telebirr / CBE Birr / bank) and protected file
   storage. See the BACKEND PLAN in the Download Center and the PaymentGateway
   adapter in section 06.
   ===================================================================== */
(function () {
'use strict';

/* ---------------------------------------------------------------------
   01  CORE UTILITIES
   --------------------------------------------------------------------- */
const $  = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const uid = (p = 'id') => p + '_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const num = v => (isFinite(+v) ? +v : 0);
const fmt = n => new Intl.NumberFormat('en-US').format(Math.round(num(n)));
const etb = n => 'ETB ' + new Intl.NumberFormat('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(num(n));
const today = () => new Date().toISOString().slice(0, 10);
const daysFromNow = n => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
const niceDate = d => { try { return new Date(d).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }); } catch (e) { return d; } };
const fmtBytes = b => b < 1024 ? b + ' B' : b < 1048576 ? (b / 1024).toFixed(1) + ' KB' : (b / 1048576).toFixed(2) + ' MB';
const slug = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'item';
const debounce = (fn, ms = 180) => { let t; return (...a) => { clearTimeout(t); t = setTimeout(() => fn(...a), ms); }; };
const stars = n => '★'.repeat(Math.round(n)) + '☆'.repeat(5 - Math.round(n));
const isEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(v).trim());
const isPhone = v => /^(\+?251|0)?\s?[79]\d{8}$/.test(String(v).replace(/[\s-]/g, ''));

/* localStorage wrapper. Falls back to memory when storage is blocked. */
const MEM = {};
const Store = {
  get(k, def) {
    try { const v = localStorage.getItem('sa_' + k); return v == null ? (k in MEM ? MEM[k] : def) : JSON.parse(v); }
    catch (e) { return k in MEM ? MEM[k] : def; }
  },
  set(k, v) {
    MEM[k] = v;
    try { localStorage.setItem('sa_' + k, JSON.stringify(v)); return true; }
    catch (e) { toast('Browser storage is full or blocked. Changes will be lost on reload.', 'warn'); return false; }
  },
  del(k) { delete MEM[k]; try { localStorage.removeItem('sa_' + k); } catch (e) { /* ignore */ } }
};

/* icons */
const IC = {
  search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  cart: '<circle cx="9" cy="20" r="1.5"/><circle cx="18" cy="20" r="1.5"/><path d="M2 3h3l2.7 12.4a1 1 0 0 0 1 .8h8.8a1 1 0 0 0 1-.8L20 7H6"/>',
  bell: '<path d="M6 8a6 6 0 1 1 12 0c0 7 3 8 3 8H3s3-1 3-8"/><path d="M10 20a2 2 0 0 0 4 0"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
  moon: '<path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z"/>',
  menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  download: '<path d="M12 3v12m0 0-4-4m4 4 4-4M4 21h16"/>',
  upload: '<path d="M12 15V3m0 0L8 7m4-4 4 4M4 21h16"/>',
  copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15V5a2 2 0 0 1 2-2h10"/>',
  link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3A4 4 0 0 0 11 18.7l1-1"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
  check: '<path d="m5 12 5 5 9-10"/>',
  trash: '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',
  edit: '<path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="m13.5 6.5 4 4"/>',
  folder: '<path d="M3 6a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  star: '<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>',
  book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5M8 7h7"/>',
  cap: '<path d="m2 9 10-5 10 5-10 5z"/><path d="M6 11v5c3 2.5 9 2.5 12 0v-5"/>',
  chart: '<path d="M4 20V4M4 20h16M8 16v-5M13 16V8M18 16v-3"/>',
  users: '<circle cx="9" cy="8" r="3.5"/><path d="M2 20c0-3.5 3-6 7-6s7 2.5 7 6"/><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.3c2.3.7 4 2.6 4 5.7"/>',
  shield: '<path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
  play: '<path d="M7 4v16l13-8z"/>',
  file: '<path d="M6 3h8l5 5v13H6z"/><path d="M14 3v5h5"/>',
  image: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="m21 16-5-5-9 9"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/>',
  phone: '<path d="M5 3h4l2 5-2.5 1.5a11 11 0 0 0 6 6L16 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 5a2 2 0 0 1 2-2z"/>',
  pin: '<path d="M12 21s7-6 7-12a7 7 0 0 0-14 0c0 6 7 12 7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  award: '<circle cx="12" cy="9" r="6"/><path d="m8.5 14-1.5 8 5-3 5 3-1.5-8"/>',
  pen: '<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>',
  zap: '<path d="M13 2 3 14h8l-1 8 10-12h-8z"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
  heart: '<path d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6-8 11-8 11z"/>',
  code: '<path d="m8 8-5 4 5 4M16 8l5 4-5 4M14 5l-4 14"/>',
  facebook: '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8.5A.5.5 0 0 1 14 8z"/>',
  send: '<path d="m21 3-9.5 18-2.5-8L1 10.5z"/><path d="m21 3-12 10"/>',
  camera: '<path d="M4 8h3l2-3h6l2 3h3v12H4z"/><circle cx="12" cy="13" r="3.5"/>',
  up: '<path d="m6 15 6-6 6 6"/>',
  grid: '<rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/>',
  store: '<path d="M3 9 5 4h14l2 5"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 12v8h14v-8"/>',
  flask: '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/>',
  logout: '<path d="M9 4H5a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h4M16 8l4 4-4 4M20 12H9"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
  receipt: '<path d="M6 3h12v18l-3-2-3 2-3-2-3 2z"/><path d="M9 8h6M9 12h6"/>',
  refresh: '<path d="M20 11a8 8 0 1 0-2 5.3M20 4v7h-7"/>',
  arrow: '<path d="M5 12h14m-5-5 5 5-5 5"/>'
};
const ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${IC[n] || ''}</svg>`;
function hydrateIcons(root = document) {
  $$('[data-ico]', root).forEach(el => { if (!el.firstChild) el.innerHTML = ico(el.dataset.ico); });
}

/* toast notifications */
function toast(msg, type = '') {
  const box = $('#toasts'); if (!box) return;
  const el = document.createElement('div');
  el.className = 'toast ' + type; el.textContent = msg; el.setAttribute('role', 'status');
  while (box.children.length >= 3) box.firstChild.remove();
  box.appendChild(el);
  setTimeout(() => { el.style.transition = 'opacity .4s'; el.style.opacity = '0'; setTimeout(() => el.remove(), 450); }, 3200);
}

/* modal helpers */
let lastFocus = null;
function openModal(html, size = '') {
  lastFocus = document.activeElement;
  $('#modalBody').innerHTML = html;
  const card = $('#modalCard'); card.className = 'modal-card ' + size;
  hydrateIcons(card); hydrateImages(card);
  $('#modal').hidden = false; document.body.style.overflow = 'hidden';
  const f = card.querySelector('input:not([type=hidden]),select,textarea,button:not(.modal-x)');
  (f || card).focus && (f || card).focus();
}
function closeModal() {
  $('#modal').hidden = true; $('#modalBody').innerHTML = '';
  document.body.style.overflow = ''; pendingConfirm = null; stopExam();
  if (lastFocus && lastFocus.focus) try { lastFocus.focus(); } catch (e) { /* ignore */ }
}
let pendingConfirm = null;
function confirmBox(message, onYes, yesLabel = 'Yes, continue') {
  pendingConfirm = onYes;
  openModal(`<h2 id="modalTitle">Please confirm</h2><p>${esc(message)}</p><div class="modal-actions"><button class="btn btn-danger" data-act="confirmYes">${esc(yesLabel)}</button><button class="btn btn-ghost" data-act="closeModal">Cancel</button></div>`, 'narrow');
}
function copyText(text) {
  const fallback = () => {
    const ta = document.createElement('textarea'); ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select(); let ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove(); return ok;
  };
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(() => true).catch(() => fallback());
  return Promise.resolve(fallback());
}
function saveBlob(blob, name) {
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = name;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* ---------------------------------------------------------------------
   02  TRANSLATIONS  (English text lives in the HTML; Amharic overrides here)
   Have a native Amharic speaker review these before publishing.
   --------------------------------------------------------------------- */
const AM = {
  'a11y.skip': 'ወደ ዋናው ይዘት ዝለል', 'brand.sub': 'የትምህርት አስተዳደር ሥርዓት',
  'nav.home': 'መነሻ', 'nav.about': 'ስለ እኛ', 'nav.learning': 'የትምህርት ማዕከል', 'nav.courses': 'ኮርሶች', 'nav.library': 'ዲጂታል ቤተ-መጻሕፍት',
  'nav.store': 'የመስመር ላይ መደብር', 'nav.projects': 'ፕሮጀክቶቼ', 'nav.gallery': 'የምስል ማዕከል', 'nav.teachers': 'መምህራን', 'nav.portal': 'የተማሪ መግቢያ', 'nav.contact': 'ያግኙን',
  'hero.lms': 'የትምህርት አስተዳደር ሥርዓት', 'tagline': 'ተማር። ፍጠር። ፈጠራ። ስኬት።', 'hero.explore': 'ትምህርት ያስሱ', 'hero.store': 'መደብሩን ይጎብኙ',
  'home.about.h': 'የሚማር፣ የሚገነባና የሚያካፍል ትምህርት ቤት', 'btn.readmore': 'ስለ እኛ ተጨማሪ ያንብቡ', 'home.courses': 'ተመራጭ ኮርሶች', 'home.products': 'ተመራጭ ምርቶች',
  'home.innov': 'የቅርብ ጊዜ ፈጠራዎች', 'home.stats': 'የትምህርት ስታቲስቲክስ', 'home.ach': 'የትምህርት ቤቱ ስኬቶች', 'home.stories': 'የተማሪዎች የስኬት ታሪኮች', 'home.news': 'የቅርብ ጊዜ ማስታወቂያዎች', 'home.testi': 'ሰዎች ምን ይላሉ',
  'about.h': 'ስለ ስትራይቨርስ አካዳሚ', 'about.vision': 'ራዕይ', 'about.mission': 'ተልዕኮ', 'about.values': 'ዋና እሴቶች', 'about.obj': 'የትምህርት ዓላማዎች', 'about.programs': 'የትምህርት ፕሮግራሞች',
  'about.facilities': 'የትምህርት ቤቱ መገልገያዎች', 'about.tech': 'ቴክኖሎጂና ፈጠራ', 'about.admin': 'የትምህርት ቤቱ አስተዳደር', 'about.activities': 'የትምህርት ቤቱ እንቅስቃሴዎች',
  'learning.h': 'ለእያንዳንዱ ተማሪ፣ መምህርና መሪ አንድ ቦታ', 'courses.h': 'ኮርሶች', 'library.h': 'ዲጂታል ቤተ-መጻሕፍት', 'store.h': 'የመስመር ላይ መደብር', 'teachers.h': 'መምህራኖቻችን',
  'portal.h': 'የተማሪ መግቢያ', 'news.h': 'ማስታወቂያዎችና ዜና', 'contact.h': 'ያግኙን',
  'ui.login': 'ግባ', 'ui.register': 'ተመዝገብ', 'ui.logout': 'ውጣ', 'ui.add': 'ወደ ጋሪ ጨምር', 'ui.buy': 'አሁን ግዛ', 'ui.cart': 'ጋሪ', 'ui.checkout': 'ክፍያ ጨርስ', 'ui.search': 'ፈልግ',
  'ui.download': 'አውርድ', 'ui.copy': 'ቅዳ', 'ui.view': 'ተመልከት', 'ui.enroll': 'ተመዝገብ', 'ui.send': 'ላክ', 'ui.price': 'ዋጋ', 'ui.all': 'ሁሉም', 'ui.account': 'መለያዬ', 'ui.orders': 'የትዕዛዝ ታሪክ',
  'ui.dashboard': 'ዳሽቦርድ', 'ui.notifications': 'ማሳወቂያዎች', 'ui.selectAll': 'ሁሉንም ምረጥ', 'ui.empty': 'ምንም የለም'
};
let LANG = 'en';
function t(key, fallback) { return (LANG === 'am' && AM[key]) || fallback; }
function applyI18n() {
  document.documentElement.lang = LANG;
  $$('[data-i18n]').forEach(el => {
    if (el.dataset.en == null) el.dataset.en = el.textContent;
    el.textContent = (LANG === 'am' && AM[el.dataset.i18n]) ? AM[el.dataset.i18n] : el.dataset.en;
  });
  const sel = $('#langSel'); if (sel) sel.value = LANG;
}

/* ---------------------------------------------------------------------
   03  GENERATED ARTWORK  (placeholder illustrations, replaceable in Admin)
   --------------------------------------------------------------------- */
const R = (x, y, w, h, f, rx = 0, o = 1) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" opacity="${o}"/>`;
const C = (x, y, r, f, o = 1) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" opacity="${o}"/>`;
const TX = (x, y, s, sz, f, anc = 'middle', w = 700) => `<text x="${x}" y="${y}" font-size="${sz}" fill="${f}" text-anchor="${anc}" font-weight="${w}" font-family="Arial,Helvetica,sans-serif">${s}</text>`;
const PA = (d, f = 'none', s = 'none', sw = 0, o = 1) => `<path d="${d}" fill="${f}" stroke="${s}" stroke-width="${sw}" opacity="${o}" stroke-linecap="round" stroke-linejoin="round"/>`;
const PAL = [['#0B1F4B', '#2450A8', '#E3B93C'], ['#102A5C', '#0E7490', '#F5C451'], ['#1A1F4D', '#6D4BC0', '#E8C45F'], ['#0B3B3C', '#1E8A7E', '#EDC65A'], ['#3B1A2E', '#A23B5E', '#F2C96B'], ['#14213D', '#3A6EA5', '#FCA311']];
const WH = '#FFFFFF';
function person(a, b, g, p, role) {
  const sk = ['#8D5A3B', '#A9714B', '#6B4226', '#C58C5E', '#5B3A29'][p % 5], hr = ['#1a1109', '#241710', '#0f0a06'][p % 3];
  const head = C(160, 430, 200, b, .35) + C(660, 120, 140, g, .14) + PA('M150 520C150 400 260 350 400 350S650 400 650 520Z', role === 'teacher' ? WH : g) + R(365, 300, 70, 70, sk, 20) + C(400, 230, 92, sk)
    + PA('M308 220C300 130 370 110 400 110S505 135 492 220C470 175 430 160 400 160S330 175 308 220Z', hr) + C(368, 238, 7, '#111') + C(432, 238, 7, '#111') + PA('M375 275Q400 295 425 275', 'none', '#3a1d10', 5);
  return head + (role === 'student'
    ? PA('M280 130L400 78L520 130L400 182Z', a) + R(340, 150, 120, 22, a) + PA('M520 130v70', 'none', g, 5) + C(520, 205, 9, g)
    : `<circle cx="368" cy="238" r="24" fill="none" stroke="${a}" stroke-width="5"/><circle cx="432" cy="238" r="24" fill="none" stroke="${a}" stroke-width="5"/><path d="M392 238h16" stroke="${a}" stroke-width="5"/>` + R(500, 410, 120, 80, a, 6) + R(509, 419, 102, 62, g, 4));
}
const SCENES = {
  campus: (a, b, g) => C(620, 130, 60, g, .9) + C(620, 130, 92, g, .18) + R(0, 400, 800, 120, '#06122c', 0, .5) + R(190, 230, 420, 190, WH, 0, .96) + PA('M170 232L400 150 630 232Z', g, 'none', 0)
    + [0, 1, 2, 3, 4, 5].map(i => R(215 + i * 65, 262, 26, 62, b)).join('') + R(365, 335, 70, 85, a) + R(396, 86, 4, 66, WH) + PA('M400 88h40l-10 13 10 13h-40z', g)
    + [80, 140, 700, 745].map((x, i) => C(x, 392 - (i % 2) * 12, 34 + (i % 2) * 10, '#1c7a57', .9) + R(x - 4, 400, 8, 30, '#4a3a2a')).join(''),
  classroom: (a, b, g) => R(0, 380, 800, 140, '#06122c', 0, .5) + R(90, 60, 620, 220, '#0d3b36', 10) + R(90, 60, 620, 220, 'none', 10) + PA('M90 60h620v220H90z', 'none', g, 9)
    + PA('M140 120h220M140 165h320M140 210h170M500 140l40 42 80-80', 'none', WH, 6, .85) + R(90, 280, 620, 12, g)
    + [0, 1, 2].map(r => [0, 1, 2, 3].map(c => R(95 + c * 165 + r * 12, 335 + r * 52, 120, 30, r % 2 ? b : WH, 6, .92) + R(115 + c * 165 + r * 12, 365 + r * 52, 8, 22, '#fff', 0, .6) + R(185 + c * 165 + r * 12, 365 + r * 52, 8, 22, '#fff', 0, .6)).join('')).join(''),
  student: (a, b, g, p) => person(a, b, g, p, 'student'),
  teacher: (a, b, g, p) => person(a, b, g, p, 'teacher'),
  circuit: (a, b, g) => PA('M60 120h200l40 40h160l40-40h240M60 260h120l40 40h220l40-40h160M60 400h300l40-40h340M200 60v110M600 460V330M420 60v80', 'none', g, 5, .8)
    + [[260, 120], [300, 160], [460, 160], [500, 120], [180, 260], [220, 300], [440, 300], [480, 260], [400, 360], [200, 170], [600, 330], [420, 140]].map(([x, y]) => C(x, y, 11, WH) + C(x, y, 5, g)).join('')
    + R(300, 190, 200, 140, a, 16) + R(300, 190, 200, 140, 'none', 16) + PA('M300 190h200v140H300z', 'none', g, 6) + TX(400, 285, 'SA', 70, g),
  book: (a, b, g) => R(150, 330, 500, 56, WH, 8) + R(170, 270, 460, 56, g, 8) + R(190, 214, 420, 56, WH, 8, .92) + R(210, 160, 380, 52, b, 8) + R(150, 330, 40, 56, a, 8, .35) + R(170, 270, 36, 56, a, 8, .3)
    + R(250, 340, 250, 8, a, 4, .4) + R(280, 282, 200, 8, a, 4, .4) + C(600, 120, 50, g, .85) + TX(600, 136, '★', 48, a),
  notes: (a, b, g) => R(220, 90, 360, 350, WH, 14) + R(220, 90, 52, 350, a, 14, .9) + [0, 1, 2, 3, 4, 5].map(i => R(300, 150 + i * 44, i % 3 === 2 ? 150 : 230, 10, b, 5, .6)).join('') + PA('M520 90v90l28-22 28 22V90', g) + [0, 1, 2, 3, 4].map(i => C(246, 140 + i * 66, 8, WH)).join(''),
  paper: (a, b, g) => R(230, 70, 340, 400, WH, 10) + R(262, 110, 150, 16, a, 6, .85) + [0, 1, 2, 3, 4, 5, 6].map(i => R(262, 160 + i * 38, 276, 9, b, 5, .45)).join('') + C(500, 380, 46, g) + PA('M480 380l14 16 28-34', 'none', a, 8) + R(140, 150, 110, 220, g, 10, .0),
  video: (a, b, g) => R(100, 110, 600, 320, '#06122c', 20, .85) + R(100, 110, 600, 320, 'none', 20) + PA('M100 130a20 20 0 0 1 20-20h560a20 20 0 0 1 20 20v280a20 20 0 0 1-20 20H120a20 20 0 0 1-20-20z', 'none', g, 6) + C(400, 270, 74, g) + PA('M378 232v76l66-38z', a) + R(140, 396, 520, 8, WH, 4, .3) + R(140, 396, 230, 8, g, 4),
  chart: (a, b, g) => R(120, 90, 560, 340, WH, 18, .95) + [0, 1, 2, 3, 4].map(i => R(170 + i * 100, 380 - [90, 150, 120, 210, 260][i], 62, [90, 150, 120, 210, 260][i], i % 2 ? b : a, 8)).join('') + PA('M170 330L270 270 370 300 470 190 570 130', 'none', g, 8) + C(570, 130, 12, g),
  tablet: (a, b, g) => R(200, 60, 400, 400, '#0a1636', 34) + R(222, 86, 356, 348, WH, 14) + R(250, 118, 180, 20, a, 8) + [0, 1, 2, 3, 4].map(i => R(250, 166 + i * 34, i % 2 ? 250 : 300, 10, b, 5, .5)).join('') + R(250, 350, 120, 52, g, 12) + C(400, 450, 8, '#27395f'),
  pencils: (a, b, g) => R(280, 300, 240, 170, WH, 18, .95) + R(280, 300, 240, 40, g, 0, .9) + [['#E0453B', 330], ['#F5C451', 380], ['#2F9E6B', 430], ['#3A6EA5', 480]].map(([c, x], i) => R(x - 18 + i * 0, 110 + i * 14, 36, 200 - i * 14, c, 4) + PA(`M${x - 18} ${110 + i * 14}L${x} ${72 + i * 14}L${x + 18} ${110 + i * 14}Z`, '#F1D3A8') + PA(`M${x - 7} ${88 + i * 14}L${x} ${72 + i * 14}L${x + 7} ${88 + i * 14}Z`, '#222')).join('') + R(150, 380, 90, 90, b, 10) + R(150, 380, 90, 22, g, 6),
  design: (a, b, g) => C(300, 250, 130, g, .92) + C(440, 250, 130, WH, .75) + C(370, 340, 130, b, .8) + PA('M560 90l120 120M600 90l90 90', 'none', WH, 10, .8) + R(560, 60, 24, 190, g, 6) + TX(110, 130, 'Aa', 80, WH, 'start', 800),
  art: (a, b, g, p) => [0, 1, 2, 3, 4, 5, 6].map(i => C(110 + i * 100 + (p % 3) * 12, 140 + ((i * 97) % 240), 54 + ((i * 31 + p * 13) % 60), [g, WH, b][i % 3], .35 + (i % 3) * .2)).join('') + PA('M0 420C150 300 250 500 400 400S650 300 800 420V520H0Z', g, 'none', 0, .35) + PA('M0 380C150 260 250 460 400 360S650 260 800 380', 'none', WH, 6, .7),
  web: (a, b, g) => R(90, 70, 620, 380, WH, 14) + R(90, 70, 620, 44, a, 14) + R(90, 100, 620, 14, a) + [0, 1, 2].map(i => C(122 + i * 24, 92, 7, [g, WH, b][i])).join('') + R(120, 140, 560, 120, b, 10, .9) + TX(200, 215, '&lt;/&gt;', 54, WH) + [0, 1, 2].map(i => R(120 + i * 190, 285, 170, 140, '#E8EDF8', 10) + R(136 + i * 190, 301, 80, 12, a, 6, .8) + R(136 + i * 190, 325, 138, 8, b, 4, .4)).join('') + R(560, 150, 100, 36, g, 18),
  code: (a, b, g) => R(100, 90, 600, 340, '#06122c', 16) + R(100, 90, 600, 40, '#0f2352', 16) + [0, 1, 2].map(i => C(130 + i * 26, 110, 7, [g, WH, b][i])).join('')
    + [[150, 160, 220, g], [190, 196, 300, WH], [190, 232, 180, b], [230, 268, 260, WH], [190, 304, 140, g], [150, 340, 200, WH], [150, 376, 90, b]].map(([x, y, w, c]) => R(x, y, w, 12, c, 6, .8)).join('') + TX(610, 350, '{ }', 90, g),
  math: (a, b, g) => TX(180, 200, '∑', 150, g) + TX(400, 190, 'π', 130, WH) + TX(610, 200, '√x', 100, g) + TX(250, 360, 'x²+y²', 70, WH) + TX(560, 360, '= r²', 70, g) + PA('M80 420h640', 'none', WH, 4, .5) + PA('M100 470l60-90 60 90 60-90 60 90', 'none', g, 4, .6),
  science: (a, b, g) => [0, 60, 120].map(r => `<ellipse cx="400" cy="260" rx="250" ry="90" fill="none" stroke="${g}" stroke-width="6" opacity=".85" transform="rotate(${r} 400 260)"/>`).join('') + C(400, 260, 38, WH) + C(400, 260, 18, g) + [[620, 226], [260, 340], [330, 140]].map(([x, y]) => C(x, y, 16, WH)).join(''),
  camera: (a, b, g) => R(130, 150, 540, 280, '#06122c', 36) + R(300, 110, 120, 60, '#06122c', 16) + C(400, 290, 112, WH, .95) + C(400, 290, 88, b) + C(400, 290, 50, a) + C(370, 262, 16, WH, .8) + C(610, 200, 20, g) + R(160, 180, 90, 18, g, 9),
  poster: (a, b, g) => R(230, 50, 340, 430, WH, 8) + R(250, 70, 300, 200, b, 4) + C(400, 170, 62, g) + TX(400, 330, 'YOUR', 40, a) + TX(400, 380, 'DESIGN', 54, a) + R(300, 410, 200, 10, g, 5) + R(330, 436, 140, 8, b, 4, .5),
  server: (a, b, g) => [0, 1, 2].map(i => R(190, 100 + i * 112, 420, 92, '#06122c', 12) + R(190, 100 + i * 112, 420, 92, 'none', 12) + C(240, 146 + i * 112, 11, i === 1 ? WH : g) + R(290, 138 + i * 112, 200, 16, b, 8, .7) + R(520, 138 + i * 112, 60, 16, g, 8)).join('') + PA('M400 480v30', 'none', g, 8),
  banner: (a, b, g, p, label) => C(700, 60, 220, g, .12) + C(90, 480, 200, WH, .06) + PA('M0 400C200 340 400 470 800 360V520H0Z', g, 'none', 0, .25) + TX(400, 250, label || 'STRIVERS ACADEMY', label && label.length > 22 ? 34 : 64, WH, 'middle', 800) + R(300, 285, 200, 6, g, 3) + TX(400, 345, 'STRIVERS ACADEMY', 22, g, 'middle', 700),
  notfound: (a, b, g) => TX(400, 300, '404', 190, g, 'middle', 800) + TX(400, 380, 'PAGE NOT FOUND', 30, WH) + PA('M150 440h500', 'none', WH, 4, .4)
};
function logoSvg() {
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200"><path d="M100 8 176 36v64c0 46-31 76-76 92C55 176 24 146 24 100V36z" fill="#0B1F4B" stroke="#D4AF37" stroke-width="8"/><path d="M100 24 160 46v54c0 36-24 60-60 74-36-14-60-38-60-74V46z" fill="none" stroke="#D4AF37" stroke-width="2" opacity=".6"/><text x="100" y="126" font-size="92" fill="#D4AF37" text-anchor="middle" font-weight="800" font-family="Georgia,serif">S</text><path d="m100 38 5 11 12 1.5-9 8 2.5 12-10.500-6-10.500 6 2.500-12-9-8 12-1.500z" fill="#fff" transform="translate(0 -4) scale(.9) translate(11 4)"/></svg>';
}
function art(kind, p = 0, label = '') {
  if (kind === 'logo') return logoSvg();
  const [a, b, g] = PAL[p % PAL.length];
  const sc = (SCENES[kind] || SCENES.art)(a, b, g, p, label);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520" width="800" height="520"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="800" height="520" fill="url(#g)"/>${sc}</svg>`;
}
const toURI = svg => 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
const svgBytes = svg => new TextEncoder().encode(svg).length;

/* ---------------------------------------------------------------------
   03b  THE CENTRAL IMAGE LIBRARY
   Every <img data-img="id"> on every page reads from this one list, so
   anything shown on the website can be found, copied and downloaded here.
   --------------------------------------------------------------------- */
const FOLDERS_DEFAULT = ['school', 'students', 'teachers', 'courses', 'products', 'projects', 'technology', 'banners', 'gallery'];
const CATS = [['all', 'All Images'], ['school', 'School Images'], ['education', 'Education Images'], ['students', 'Student Images'], ['teachers', 'Teacher Images'], ['courses', 'Course Images'],
  ['products', 'Product Images'], ['projects', 'Project Images'], ['technology', 'Technology Images'], ['promo', 'Promotional Images'], ['creative', 'Creative Designs'], ['other', 'Other Images']];
const CAT_FOLDER = { school: 'school', education: 'gallery', students: 'students', teachers: 'teachers', courses: 'courses', products: 'products', projects: 'projects', technology: 'technology', promo: 'banners', creative: 'gallery', other: 'gallery' };
const PH = 'Placeholder illustration. Replace it with a real photograph from Gallery → Replace.';
/* [id, name, category, art kind, palette, description, optional banner text] */
const IMG_SEED = [
  ['school-logo', 'Strivers Academy logo', 'school', 'logo', 0, 'School logo (placeholder shield). Replace with the official logo.'],
  ['hero-campus', 'Campus hero illustration', 'school', 'campus', 0, 'Homepage hero: school campus. ' + PH],
  ['school-main-building', 'Main building', 'school', 'campus', 3, 'School main building. ' + PH],
  ['school-gate', 'School entrance', 'school', 'campus', 4, 'School entrance. ' + PH],
  ['hero-classroom', 'Classroom hero illustration', 'education', 'classroom', 1, 'Homepage hero: classroom. ' + PH],
  ['edu-classroom', 'Classroom', 'education', 'classroom', 5, 'Classroom facility. ' + PH],
  ['edu-library', 'School library', 'education', 'book', 2, 'Library facility. ' + PH],
  ['edu-lab', 'Laboratory and computer room', 'education', 'science', 3, 'Laboratory and computer room. ' + PH],
  ['lib-textbook', 'Library cover: textbooks', 'education', 'book', 0, 'Cover image for textbooks in the Digital Library.'],
  ['lib-notes', 'Library cover: notes', 'education', 'notes', 1, 'Cover image for student notes.'],
  ['lib-exam', 'Library cover: exam papers', 'education', 'paper', 5, 'Cover image for past examination papers.'],
  ['lib-video', 'Library cover: videos', 'education', 'video', 2, 'Cover image for educational videos.'],
  ['lib-research', 'Library cover: research', 'education', 'chart', 3, 'Cover image for research documents.'],
  ['lib-guide', 'Library cover: study guides', 'education', 'tablet', 4, 'Cover image for digital study guides.'],
  ['stu-1', 'Student portrait 1', 'students', 'student', 0, 'Student portrait. ' + PH],
  ['stu-2', 'Student portrait 2', 'students', 'student', 1, 'Student portrait. ' + PH],
  ['stu-3', 'Student portrait 3', 'students', 'student', 3, 'Student portrait. ' + PH],
  ['tea-1', 'Teacher portrait 1', 'teachers', 'teacher', 1, 'Teacher portrait. ' + PH],
  ['tea-2', 'Teacher portrait 2', 'teachers', 'teacher', 2, 'Teacher portrait. ' + PH],
  ['tea-3', 'Teacher portrait 3', 'teachers', 'teacher', 4, 'Teacher portrait. ' + PH],
  ['crs-programming', 'Course: Web programming', 'courses', 'code', 0, 'Course cover: web programming.'],
  ['crs-math', 'Course: Mathematics', 'courses', 'math', 5, 'Course cover: mathematics.'],
  ['crs-science', 'Course: General science', 'courses', 'science', 3, 'Course cover: general science.'],
  ['crs-english', 'Course: English', 'courses', 'book', 4, 'Course cover: English.'],
  ['crs-design', 'Course: Graphic design', 'courses', 'design', 2, 'Course cover: graphic design.'],
  ['crs-ict', 'Course: ICT and electronics', 'courses', 'circuit', 1, 'Course cover: ICT and electronics.'],
  ['crs-business', 'Course: Entrepreneurship', 'courses', 'chart', 0, 'Course cover: entrepreneurship.'],
  ['crs-photo', 'Course: Photography', 'courses', 'camera', 5, 'Course cover: photography.'],
  ['prod-study-guides', 'Product: Study guide bundle', 'products', 'book', 0, 'Product photo: study guide bundle.'],
  ['prod-ebook-math', 'Product: Mathematics e-book', 'products', 'tablet', 5, 'Product photo: mathematics e-book.'],
  ['prod-notes', 'Product: Exam prep notes', 'products', 'notes', 1, 'Product photo: exam preparation notes.'],
  ['prod-supplies', 'Product: School supplies kit', 'products', 'pencils', 2, 'Product photo: school supplies kit.'],
  ['prod-templates', 'Product: Design templates', 'products', 'design', 4, 'Product photo: social media design templates.'],
  ['prod-artwork', 'Product: Digital artwork', 'products', 'art', 2, 'Product photo: digital artwork collection.'],
  ['prod-website', 'Product: Website template', 'products', 'web', 0, 'Product photo: website starter template.'],
  ['prod-research', 'Product: Research writing guide', 'products', 'paper', 3, 'Product photo: research writing guide.'],
  ['prod-electronics', 'Product: Electronics kit', 'products', 'circuit', 5, 'Product photo: beginner electronics kit.'],
  ['prod-programming-book', 'Product: Programming basics book', 'products', 'code', 3, 'Product photo: programming basics book.'],
  ['prod-workbook', 'Product: Creative workbook', 'products', 'notes', 4, 'Product photo: creative project workbook.'],
  ['prod-poster', 'Product: Custom poster design', 'products', 'poster', 1, 'Product photo: custom poster design service.'],
  ['proj-lms', 'Project: Strivers LMS', 'projects', 'web', 0, 'Project image: this learning management system.'],
  ['proj-quiz', 'Project: Quiz engine', 'projects', 'code', 2, 'Project image: JavaScript quiz engine.'],
  ['proj-brand', 'Project: Brand identity', 'projects', 'design', 1, 'Project image: brand identity design.'],
  ['proj-illustration', 'Project: Digital illustration', 'projects', 'art', 4, 'Project image: digital illustration.'],
  ['proj-photo', 'Project: Photography series', 'projects', 'camera', 3, 'Project image: photography series.'],
  ['proj-edu', 'Project: Educational resources', 'projects', 'book', 5, 'Project image: educational resources.'],
  ['proj-iot', 'Project: Electronics experiment', 'projects', 'circuit', 2, 'Project image: technology experiment.'],
  ['proj-research', 'Project: Research study', 'projects', 'chart', 1, 'Project image: research project.'],
  ['tech-circuit', 'Technology: circuit board', 'technology', 'circuit', 0, 'Technology image: circuit board.'],
  ['tech-code', 'Technology: source code', 'technology', 'code', 1, 'Technology image: source code editor.'],
  ['tech-server', 'Technology: servers', 'technology', 'server', 5, 'Technology image: server racks.'],
  ['hero-innovation', 'Innovation hero illustration', 'technology', 'circuit', 2, 'Homepage hero: innovation.'],
  ['promo-banner-main', 'Banner: Learn Create Innovate Succeed', 'promo', 'banner', 0, 'Main promotional banner.', 'LEARN. CREATE. INNOVATE. SUCCEED.'],
  ['promo-banner-store', 'Banner: Online store', 'promo', 'banner', 4, 'Online store promotional banner.', 'ORIGINAL PRODUCTS, MADE HERE'],
  ['promo-404', 'Error page illustration', 'promo', 'notfound', 0, 'Illustration used on the 404 page.'],
  ['art-abstract-1', 'Digital artwork: Waves', 'creative', 'art', 0, 'Digital artwork sample.'],
  ['art-abstract-2', 'Digital artwork: Orbits', 'creative', 'art', 3, 'Digital artwork sample.'],
  ['art-poster', 'Poster design sample', 'creative', 'poster', 2, 'Poster design sample.'],
  ['misc-placeholder', 'General placeholder', 'other', 'art', 5, 'General placeholder image.']
];
const SEED_CACHE = IMG_SEED.map(([id, name, cat, kind, pal, desc, label]) => {
  const svg = art(kind, pal, label); const m = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
  return { id, name, cat, folder: CAT_FOLDER[cat], file: slug(name) + '.svg', desc, src: toURI(svg), w: +m[1], h: +m[2], bytes: svgBytes(svg), mime: 'image/svg+xml', seed: true, created: 0 };
});
let IMGSTATE = Object.assign({ removed: [], edits: {}, added: [], folders: [] }, Store.get('images', {}));
let IMGS = [];
function rebuildImages() {
  IMGS = SEED_CACHE.filter(s => !IMGSTATE.removed.includes(s.id)).map(s => Object.assign({}, s, IMGSTATE.edits[s.id] || {})).concat(IMGSTATE.added);
}
function saveImages() { const ok = Store.set('images', IMGSTATE); rebuildImages(); return ok; }
const getImg = id => IMGS.find(i => i.id === id);
const imgAlt = im => im ? (im.alt || im.name + (im.desc ? '. ' + im.desc.split('. ')[0] : '')) : '';
const allFolders = () => Array.from(new Set(FOLDERS_DEFAULT.concat(IMGSTATE.folders)));
const FALLBACK = toURI('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 520"><rect width="800" height="520" fill="#d9deea"/><text x="400" y="270" font-size="40" fill="#5b6783" text-anchor="middle" font-family="Arial">Image not available</text></svg>');
function hydrateImages(root = document) {
  $$('img[data-img]', root).forEach(el => {
    const im = getImg(el.dataset.img);
    el.src = im ? im.src : FALLBACK;
    el.alt = el.dataset.alt || imgAlt(im) || 'Image';
    el.decoding = 'async'; if (!el.hasAttribute('loading')) el.loading = 'lazy';
    el.onerror = () => { if (el.src !== FALLBACK) el.src = FALLBACK; };
  });
}
function setHTML(el, html) { el.innerHTML = html; hydrateIcons(el); hydrateImages(el); applyContent(el); }
const imgUrl = im => /^https?:/i.test(im.src) ? im.src : `assets/images/${im.folder}/${im.file}`;
const extFor = mime => ({ 'image/svg+xml': '.svg', 'image/png': '.png', 'image/jpeg': '.jpg', 'image/webp': '.webp', 'image/gif': '.gif' }[mime] || '.img');
function uniqueFile(file, folder, ignoreId) {
  const taken = new Set(IMGS.filter(i => i.folder === folder && i.id !== ignoreId).map(i => i.file));
  if (!taken.has(file)) return file;
  const dot = file.lastIndexOf('.'), base = file.slice(0, dot), ext = file.slice(dot); let n = 2;
  while (taken.has(`${base}-${n}${ext}`)) n++;
  return `${base}-${n}${ext}`;
}
function dataUriBytes(uri) {
  const i = uri.indexOf(','), meta = uri.slice(5, i), data = uri.slice(i + 1);
  if (/;base64/i.test(meta)) { const bin = atob(data), u = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) u[k] = bin.charCodeAt(k); return u; }
  return new TextEncoder().encode(decodeURIComponent(data));
}
async function imageBytes(im) {
  if (im.src.startsWith('data:')) return dataUriBytes(im.src);
  const r = await fetch(im.src, { mode: 'cors' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return new Uint8Array(await r.arrayBuffer());
}
function toPngBlob(im) {
  return new Promise((resolve, reject) => {
    const img = new Image(); if (!im.src.startsWith('data:')) img.crossOrigin = 'anonymous';
    img.onload = () => {
      const k = im.mime === 'image/svg+xml' ? 2 : 1, c = document.createElement('canvas');
      c.width = (img.naturalWidth || im.w || 800) * k; c.height = (img.naturalHeight || im.h || 520) * k;
      try { c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); c.toBlob(b => b ? resolve(b) : reject(new Error('Could not encode PNG')), 'image/png'); }
      catch (e) { reject(e); }
    };
    img.onerror = () => reject(new Error('Image failed to load'));
    img.src = im.src;
  });
}
async function copyImage(id) {
  const im = getImg(id); if (!im) return toast('Image not found.', 'bad');
  try {
    if (!(navigator.clipboard && window.ClipboardItem && window.isSecureContext)) throw new Error('Clipboard image copy is not supported in this browser or context.');
    const blob = await toPngBlob(im);
    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
    toast('Image copied to the clipboard.', 'ok');
  } catch (e) {
    await copyText(imgUrl(im));
    toast('This browser cannot copy the image itself, so its URL was copied instead.', 'warn');
  }
}
async function copyImageUrl(id) {
  const im = getImg(id); if (!im) return;
  await copyText(imgUrl(im)); toast('Image URL copied: ' + imgUrl(im), 'ok');
}
async function downloadImage(id) {
  const im = getImg(id); if (!im) return;
  try { const bytes = await imageBytes(im); saveBlob(new Blob([bytes], { type: im.mime }), im.file); toast('Downloaded ' + im.file, 'ok'); }
  catch (e) { window.open(im.src, '_blank', 'noopener'); toast('This host blocks direct downloads. The image was opened in a new tab instead.', 'warn'); }
}
function viewImage(id) {
  const im = getImg(id); if (!im) return;
  $('#lbImg').src = im.src; $('#lbImg').alt = imgAlt(im); $('#lbCap').textContent = im.name + ' · ' + im.w + '×' + im.h;
  $('#lightbox').hidden = false; document.body.style.overflow = 'hidden'; $('#lightbox .modal-x').focus();
}
function closeLightbox() { $('#lightbox').hidden = true; if ($('#modal').hidden) document.body.style.overflow = ''; }

/* ---- ZIP writer (no compression, "store" method). Works for any file type. ---- */
const CRC_T = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u) { let c = ~0; for (let i = 0; i < u.length; i++) c = CRC_T[(c ^ u[i]) & 255] ^ (c >>> 8); return (~c) >>> 0; }
function makeZip(files) {
  const enc = new TextEncoder(), parts = [], central = []; let offset = 0;
  const d = new Date(), dosTime = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dosDate = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
  for (const f of files) {
    const nm = enc.encode(f.name), crc = crc32(f.data), sz = f.data.length;
    const lh = new DataView(new ArrayBuffer(30));
    lh.setUint32(0, 0x04034b50, true); lh.setUint16(4, 20, true); lh.setUint16(6, 0x0800, true); lh.setUint16(8, 0, true); lh.setUint16(10, dosTime, true); lh.setUint16(12, dosDate, true);
    lh.setUint32(14, crc, true); lh.setUint32(18, sz, true); lh.setUint32(22, sz, true); lh.setUint16(26, nm.length, true); lh.setUint16(28, 0, true);
    parts.push(lh.buffer, nm, f.data);
    const ch = new DataView(new ArrayBuffer(46));
    ch.setUint32(0, 0x02014b50, true); ch.setUint16(4, 20, true); ch.setUint16(6, 20, true); ch.setUint16(8, 0x0800, true); ch.setUint16(10, 0, true); ch.setUint16(12, dosTime, true); ch.setUint16(14, dosDate, true);
    ch.setUint32(16, crc, true); ch.setUint32(20, sz, true); ch.setUint32(24, sz, true); ch.setUint16(28, nm.length, true); ch.setUint32(42, offset, true);
    central.push(ch.buffer, nm);
    offset += 30 + nm.length + sz;
  }
  const cdSize = central.reduce((s, b) => s + b.byteLength, 0);
  const end = new DataView(new ArrayBuffer(22));
  end.setUint32(0, 0x06054b50, true); end.setUint16(8, files.length, true); end.setUint16(10, files.length, true); end.setUint32(12, cdSize, true); end.setUint32(16, offset, true);
  return new Blob([...parts, ...central, end.buffer], { type: 'application/zip' });
}
function setProgress(pct, text) {
  const box = $('#zipProgress'); if (!box) return;
  box.hidden = pct == null; if (pct == null) return;
  $('div', box).style.width = pct + '%'; $('span', box).textContent = text || '';
}
let zipBusy = false;
async function zipImages(list, zipName) {
  if (zipBusy) return toast('A ZIP is already being prepared.', 'warn');
  if (!list.length) return toast('No images to download.', 'warn');
  zipBusy = true; const files = [], skipped = [], root = 'strivers-academy-images/';
  const used = new Set();
  try {
    for (let i = 0; i < list.length; i++) {
      const im = list[i]; setProgress(Math.round(i / list.length * 100), `Collecting ${i + 1} of ${list.length}: ${im.file}`);
      try {
        const data = await imageBytes(im);
        let path = `${root}assets/images/${im.folder}/${im.file}`, n = 2;
        while (used.has(path)) path = `${root}assets/images/${im.folder}/${n++}-${im.file}`;
        used.add(path); files.push({ name: path, data });
      } catch (e) { skipped.push(`${im.name} (${imgUrl(im)}): ${e.message || 'not accessible'}`); }
      if (i % 8 === 7) await new Promise(r => setTimeout(r, 0));
    }
    const manifest = ['path,name,category,folder,width,height,bytes,description'].concat(files.map(f => {
      const im = list.find(x => f.name.endsWith(`/${x.folder}/${x.file}`) || f.name.endsWith(`-${x.file}`)) || {};
      return [f.name.replace(root, ''), im.name, im.cat, im.folder, im.w, im.h, f.data.length, (im.desc || '').replace(/[",\n]/g, ' ')].map(v => `"${v ?? ''}"`).join(',');
    })).join('\n');
    const readme = `STRIVERS ACADEMY IMAGE & MEDIA LIBRARY EXPORT\nCreated: ${new Date().toISOString()}\nImages included: ${files.length}\nImages skipped: ${skipped.length}\n\nFolder layout: assets/images/<folder>/<file>\nCopy the "assets" folder next to your index.html to use these paths.\n` + (skipped.length ? '\nSKIPPED (not accessible or not authorised for download):\n' + skipped.map(s => ' - ' + s).join('\n') + '\n' : '');
    const enc = new TextEncoder();
    files.push({ name: root + 'README.txt', data: enc.encode(readme) }, { name: root + 'manifest.csv', data: enc.encode(manifest) });
    setProgress(100, 'Building ZIP…'); await new Promise(r => setTimeout(r, 30));
    const blob = makeZip(files);
    saveBlob(blob, zipName); setProgress(100, `Done: ${files.length - 2} images, ${fmtBytes(blob.size)}`);
    toast(`ZIP ready: ${files.length - 2} images${skipped.length ? `, ${skipped.length} skipped (see README.txt)` : ''}.`, skipped.length ? 'warn' : 'ok');
    setTimeout(() => setProgress(null), 5000);
    return { blob, count: files.length - 2, skipped };
  } catch (e) { toast('ZIP failed: ' + e.message, 'bad'); setProgress(null); }
  finally { zipBusy = false; }
}

/* ---- Minimal PDF writer, used for placeholder downloads (ASCII text only) ---- */
function makePdf(title, lines) {
  const clean = s => String(s).replace(/[^\x20-\x7E]/g, '?').replace(/[()\\]/g, '\\$&');
  let y = 790, content = `BT /F2 20 Tf 50 ${y} Td (${clean(title).slice(0, 70)}) Tj ET\n`; y -= 36;
  const wrap = [];
  lines.forEach(l => { String(l).split('\n').forEach(p => { while (p.length > 92) { let k = p.lastIndexOf(' ', 92); if (k < 20) k = 92; wrap.push(p.slice(0, k)); p = p.slice(k).trim(); } wrap.push(p); }); });
  for (const l of wrap) { if (y < 60) break; content += `BT /F1 11 Tf 50 ${y} Td (${clean(l)}) Tj ET\n`; y -= 16; }
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R /F2 6 0 R >> >> >>',
    `<< /Length ${content.length} >>\nstream\n${content}endstream`, '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>', '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'];
  let out = '%PDF-1.4\n'; const offs = [];
  objs.forEach((o, i) => { offs.push(out.length); out += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = out.length;
  out += `xref\n0 ${objs.length + 1}\n0000000000 65535 f \n` + offs.map(o => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size ${objs.length + 1} /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  return new Blob([out], { type: 'application/pdf' });
}
function downloadPdf(title, lines, file) { saveBlob(makePdf(title, lines), file || slug(title) + '.pdf'); toast('Downloaded ' + (file || slug(title) + '.pdf'), 'ok'); }

/* ---------------------------------------------------------------------
   04  DEMO DATABASE
   Each collection is an array saved in localStorage under sa_<name>.
   Production: replace Store/DB with API calls to a real database.
   --------------------------------------------------------------------- */
const DB = {};
function dbLoad(key, seed) { let v = Store.get(key, null); if (v == null) { v = seed(); Store.set(key, v); } DB[key] = v; }
function dbSave(key) { return Store.set(key, DB[key]); }
const byId = (arr, id) => (arr || []).find(x => x.id === id);

const NEWS_TYPES = ['School News', 'Academic Announcements', 'Examination Announcements', 'Events', 'Competition Updates', 'Student Achievements', 'Important Notices', 'New Products', 'New Courses'];
const PROJECT_CATS = ['Website Development', 'Programming', 'Graphic Design', 'Digital Illustration', 'Creative Photography', 'Educational Resources', 'Technology Experiments', 'Presentations', 'Research Projects'];
const LIB_CATS = ['Textbooks', 'Student Notes', 'Teacher Resources', 'Educational PDFs', 'Research Documents', 'Past Examination Papers', 'Practice Questions', 'Educational Videos', 'Reference Materials', 'Digital Study Guides'];
const COURSE_CATS = ['Technology', 'Mathematics', 'Science', 'Languages', 'Creative', 'Business'];
const PRODUCT_CATS = ['Educational Materials', 'Digital Products', 'E-books', 'Books', 'School Supplies', 'Study Guides', 'Research Documents', 'Graphic Designs', 'Digital Artwork', 'Technology Products', 'Software Resources', 'Creative Projects', 'Other Useful Products'];
const ROLES = ['student', 'teacher', 'director', 'admin'];
const ORDER_STATUS = ['Awaiting payment', 'Payment verified', 'Processing', 'Delivered', 'Cancelled'];

function seedData() {
  const TEACHERS = [
    ['t1', 'Hana Bekele', 'Mathematics', 'hana@demo.local', 'tea-1'], ['t2', 'Dawit Alemu', 'Computer Science', 'dawit@demo.local', 'tea-2'],
    ['t3', 'Selam Girma', 'General Science', 'selam@demo.local', 'tea-3'], ['t4', 'Yonas Kebede', 'English', 'yonas@demo.local', 'tea-1'],
    ['t5', 'Meron Haile', 'Art and Design', 'meron@demo.local', 'tea-2'], ['t6', 'Samuel Tesfaye', 'Business and ICT', 'samuel@demo.local', 'tea-3']
  ].map(([id, name, subject, email, img]) => ({ id, name, subject, email, img, bio: 'Sample profile. Replace with the teacher\'s real biography.' }));
  const SN = ['Demo Student', 'Liya Mesfin', 'Naol Desta', 'Betty Wolde', 'Kaleb Assefa', 'Ruth Mulugeta', 'Biruk Hailu', 'Tsion Abera', 'Eyob Negash', 'Mahlet Zewdu', 'Henok Tadesse', 'Selamawit Fikre'];
  const STUDENTS = SN.map((name, i) => ({ id: 's' + (i + 1), name, grade: String(9 + (i % 4)), section: i % 2 ? 'B' : 'A', email: i === 0 ? 'student@demo.local' : slug(name) + '@demo.local', img: ['stu-1', 'stu-2', 'stu-3'][i % 3] }));
  const les = (titles) => titles.map((title, i) => ({ id: 'l' + (i + 1), title, type: ['video', 'pdf', 'reading', 'video', 'pdf'][i % 5], min: 12 + i * 4, text: `Overview of "${title}". Sample lesson text: replace it with your own teaching content, video link or PDF.` }));
  const COURSES = [
    ['c1', 'Web Programming Essentials', 'Technology', 't2', 'Beginner', 'Build real web pages with HTML, CSS and JavaScript.', 'crs-programming', ['HTML structure and tags', 'CSS selectors and layout', 'JavaScript variables and functions', 'DOM events and forms', 'Publishing a website']],
    ['c2', 'Mathematics: Grade 9', 'Mathematics', 't1', 'Grade 9', 'Algebra, geometry and problem solving with practice sets.', 'crs-math', ['Number systems', 'Algebraic expressions', 'Linear equations', 'Triangles and Pythagoras', 'Statistics basics']],
    ['c3', 'General Science', 'Science', 't3', 'Grades 9-10', 'Matter, energy, forces and living things with simple experiments.', 'crs-science', ['States of matter', 'Atoms and elements', 'Forces and motion', 'Energy transfer', 'Cells and photosynthesis']],
    ['c4', 'English Communication', 'Languages', 't4', 'All levels', 'Grammar, writing and speaking skills for school and work.', 'crs-english', ['Parts of speech', 'Tenses', 'Paragraph writing', 'Reading comprehension', 'Presentations and speaking']],
    ['c5', 'Graphic Design Basics', 'Creative', 't5', 'Beginner', 'Colour, layout and typography for posters and social media.', 'crs-design', ['Design principles', 'Colour theory', 'Typography', 'Layout and grids', 'Exporting your work']],
    ['c6', 'ICT and Electronics', 'Technology', 't6', 'Grades 10-12', 'Computers, networks and simple circuits.', 'crs-ict', ['Computer hardware', 'Operating systems', 'Networks and internet', 'Basic circuits', 'Safety and ethics']],
    ['c7', 'Entrepreneurship', 'Business', 't6', 'Grades 11-12', 'From idea to small business: planning, pricing and selling.', 'crs-business', ['Finding an idea', 'Customers and markets', 'Pricing and costs', 'Marketing online', 'Business plan']],
    ['c8', 'Photography', 'Creative', 't5', 'Beginner', 'Composition, light and editing with any camera or phone.', 'crs-photo', ['Seeing light', 'Composition rules', 'Portraits', 'Editing basics', 'Building a portfolio']]
  ].map(([id, title, cat, teacher, level, desc, img, lessons]) => ({ id, title, cat, teacher, level, desc, img, lessons: les(lessons) }));

  const mc = (q, opts, a) => ({ id: uid('q'), type: 'mcq', q, opts, ans: a }), tf = (q, a) => ({ id: uid('q'), type: 'tf', q, ans: a }), sh = (q, kw) => ({ id: uid('q'), type: 'short', q, ans: kw });
  const EXAMS = [
    { id: 'e1', courseId: 'c2', title: 'Mathematics Grade 9: Unit Test', minutes: 6, questions: [mc('What is the value of 3² + 4²?', ['7', '25', '49', '12'], 1), tf('The angles of a triangle add up to 180°.', true), mc('Solve: 2x + 6 = 14. What is x?', ['3', '4', '5', '8'], 1), sh('What is the longest side of a right-angled triangle called?', ['hypotenuse']), tf('Zero is a positive number.', false)] },
    { id: 'e2', courseId: 'c1', title: 'Web Programming: Quiz 1', minutes: 6, questions: [mc('Which tag creates a hyperlink in HTML?', ['<link>', '<a>', '<href>', '<p>'], 1), mc('Which language is used to style web pages?', ['HTML', 'CSS', 'SQL', 'Python'], 1), tf('JavaScript can change page content after the page has loaded.', true), sh('Which HTML tag creates the largest heading?', ['h1']), mc('Which CSS property changes text colour?', ['font-style', 'color', 'text-size', 'margin'], 1)] },
    { id: 'e3', courseId: 'c3', title: 'General Science: Quiz 1', minutes: 6, questions: [mc('Which gas do plants absorb for photosynthesis?', ['Oxygen', 'Nitrogen', 'Carbon dioxide', 'Hydrogen'], 2), tf('Water boils at 100°C at sea level.', true), mc('The centre of an atom is called the…', ['Electron', 'Nucleus', 'Shell', 'Ion'], 1), sh('What force pulls objects towards the Earth?', ['gravity']), tf('Sound travels faster than light.', false)] },
    { id: 'e4', courseId: 'c4', title: 'English Communication: Quiz 1', minutes: 6, questions: [mc('Choose the correct sentence.', ['She go to school.', 'She goes to school.', 'She going to school.', 'She gone to school.'], 1), tf('A noun names a person, place or thing.', true), mc('What is the past tense of "write"?', ['writed', 'wrote', 'written', 'writing'], 1), sh('What do we call a word with the opposite meaning of another word?', ['antonym']), mc('Which of these is a conjunction?', ['quickly', 'because', 'table', 'blue'], 1)] }
  ];
  const ASSIGN = [['a1', 'c2', 'Algebra worksheet 1', 5, 20], ['a2', 'c1', 'Build a personal profile page', 7, 50], ['a3', 'c3', 'Lab report: states of matter', 9, 30], ['a4', 'c4', 'Write a 150-word paragraph', -2, 10], ['a5', 'c5', 'Poster design draft', 12, 25], ['a6', 'c7', 'Business idea one-pager', 10, 20]]
    .map(([id, courseId, title, d, points]) => ({ id, courseId, title, due: daysFromNow(d), points, desc: 'Sample assignment. Edit the instructions in Admin → Assignments.' }));
  const enroll = {}, progress = {}, results = [], subs = [];
  STUDENTS.forEach((s, i) => {
    enroll[s.email] = i === 0 ? ['c1', 'c2', 'c4'] : [['c1', 'c2'], ['c2', 'c3'], ['c3', 'c4'], ['c1', 'c4']][i % 4];
    EXAMS.forEach((e, j) => {
      if (!enroll[s.email].includes(e.courseId)) return;
      const total = 5, score = i === 0 ? [4, 3, 0, 5][j] : ((i * 3 + j * 2) % 4) + 2;
      results.push({ id: uid('r'), email: s.email, examId: e.id, score, total, pct: Math.round(score / total * 100), date: daysFromNow(-(10 + i + j * 3)), breakdown: { mcq: [Math.min(score, 3), 3], tf: [Math.min(Math.max(score - 3, 0), 1), 1], short: [Math.min(Math.max(score - 4, 0), 1), 1] }, demo: true });
    });
  });
  progress[STUDENTS[0].email] = { c1: ['l1', 'l2', 'l3'], c2: ['l1', 'l2', 'l3', 'l4', 'l5'], c4: ['l1'] };
  subs.push({ id: 'sub1', assignId: 'a4', email: STUDENTS[0].email, text: 'My paragraph about my school library.', file: '', date: daysFromNow(-4), grade: 8, feedback: 'Good ideas. Check your spelling.' });
  subs.push({ id: 'sub2', assignId: 'a1', email: STUDENTS[1].email, text: 'Worksheet answers attached.', file: 'worksheet1.pdf', date: daysFromNow(-1), grade: null, feedback: '' });
  subs.push({ id: 'sub3', assignId: 'a2', email: STUDENTS[2].email, text: 'Link to my profile page.', file: 'profile.zip', date: daysFromNow(-1), grade: null, feedback: '' });
  const att = {}; let d = 0, made = 0;
  while (made < 10) { d--; const dt = new Date(Date.now() + d * 864e5); if ([0, 6].includes(dt.getDay())) continue; const key = dt.toISOString().slice(0, 10); att[key] = {}; STUDENTS.forEach((s, i) => { att[key][s.id] = (i + made) % 9 === 0 ? 'A' : ((i * (made + 1)) % 11 === 0 ? 'L' : 'P'); }); made++; }
  const P = (id, name, cat, price, disc, stock, img, digital, desc, specs) => ({ id, name, cat, price, disc, stock, img, digital, desc, specs });
  const PRODUCTS = [
    P('p1', 'Grade-Wise Study Guide Bundle', 'Study Guides', 450, 380, null, 'prod-study-guides', true, 'Sample product. Clear summaries, key terms and practice questions for each grade. Edit this text in Admin → Products.', ['Format: PDF download', 'Language: English', 'Delivery: instant after verified payment']),
    P('p2', 'Mathematics Practice E-book', 'E-books', 220, 0, null, 'prod-ebook-math', true, 'Sample product. Worked examples and exercises from basic algebra to geometry.', ['Format: PDF / e-book', 'Includes: answer key']),
    P('p3', 'Exam Preparation Notes Pack', 'Educational Materials', 300, 250, null, 'prod-notes', true, 'Sample product. Condensed notes and revision checklists for exam week.', ['Format: PDF', 'Subjects: edit in Admin']),
    P('p4', 'School Supplies Starter Kit', 'School Supplies', 350, 0, 40, 'prod-supplies', false, 'Sample product. Pencils, pens, ruler and notebook in one kit.', ['Type: physical item', 'Delivery: arranged after order']),
    P('p5', 'Social Media Design Templates', 'Graphic Designs', 600, 480, null, 'prod-templates', true, 'Sample product. Editable poster and social post templates.', ['Format: editable files', 'Licence: personal and school use']),
    P('p6', 'Digital Artwork Collection', 'Digital Artwork', 400, 0, null, 'prod-artwork', true, 'Sample product. Original digital illustrations for download.', ['Format: PNG / SVG', 'Resolution: high']),
    P('p7', 'Website Starter Template', 'Software Resources', 750, 650, null, 'prod-website', true, 'Sample product. A clean HTML, CSS and JavaScript starter site for school clubs.', ['Format: ZIP', 'Stack: HTML, CSS, JavaScript']),
    P('p8', 'Research Writing Guide', 'Research Documents', 280, 0, null, 'prod-research', true, 'Sample product. How to plan, write and reference a school research paper.', ['Format: PDF', 'Pages: edit in Admin']),
    P('p9', 'Beginner Electronics Kit', 'Technology Products', 1200, 1050, 12, 'prod-electronics', false, 'Sample product. Components and guide for first circuits.', ['Type: physical item', 'Age: 12+']),
    P('p10', 'Programming Basics Book', 'Books', 520, 0, 25, 'prod-programming-book', false, 'Sample product. Printed beginner book for learning to code.', ['Type: printed book', 'Language: English']),
    P('p11', 'Creative Project Workbook', 'Creative Projects', 330, 290, 0, 'prod-workbook', false, 'Sample product. Guided projects for design, writing and building.', ['Type: printed workbook', 'Status: restocking']),
    P('p12', 'Custom Poster Design Service', 'Other Useful Products', 500, 0, null, 'prod-poster', true, 'Sample service. A poster designed for your event or club. Delivered as a digital file.', ['Format: PNG and PDF', 'Turnaround: agree after order'])
  ];
  const PROJECTS = [
    ['pr1', 'Strivers Learning Management System', 'Website Development', 'proj-lms', ['HTML', 'CSS', 'JavaScript', 'localStorage'], 'This platform: school site, LMS, store, library and image library in one.', 'Built with vanilla web technologies and prepared for a real backend. Sample portfolio entry: edit it in Admin → Projects.'],
    ['pr2', 'Online Quiz Engine', 'Programming', 'proj-quiz', ['JavaScript'], 'A timed quiz engine with automatic marking.', 'Supports multiple-choice, true/false and short-answer questions with instant results.'],
    ['pr3', 'School Brand Identity', 'Graphic Design', 'proj-brand', ['Illustrator', 'Figma'], 'Logo, colour palette and typography for the school.', 'Sample entry. Describe your design process, drafts and final delivery.'],
    ['pr4', 'Digital Illustration Series', 'Digital Illustration', 'proj-illustration', ['Procreate', 'Krita'], 'A set of original digital illustrations.', 'Sample entry. Add your own artwork in the Image Library.'],
    ['pr5', 'Campus Photography', 'Creative Photography', 'proj-photo', ['Camera', 'Lightroom'], 'Photographs of school life and events.', 'Sample entry. Upload real photographs and link them here.'],
    ['pr6', 'Educational Resource Pack', 'Educational Resources', 'proj-edu', ['Word', 'PDF'], 'Study guides and worksheets for several grades.', 'Sample entry. These resources can also be sold in the store.'],
    ['pr7', 'Electronics Experiment', 'Technology Experiments', 'proj-iot', ['Arduino', 'Sensors'], 'A small sensor project built from a starter kit.', 'Sample entry. Describe the circuit, code and results.'],
    ['pr8', 'Science Fair Presentation', 'Presentations', 'art-poster', ['PowerPoint'], 'A presentation for the school science fair.', 'Sample entry. Attach your slides and speaker notes.'],
    ['pr9', 'Student Reading Habits Study', 'Research Projects', 'proj-research', ['Survey', 'Charts'], 'A small research study with survey and analysis.', 'Sample entry. Add your method, findings and conclusion.']
  ].map(([id, title, cat, img, tech, desc, details]) => ({ id, title, cat, img, tech, desc, details, link: '' }));
  const LC = { 'Textbooks': 'lib-textbook', 'Student Notes': 'lib-notes', 'Teacher Resources': 'lib-guide', 'Educational PDFs': 'lib-textbook', 'Research Documents': 'lib-research', 'Past Examination Papers': 'lib-exam', 'Practice Questions': 'lib-exam', 'Educational Videos': 'lib-video', 'Reference Materials': 'lib-textbook', 'Digital Study Guides': 'lib-guide' };
  const libTitles = { 'Textbooks': ['Mathematics Textbook, Grade 9', 'Science Textbook, Grade 9'], 'Student Notes': ['Biology Revision Notes', 'English Grammar Notes'], 'Teacher Resources': ['Lesson Planning Template', 'Classroom Assessment Rubric'], 'Educational PDFs': ['Study Skills Handbook', 'Geography Atlas Pages'], 'Research Documents': ['How to Write a Science Report', 'Local Water Quality Study'], 'Past Examination Papers': ['Mathematics Past Paper Set', 'English Past Paper Set'], 'Practice Questions': ['Algebra Practice Questions', 'Physics Practice Questions'], 'Educational Videos': ['Photosynthesis in 10 Minutes', 'Intro to HTML: Video Lesson'], 'Reference Materials': ['Periodic Table Reference', 'Formula Sheet'], 'Digital Study Guides': ['Exam Week Study Guide', 'Revision Planner'] };
  const LIB = []; LIB_CATS.forEach(c => libTitles[c].forEach((t, i) => LIB.push({ id: 'lb' + (LIB.length + 1), title: t + ' (sample)', cat: c, type: c === 'Educational Videos' ? 'video' : 'pdf', pages: 12 + LIB.length * 3, desc: 'Sample library entry. Replace it with a real file from Admin → Learning materials.', img: LC[c], videoUrl: '' })));
  const NEWS = [['n1', 'Registration for the new term opens', 'Academic Announcements', -2], ['n2', 'Mid-term examination timetable published', 'Examination Announcements', 10], ['n3', 'Science and technology exhibition', 'Events', 20], ['n4', 'Inter-school quiz competition update', 'Competition Updates', -5], ['n5', 'Student wins a design contest', 'Student Achievements', -9], ['n6', 'New products added to the online store', 'New Products', -1], ['n7', 'New course: Photography', 'New Courses', -3], ['n8', 'Please update your contact details', 'Important Notices', -6], ['n9', 'Learning platform demo launched', 'School News', 0]]
    .map(([id, title, type, d]) => ({ id, title, type, date: daysFromNow(d), body: 'Sample announcement. Edit or replace this notice in Admin → Announcements.' }));
  const orders = [], pn = PRODUCTS.filter(p => p.stock !== 0);
  [[-120, 0, 2], [-96, 3, 1], [-75, 5, 3], [-52, 1, 2], [-30, 7, 1], [-14, 2, 2], [-6, 8, 1], [-2, 4, 1]].forEach(([d, pi, q], i) => {
    const p = pn[pi % pn.length], price = p.disc || p.price;
    orders.push({ id: 'SA-' + (1001 + i), date: daysFromNow(d), name: SN[(i + 1) % SN.length], email: STUDENTS[(i + 1) % STUDENTS.length].email, phone: '0911000000', address: 'Demo address', items: [{ pid: p.id, name: p.name, qty: q, price, digital: p.digital }], subtotal: price * q, delivery: 0, total: price * q, method: ['Telebirr', 'CBE Birr', 'Bank transfer'][i % 3], status: ['Delivered', 'Delivered', 'Delivered', 'Delivered', 'Processing', 'Payment verified', 'Awaiting payment', 'Awaiting payment'][i], verified: i < 6, demo: true });
  });
  const GRADES = [['s1', 'Mathematics', 82], ['s1', 'English', 78], ['s1', 'ICT', 91], ['s1', 'Science', 74], ['s2', 'Mathematics', 67], ['s2', 'English', 88]].map(([studentId, subject, score]) => ({ id: uid('g'), studentId, subject, term: 'Term 1', score }));
  return {
    teachers: TEACHERS, students: STUDENTS, courses: COURSES, exams: EXAMS, assignments: ASSIGN, enroll, progress, results, submissions: subs, attendance: att, products: PRODUCTS, projects: PROJECTS, library: LIB, news: NEWS, orders, grades: GRADES,
    categories: PRODUCT_CATS.map((name, i) => ({ id: 'pc' + i, name })),
    subjects: ['Mathematics', 'English', 'Physics', 'Chemistry', 'Biology', 'ICT', 'Amharic', 'Civics', 'Art', 'Business'].map((name, i) => ({ id: 'sj' + i, name, code: name.slice(0, 3).toUpperCase(), grade: 'All' })),
    classes: [['cl1', 'Grade 9-A', '9', 'A', 't1', 'Room 1'], ['cl2', 'Grade 10-A', '10', 'A', 't3', 'Room 2'], ['cl3', 'Grade 11-B', '11', 'B', 't2', 'Room 3'], ['cl4', 'Grade 12-A', '12', 'A', 't6', 'Room 4']].map(([id, name, grade, section, teacher, room]) => ({ id, name, grade, section, teacher, room })),
    materials: [['m1', 'Algebra formula sheet', 'c2', 'PDF', 't1'], ['m2', 'HTML cheat sheet', 'c1', 'PDF', 't2'], ['m3', 'States of matter slides', 'c3', 'Slides', 't3'], ['m4', 'Grammar tenses chart', 'c4', 'PDF', 't4'], ['m5', 'Colour wheel guide', 'c5', 'PDF', 't5']].map(([id, title, courseId, type, by]) => ({ id, title, courseId, type, by, fileName: slug(title) + '.pdf', date: daysFromNow(-8) })),
    users: [['student@demo.local', 'Demo Student', 'student', 's1'], ['teacher@demo.local', 'Hana Bekele', 'teacher', 't1'], ['director@demo.local', 'School Director', 'director', ''], ['admin@demo.local', 'Site Administrator', 'admin', '']].map(([email, name, role, ref]) => ({ email, name, role, ref, phone: '', address: '', created: daysFromNow(-60), demo: true }))
  };
}
function loadAll() {
  const seed = seedData(); let cached = null;
  const get = k => { if (!cached) cached = seed; return cached[k]; };
  ['teachers', 'students', 'courses', 'exams', 'assignments', 'products', 'projects', 'library', 'news', 'orders', 'grades', 'categories', 'subjects', 'classes', 'materials', 'users', 'results', 'submissions'].forEach(k => dbLoad(k, () => get(k)));
  ['enroll', 'progress', 'attendance'].forEach(k => dbLoad(k, () => get(k)));
  dbLoad('reviews', () => []); dbLoad('messages', () => []); dbLoad('subscribers', () => []); dbLoad('feedback', () => []);
  dbLoad('notifs', () => [{ id: uid('n'), to: 'all', text: 'Welcome to Strivers Academy. This is a demo build.', date: new Date().toISOString(), read: false }]);
  dbLoad('activity', () => [{ id: uid('a'), text: 'Platform demo data created', who: 'system', date: new Date().toISOString() }]);
  dbLoad('cart', () => []);
  dbLoad('settings', () => ({ social: { facebook: '', telegram: '', youtube: '', instagram: '' }, delivery: 0, paymentNote: '' }));
  dbLoad('perms', () => ({
    student: { 'portal.student': true }, teacher: { 'portal.student': true, 'portal.teacher': true, 'news.publish': true },
    director: { 'portal.student': true, 'portal.teacher': true, 'director.view': true, 'news.publish': true }, admin: {}
  }));
  dbLoad('content', () => ({}));
}
const FEATURES = [['portal.student', 'Student portal'], ['portal.teacher', 'Teacher tools'], ['director.view', 'Director dashboard'], ['admin.access', 'Administration dashboard'], ['store.manage', 'Manage store'], ['gallery.manage', 'Manage image library'], ['content.edit', 'Edit website content'], ['news.publish', 'Publish announcements']];

/* editable website text */
const CONTENT_DEF = {};
function captureContentDefaults() { $$('[data-content]').forEach(el => { if (!(el.dataset.content in CONTENT_DEF)) CONTENT_DEF[el.dataset.content] = el.textContent.trim(); }); }
function applyContent(root = document) {
  $$('[data-content]', root).forEach(el => { const k = el.dataset.content; const v = DB.content && DB.content[k]; if (v != null && v !== '') el.textContent = v; else if (k in CONTENT_DEF) el.textContent = CONTENT_DEF[k]; });
}

/* activity log + notifications */
function logActivity(text, who) { DB.activity.unshift({ id: uid('a'), text, who: who || (ME ? ME.email : 'guest'), date: new Date().toISOString() }); DB.activity = DB.activity.slice(0, 80); dbSave('activity'); }
function notify(text, to = 'all') { DB.notifs.unshift({ id: uid('n'), to, text, date: new Date().toISOString(), read: false }); DB.notifs = DB.notifs.slice(0, 60); dbSave('notifs'); renderNotifBadge(); }
const myNotifs = () => DB.notifs.filter(n => n.to === 'all' || (ME && (n.to === ME.email || n.to === 'role:' + ME.role)));

/* ---------------------------------------------------------------------
   05  AUTHENTICATION  (DEMO ONLY: no passwords are stored, any password is accepted)
   Production: server-side sessions or JWT, bcrypt/argon2 hashing, rate limiting,
   email verification, and role checks on every API request.
   --------------------------------------------------------------------- */
let ME = null;
const can = f => !!ME && (ME.role === 'admin' || !!(DB.perms[ME.role] && DB.perms[ME.role][f]));
function loadMe() { const u = Store.get('user', null); ME = u && DB.users.find(x => x.email === u.email) ? DB.users.find(x => x.email === u.email) : null; }
function setMe(u) { ME = u; Store.set('user', u ? { email: u.email } : null); renderUserArea(); renderNotifBadge(); applyRoleUI(); }
function meStudent() { return ME ? (byId(DB.students, ME.ref) || DB.students.find(s => s.email === ME.email)) : null; }
function meTeacher() { return ME ? (byId(DB.teachers, ME.ref) || DB.teachers.find(t => t.email === ME.email)) : null; }
function avatarOf(u) { const s = u && (byId(DB.students, u.ref) || byId(DB.teachers, u.ref)); return s ? s.img : null; }
function renderUserArea() {
  const box = $('#userArea');
  if (!ME) {
    box.innerHTML = `<button class="btn btn-gold btn-sm" data-act="openLogin">${esc(t('ui.login', 'Login'))}</button> <button class="btn btn-outline-light btn-sm" data-act="openRegister">${esc(t('ui.register', 'Register'))}</button>`;
    return;
  }
  const av = avatarOf(ME);
  box.innerHTML = `<button class="avatar-btn" data-act="toggleUserMenu" aria-haspopup="true" aria-label="Account menu">${av ? `<img data-img="${av}" alt="">` : `<span class="initial">${esc(ME.name[0] || '?')}</span>`}<span class="nm">${esc(ME.name.split(' ')[0])}</span></button>
  <div class="popover" id="userMenu" hidden>
    <h4>${esc(ME.name)} <span class="badge">${esc(ME.role)}</span></h4>
    <button class="pop-item" data-act="goto" data-to="account">${ico('user')} ${esc(t('ui.account', 'My account'))}</button>
    <button class="pop-item" data-act="goto" data-to="portal">${ico('cap')} ${ME.role === 'teacher' ? 'Teacher portal' : 'Student portal'}</button>
    ${can('director.view') ? `<button class="pop-item" data-act="goto" data-to="director">${ico('chart')} Director's dashboard</button>` : ''}
    ${ME.role === 'admin' ? `<button class="pop-item" data-act="goto" data-to="admin">${ico('settings')} Administration</button>` : ''}
    <div class="pop-sep"></div><button class="pop-item" data-act="logout">${ico('logout')} ${esc(t('ui.logout', 'Log out'))}</button>
  </div>`;
  hydrateImages(box);
}
function applyRoleUI() {
  $$('.admin-only').forEach(el => { el.hidden = !(el.dataset.ent === 'news' ? can('news.publish') : (ME && ME.role === 'admin')); });
  $$('[data-guard]').forEach(a => { a.hidden = !(a.dataset.guard === 'admin' ? (ME && ME.role === 'admin') : can('director.view')); });
}
function authModal(mode = 'login', note = '') {
  const demo = `<div class="notice" style="margin-top:14px"><b>Demo mode.</b> No password is stored and any password is accepted. Real accounts need a secure backend. Try a demo role:</div>
    <div class="demo-roles"><button class="btn btn-ghost btn-sm" data-act="demoLogin" data-email="student@demo.local">Demo student</button><button class="btn btn-ghost btn-sm" data-act="demoLogin" data-email="teacher@demo.local">Demo teacher</button><button class="btn btn-ghost btn-sm" data-act="demoLogin" data-email="director@demo.local">Demo director</button><button class="btn btn-ghost btn-sm" data-act="demoLogin" data-email="admin@demo.local">Demo administrator</button></div>`;
  const login = `<h2 id="modalTitle">Log in</h2>${note ? `<p class="muted">${esc(note)}</p>` : ''}
    <form class="form" data-form="login" novalidate><label for="lgEmail">Email</label><input id="lgEmail" name="email" type="email" autocomplete="email" required>
    <label for="lgPass">Password</label><input id="lgPass" name="password" type="password" autocomplete="current-password" required>
    <p class="err" role="alert" hidden></p><div class="modal-actions"><button class="btn btn-primary" type="submit">Log in</button><button class="btn btn-ghost" type="button" data-act="forgot">Forgot password?</button><button class="btn btn-ghost" type="button" data-act="openRegister">Create account</button></div></form>${demo}`;
  const reg = `<h2 id="modalTitle">Create your account</h2><p class="muted">New accounts are student accounts. An administrator can change roles.</p>
    <form class="form" data-form="register" novalidate><label for="rgName">Full name</label><input id="rgName" name="name" autocomplete="name" required>
    <label for="rgEmail">Email</label><input id="rgEmail" name="email" type="email" autocomplete="email" required>
    <label for="rgPhone">Phone (optional)</label><input id="rgPhone" name="phone" type="tel" autocomplete="tel" placeholder="09xxxxxxxx">
    <label for="rgPass">Password (8+ characters, with a number)</label><input id="rgPass" name="password" type="password" autocomplete="new-password" required>
    <label for="rgPass2">Confirm password</label><input id="rgPass2" name="password2" type="password" autocomplete="new-password" required>
    <p class="err" role="alert" hidden></p><div class="modal-actions"><button class="btn btn-primary" type="submit">Register</button><button class="btn btn-ghost" type="button" data-act="openLogin">I have an account</button></div></form>`;
  openModal(mode === 'login' ? login : reg, 'narrow');
}
function loginAs(user) {
  setMe(user); closeModal(); logActivity(`${user.name} signed in`, user.email); toast(`Welcome, ${user.name.split(' ')[0]}!`, 'ok');
  if (location.hash === '#portal' || location.hash === '#director' || location.hash === '#admin' || location.hash === '#account') route();
}
function requireLogin(note) { authModal('login', note || 'Please log in to continue.'); }
function gate(featureName, html) {
  return `<div class="card login-gate"><span style="font-size:0">${ico('lock')}</span><h2>${esc(featureName)}</h2><p class="muted">${html}</p><div class="hero-cta" style="justify-content:center"><button class="btn btn-primary" data-act="openLogin">Log in</button><button class="btn btn-ghost" data-act="openRegister">Create account</button></div></div>`;
}

/* ---------------------------------------------------------------------
   06  ONLINE STORE: products, cart, checkout, orders, reviews
   --------------------------------------------------------------------- */
const priceOf = p => (num(p.disc) > 0 && num(p.disc) < num(p.price)) ? num(p.disc) : num(p.price);
const offOf = p => priceOf(p) < num(p.price) ? Math.round((1 - priceOf(p) / num(p.price)) * 100) : 0;
function stockInfo(p) {
  if (p.stock === null || p.stock === undefined || p.stock === '') return { cls: 'in', label: p.digital ? 'Available · digital download' : 'Available', max: 999 };
  const s = num(p.stock);
  return s <= 0 ? { cls: 'out', label: 'Out of stock', max: 0 } : s <= 5 ? { cls: 'low', label: `Only ${s} left`, max: s } : { cls: 'in', label: `In stock (${s})`, max: s };
}
function ratingOf(pid) { const r = DB.reviews.filter(x => x.pid === pid); return { count: r.length, avg: r.length ? r.reduce((s, x) => s + x.rating, 0) / r.length : 0 }; }
const ratingHtml = pid => { const r = ratingOf(pid); return r.count ? `<span class="stars" aria-label="${r.avg.toFixed(1)} out of 5">${stars(r.avg)}</span> <small>${r.avg.toFixed(1)} (${r.count})</small>` : '<small class="muted">No reviews yet</small>'; };
function priceHtml(p) { const o = offOf(p); return `<div class="price"><b>${etb(priceOf(p))}</b>${o ? `<s>${etb(p.price)}</s><span class="off">-${o}%</span>` : ''}</div>`; }

function productCard(p) {
  const st = stockInfo(p), o = offOf(p);
  return `<article class="card prod-card"><div class="media"><img class="card-img" data-img="${esc(p.img)}" alt="${esc(p.name)}" loading="lazy"><span class="tag ${o ? '' : 'dark'}">${o ? '-' + o + '%' : esc(p.cat)}</span></div>
  <div class="card-body"><small class="muted">${esc(p.cat)}${p.digital ? ' · Digital' : ''}</small><h3>${esc(p.name)}</h3><div>${ratingHtml(p.id)}</div>${priceHtml(p)}<span class="stock ${st.cls}">${esc(st.label)}</span></div>
  <div class="card-foot"><button class="btn btn-ghost btn-sm" data-act="productDetail" data-id="${p.id}">${ico('eye')} Details</button>
  <button class="btn btn-primary btn-sm" data-act="addCart" data-id="${p.id}" ${st.max ? '' : 'disabled'}>${ico('cart')} ${esc(t('ui.add', 'Add to Cart'))}</button>
  <button class="btn btn-gold btn-sm" data-act="buyNow" data-id="${p.id}" ${st.max ? '' : 'disabled'}>${esc(t('ui.buy', 'Buy Now'))}</button></div></article>`;
}
const stF = { q: '', cat: 'All', sort: 'featured', stock: false, deals: false };
function renderStore() {
  const chips = ['All'].concat(DB.categories.map(c => c.name));
  const used = {}; DB.products.forEach(p => used[p.cat] = (used[p.cat] || 0) + 1);
  setHTML($('#storeChips'), chips.map(c => `<button class="chip" data-act="storeCat" data-cat="${esc(c)}" aria-pressed="${stF.cat === c}">${esc(c)}<span class="n">${c === 'All' ? DB.products.length : (used[c] || 0)}</span></button>`).join(''));
  let list = DB.products.filter(p => (stF.cat === 'All' || p.cat === stF.cat) && (!stF.stock || stockInfo(p).max > 0) && (!stF.deals || offOf(p) > 0) && (!stF.q || (p.name + ' ' + p.cat + ' ' + p.desc).toLowerCase().includes(stF.q)));
  if (stF.sort === 'low') list.sort((a, b) => priceOf(a) - priceOf(b)); else if (stF.sort === 'high') list.sort((a, b) => priceOf(b) - priceOf(a)); else if (stF.sort === 'name') list.sort((a, b) => a.name.localeCompare(b.name));
  $('#storeCount').textContent = `${list.length} product${list.length === 1 ? '' : 's'}`;
  setHTML($('#productGrid'), list.length ? list.map(productCard).join('') : '<div class="empty" style="grid-column:1/-1">No products match your filters. Try clearing the search or choosing “All”.</div>');
}
function productDetail(id) {
  const p = byId(DB.products, id); if (!p) return;
  const st = stockInfo(p), revs = DB.reviews.filter(r => r.pid === id).sort((a, b) => b.date.localeCompare(a.date));
  openModal(`<div class="pd"><div><img data-img="${esc(p.img)}" alt="${esc(p.name)}"></div><div>
    <p class="eyebrow">${esc(p.cat)}${p.digital ? ' · Digital product' : ''}</p><h2 id="modalTitle">${esc(p.name)}</h2><div>${ratingHtml(id)}</div>${priceHtml(p)}
    <p class="stock ${st.cls}">${esc(st.label)}</p><p>${esc(p.desc)}</p>
    <h4>Specifications</h4><table class="specs">${(p.specs || []).map(s => { const [k, ...v] = String(s).split(':'); return `<tr><td><b>${esc(k)}</b></td><td>${esc(v.join(':').trim())}</td></tr>`; }).join('') || '<tr><td>No specifications listed.</td></tr>'}</table>
    <div class="modal-actions"><button class="btn btn-primary" data-act="addCart" data-id="${id}" ${st.max ? '' : 'disabled'}>${ico('cart')} ${esc(t('ui.add', 'Add to Cart'))}</button><button class="btn btn-gold" data-act="buyNow" data-id="${id}" ${st.max ? '' : 'disabled'}>${esc(t('ui.buy', 'Buy Now'))}</button></div></div></div>
    <h3 class="h-gap" style="margin-top:1.6rem">Customer reviews</h3>
    ${revs.length ? revs.map(r => `<div class="review"><span class="stars">${stars(r.rating)}</span> <b>${esc(r.name)}</b> <small class="muted">${niceDate(r.date)}</small><p>${esc(r.text)}</p></div>`).join('') : '<p class="muted">No reviews yet. Be the first to review this product.</p>'}
    <form class="form" data-form="review" data-pid="${id}" novalidate><h4>Write a review</h4>
    <label for="rvName">Your name</label><input id="rvName" name="name" value="${esc(ME ? ME.name : '')}" required>
    <label for="rvRate">Rating</label><select id="rvRate" name="rating"><option value="5">5 · Excellent</option><option value="4">4 · Good</option><option value="3">3 · Fair</option><option value="2">2 · Poor</option><option value="1">1 · Very poor</option></select>
    <label for="rvText">Your review</label><textarea id="rvText" name="text" rows="3" required></textarea><p class="err" role="alert" hidden></p><button class="btn btn-ghost" type="submit">Submit review</button></form>`, 'wide');
}

/* ---- cart ---- */
const cartRows = () => DB.cart.map(c => ({ ...c, p: byId(DB.products, c.pid) })).filter(r => r.p);
function cartTotals() {
  const rows = cartRows(); let sub = 0, list = 0, physical = false;
  rows.forEach(r => { sub += priceOf(r.p) * r.qty; list += num(r.p.price) * r.qty; if (!r.p.digital) physical = true; });
  const delivery = physical ? num(DB.settings.delivery) : 0;
  return { rows, subtotal: sub, savings: list - sub, delivery, total: sub + delivery, physical, count: rows.reduce((s, r) => s + r.qty, 0) };
}
function saveCart() { dbSave('cart'); renderCartBadge(); if (!$('#cartDrawer').hidden) renderCart(); }
function renderCartBadge() { const n = cartTotals().count; const el = $('#cartCount'); el.textContent = n; el.hidden = n === 0; }
function addToCart(pid, qty = 1, silent) {
  const p = byId(DB.products, pid); if (!p) return false;
  const st = stockInfo(p); if (!st.max) { toast('Sorry, this product is out of stock.', 'warn'); return false; }
  const row = DB.cart.find(c => c.pid === pid), want = (row ? row.qty : 0) + qty;
  if (want > st.max) { toast(`Only ${st.max} available.`, 'warn'); return false; }
  if (row) row.qty = want; else DB.cart.push({ pid, qty }); saveCart();
  if (!silent) toast(`Added “${p.name}” to your cart.`, 'ok'); return true;
}
function changeQty(pid, d) {
  const row = DB.cart.find(c => c.pid === pid), p = byId(DB.products, pid); if (!row || !p) return;
  const max = stockInfo(p).max, n = row.qty + d;
  if (n < 1) return removeFromCart(pid); if (n > max) return toast(`Only ${max} available.`, 'warn');
  row.qty = n; saveCart();
}
function removeFromCart(pid) { DB.cart = DB.cart.filter(c => c.pid !== pid); saveCart(); }
function renderCart() {
  const T = cartTotals();
  setHTML($('#cartBody'), T.rows.length ? T.rows.map(r => `<div class="cart-item"><img data-img="${esc(r.p.img)}" alt="${esc(r.p.name)}"><div><h4>${esc(r.p.name)}</h4><small class="muted">${etb(priceOf(r.p))} each</small><div class="qty" role="group" aria-label="Quantity for ${esc(r.p.name)}"><button data-act="qtyDown" data-id="${r.pid}" aria-label="Decrease quantity">−</button><span>${r.qty}</span><button data-act="qtyUp" data-id="${r.pid}" aria-label="Increase quantity">+</button></div></div>
    <div style="text-align:right"><b>${etb(priceOf(r.p) * r.qty)}</b><br><button class="btn btn-ghost btn-sm" data-act="removeCart" data-id="${r.pid}" style="margin-top:6px" aria-label="Remove ${esc(r.p.name)}">${ico('trash')}</button></div></div>`).join('')
    : `<div class="empty" style="margin-top:20px">Your cart is empty.<br><br><a class="btn btn-primary btn-sm" href="#store" data-act="closeDrawers">Browse the store</a></div>`);
  setHTML($('#cartFoot'), T.rows.length ? `<div class="sum-row"><span>Subtotal</span><b>${etb(T.subtotal)}</b></div>${T.savings > 0 ? `<div class="sum-row"><span>You save</span><span style="color:var(--ok)">${etb(T.savings)}</span></div>` : ''}${T.delivery ? `<div class="sum-row"><span>Delivery</span><span>${etb(T.delivery)}</span></div>` : ''}<div class="sum-row total"><span>Total</span><span>${etb(T.total)}</span></div>
    <button class="btn btn-gold" data-act="checkout">${esc(t('ui.checkout', 'Checkout'))}</button><button class="btn btn-ghost" data-act="clearCart">Clear cart</button>` : '');
}
function openCart() { renderCart(); $('#drawerBack').hidden = false; $('#cartDrawer').hidden = false; $('#cartDrawer .icon-btn').focus(); }
function closeDrawers() { $('#cartDrawer').hidden = true; $('#drawerBack').hidden = true; }

/* ---- payment gateway adapter (stub) ----
   PRODUCTION FLOW: browser → your server creates a payment request with Telebirr / CBE Birr /
   the bank → customer pays → provider calls your WEBHOOK → server verifies the signature and amount
   → marks the order "Payment verified". The browser must never decide that a payment succeeded.   */
const PaymentGateway = {
  providers: { telebirr: { label: 'Telebirr', configured: false }, cbe: { label: 'CBE Birr', configured: false }, bank: { label: 'Bank transfer', configured: false } },
  async begin(order, provider) {
    const p = this.providers[provider];
    return { ok: true, status: 'pending', provider: p ? p.label : provider, reference: order.id, message: 'Demo mode: no payment gateway is connected, so nothing was charged. The order is saved as “Awaiting payment”.' };
  },
  async verify() { return { ok: false, reason: 'No payment gateway is connected. An administrator must verify payments manually until the integration is built.' }; }
};
function nextOrderId() { const n = DB.orders.map(o => parseInt(String(o.id).replace(/\D/g, ''), 10) || 0); return 'SA-' + (Math.max(1000, ...n) + 1); }
function openCheckout() {
  const T = cartTotals(); if (!T.rows.length) return toast('Your cart is empty.', 'warn');
  closeDrawers();
  openModal(`<h2 id="modalTitle">Checkout</h2><div class="notice">Demo checkout: no payment is processed. The order is saved as “Awaiting payment” until an administrator verifies it.</div>
  <form class="form" data-form="checkout" novalidate>
    <label for="coName">Full name</label><input id="coName" name="name" autocomplete="name" value="${esc(ME ? ME.name : '')}" required>
    <label for="coEmail">Email</label><input id="coEmail" name="email" type="email" autocomplete="email" value="${esc(ME ? ME.email : '')}" required>
    <label for="coPhone">Telephone</label><input id="coPhone" name="phone" type="tel" autocomplete="tel" placeholder="09xxxxxxxx or +2519xxxxxxxx" value="${esc(ME ? ME.phone || '' : '')}" required>
    <label for="coAddr">Delivery address ${T.physical ? '' : '(optional for digital-only orders)'}</label><textarea id="coAddr" name="address" rows="2" autocomplete="street-address" ${T.physical ? 'required' : ''}>${esc(ME ? ME.address || '' : '')}</textarea>
    <fieldset style="border:0;padding:0;margin:10px 0 0"><legend style="font-weight:600;font-size:.88rem">Payment method</legend>
      ${Object.entries(PaymentGateway.providers).map(([k, v], i) => `<label class="pay-opt"><input type="radio" name="method" value="${v.label}" ${i === 0 ? 'checked' : ''}><span>${v.label}<small>${k === 'bank' ? 'Transfer to the school account, then send the reference' : 'Pay with your ' + v.label + ' account'} · gateway not connected (demo)</small></span></label>`).join('')}
    </fieldset>
    ${DB.settings.paymentNote ? `<p class="notice">${esc(DB.settings.paymentNote)}</p>` : ''}
    <h4 style="margin-top:14px">Order summary</h4>${T.rows.map(r => `<div class="sum-row"><span>${esc(r.p.name)} × ${r.qty}</span><span>${etb(priceOf(r.p) * r.qty)}</span></div>`).join('')}
    <div class="sum-row"><span>Subtotal</span><span>${etb(T.subtotal)}</span></div>${T.delivery ? `<div class="sum-row"><span>Delivery</span><span>${etb(T.delivery)}</span></div>` : ''}<div class="sum-row total"><span>Total</span><span>${etb(T.total)}</span></div>
    <p class="err" role="alert" hidden></p><button class="btn btn-gold" type="submit">Place order</button></form>`, 'wide');
}
async function placeOrder(data) {
  const T = cartTotals(); const order = {
    id: nextOrderId(), date: today(), name: data.name.trim(), email: data.email.trim().toLowerCase(), phone: data.phone.trim(), address: (data.address || '').trim(),
    items: T.rows.map(r => ({ pid: r.pid, name: r.p.name, qty: r.qty, price: priceOf(r.p), digital: !!r.p.digital })), subtotal: T.subtotal, delivery: T.delivery, total: T.total, method: data.method, status: 'Awaiting payment', verified: false
  };
  T.rows.forEach(r => { if (r.p.stock !== null && r.p.stock !== undefined && r.p.stock !== '') r.p.stock = Math.max(0, num(r.p.stock) - r.qty); });
  DB.orders.unshift(order); dbSave('orders'); dbSave('products');
  const pay = await PaymentGateway.begin(order, data.method);
  DB.cart = []; saveCart(); logActivity(`Order ${order.id} placed (${etb(order.total)})`, order.email);
  notify(`Order ${order.id} placed. Awaiting payment verification.`, order.email); notify(`New order ${order.id}: ${etb(order.total)}`, 'role:admin');
  openModal(`<div style="text-align:center"><span class="badge warn">Order received · payment NOT processed</span><h2 id="modalTitle" style="margin-top:12px">Thank you, ${esc(order.name.split(' ')[0])}!</h2>
    <p>Your order reference is</p><p style="font-family:var(--font-head);font-size:1.8rem;color:var(--gold-600);margin:0">${order.id}</p></div>
    <p class="notice">${esc(pay.message)}</p><div class="sum-row total"><span>Total to pay</span><span>${etb(order.total)}</span></div>
    <p class="muted">Method chosen: ${esc(order.method)}. ${DB.settings.paymentNote ? esc(DB.settings.paymentNote) : 'Payment instructions will appear here when the school adds its Telebirr, CBE Birr or bank details in Admin → Settings.'}</p>
    <div class="modal-actions"><button class="btn btn-primary" data-act="receipt" data-id="${order.id}">${ico('download')} Download order summary (PDF)</button><button class="btn btn-ghost" data-act="goAccount" data-tab="orders">View my orders</button><button class="btn btn-ghost" data-act="closeModal">Continue shopping</button></div>`, 'narrow');
}
function receiptPdf(oid) {
  const o = byId(DB.orders, oid); if (!o) return;
  downloadPdf('Order ' + o.id, [`Strivers Academy online store`, `Date: ${o.date}`, `Customer: ${o.name} <${o.email}>`, `Phone: ${o.phone}`, `Address: ${o.address || '-'}`, '', 'Items:', ...o.items.map(i => `  ${i.name} x ${i.qty}  =  ETB ${i.price * i.qty}`), '', `Subtotal: ETB ${o.subtotal}`, `Delivery: ETB ${o.delivery || 0}`, `TOTAL: ETB ${o.total}`, `Payment method: ${o.method}`, `Status: ${o.status}`, '', 'This is an order summary, not a payment receipt. (Demo build)'], `order-${o.id}.pdf`);
}

/* ---- account page ---- */
let acctTab = 'profile';
function renderAccount() {
  const root = $('#accountRoot');
  if (!ME) return setHTML(root, gate('Log in to see your account', 'View your profile, order history and digital downloads.'));
  const mine = DB.orders.filter(o => o.email === ME.email);
  const tabs = [['profile', 'Profile'], ['orders', `Order history (${mine.length})`], ['purchases', 'Purchased products']];
  let body = '';
  if (acctTab === 'profile') body = `<form class="card form pad" data-form="profile" novalidate style="max-width:560px"><h2>Profile</h2><label for="pfName">Full name</label><input id="pfName" name="name" value="${esc(ME.name)}" required><label for="pfEmail">Email</label><input id="pfEmail" value="${esc(ME.email)}" disabled><label for="pfPhone">Phone</label><input id="pfPhone" name="phone" value="${esc(ME.phone || '')}"><label for="pfAddr">Delivery address</label><textarea id="pfAddr" name="address" rows="2">${esc(ME.address || '')}</textarea><p class="muted">Role: ${esc(ME.role)}</p><p class="err" role="alert" hidden></p><button class="btn btn-primary" type="submit">Save profile</button></form>`;
  else if (acctTab === 'orders') body = mine.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Order</th><th>Date</th><th>Items</th><th>Total</th><th>Status</th><th></th></tr></thead><tbody>${mine.map(o => `<tr><td><b>${o.id}</b></td><td>${niceDate(o.date)}</td><td>${o.items.map(i => esc(i.name) + ' ×' + i.qty).join('<br>')}</td><td>${etb(o.total)}</td><td>${statusBadge(o.status)}</td><td class="act"><button class="btn btn-ghost btn-sm" data-act="receipt" data-id="${o.id}">${ico('download')} PDF</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No orders yet. <a href="#store">Visit the store</a>.</div>';
  else {
    const items = []; mine.forEach(o => o.items.filter(i => i.digital).forEach(i => items.push({ o, i })));
    body = items.length ? `<div class="grid g3">${items.map(({ o, i }) => { const ok = ['Payment verified', 'Processing', 'Delivered'].includes(o.status); const p = byId(DB.products, i.pid); return `<article class="card pad"><h3>${esc(i.name)}</h3><p class="muted">Order ${o.id} · ${statusBadge(o.status)}</p>${ok ? `<button class="btn btn-primary btn-sm" data-act="downloadPurchase" data-id="${i.pid}" data-order="${o.id}">${ico('download')} Download</button>` : '<p class="muted">Download unlocks after payment is verified.</p>'}${p ? '' : '<p class="muted">This product was removed from the store.</p>'}</article>`; }).join('')}</div>` : '<div class="empty">Digital products you buy will appear here.</div>';
  }
  setHTML(root, `<div class="dash-head"><div class="grow"><h2>${esc(ME.name)}</h2><small>${esc(ME.email)} · ${esc(ME.role)}</small></div><button class="btn btn-gold btn-sm" data-act="logout">Log out</button></div><div class="chips">${tabs.map(([k, l]) => `<button class="chip" data-act="acctTab" data-tab="${k}" aria-pressed="${acctTab === k}">${l}</button>`).join('')}</div>${body}`);
}
function statusBadge(s) { const c = { 'Awaiting payment': 'warn', 'Payment verified': 'ok', 'Processing': 'ok', 'Delivered': 'ok', 'Cancelled': 'bad' }[s] || ''; return `<span class="badge ${c}">${esc(s)}</span>`; }
function downloadPurchase(pid, oid) {
  const p = byId(DB.products, pid); if (!p) return toast('Product no longer available.', 'warn');
  downloadPdf(p.name, [`Order: ${oid}`, '', p.desc, '', ...(p.specs || []), '', 'DEMO FILE: replace this with the real product file.', 'In production this download comes from protected server storage and checks that the order is paid.'], slug(p.name) + '.pdf');
}

/* ---------------------------------------------------------------------
   07  CONTENT PAGES: home, courses, library, projects, news, teachers, learning center
   --------------------------------------------------------------------- */
const goto = r => { if (location.hash === '#' + r) route(); else location.hash = '#' + r; };
const teacherName = id => (byId(DB.teachers, id) || {}).name || 'Teacher';
const sortedNews = () => DB.news.slice().sort((a, b) => b.date.localeCompare(a.date));

function newsCard(n) {
  return `<article class="card news-card pad"><span class="tag">${esc(n.type)}</span><h3 style="margin-top:10px">${esc(n.title)}</h3><small class="muted">${niceDate(n.date)}</small><p class="muted">${esc(n.body)}</p><button class="btn btn-ghost btn-sm" data-act="newsOpen" data-id="${n.id}">Read more</button></article>`;
}
function animateCounters(root) {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('[data-count]', root).forEach(el => {
    const end = num(el.dataset.count); if (reduce || end < 2) { el.textContent = fmt(end); return; }
    const t0 = performance.now(); const step = now => { const k = Math.min(1, (now - t0) / 900); el.textContent = fmt(end * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(step); }; requestAnimationFrame(step);
  });
}
function renderHome() {
  const n = sortedNews()[0];
  $('#homeStrip').innerHTML = n ? `<div class="container">${ico('bell')} <span><b>${esc(n.type)}:</b> ${esc(n.title)}</span> <a href="#news">All news →</a></div>` : '';
  hydrateIcons($('#homeStrip'));
  setHTML($('#homeCourses'), DB.courses.slice(0, 4).map(courseCard).join(''));
  const prods = DB.products.slice().sort((a, b) => offOf(b) - offOf(a)).slice(0, 4);
  setHTML($('#homeProducts'), prods.map(productCard).join(''));
  setHTML($('#homeProjects'), DB.projects.slice(0, 3).map(projectCard).join(''));
  setHTML($('#homeNews'), sortedNews().slice(0, 3).map(newsCard).join(''));
  const stats = [['Students', DB.students.length, 'users'], ['Teachers', DB.teachers.length, 'cap'], ['Courses', DB.courses.length, 'book'], ['Library items', DB.library.length, 'file'], ['Store products', DB.products.length, 'store'], ['Projects', DB.projects.length, 'code'], ['Exam results', DB.results.length, 'award'], ['Images in library', IMGS.length, 'image']];
  setHTML($('#homeStats'), stats.map(([l, v, i]) => `<div class="card stat-card"><small>${l}</small><b data-count="${v}">0</b><span class="sub">${ico(i)}</span></div>`).join(''));
  animateCounters($('#homeStats'));
}

/* ---- courses ---- */
const isEnrolled = cid => !!ME && (DB.enroll[ME.email] || []).includes(cid);
const doneLessons = (email, cid) => ((DB.progress[email] || {})[cid] || []);
function progressPct(email, cid) { const c = byId(DB.courses, cid); if (!c || !c.lessons.length) return 0; return Math.round(doneLessons(email, cid).filter(id => c.lessons.some(l => l.id === id)).length / c.lessons.length * 100); }
function courseCard(c) {
  const en = isEnrolled(c.id);
  return `<article class="card course-card"><div class="media"><img class="card-img" data-img="${esc(c.img)}" alt="${esc(c.title)}" loading="lazy"><span class="tag">${esc(c.cat)}</span></div>
  <div class="card-body"><h3>${esc(c.title)}</h3><p>${esc(c.desc)}</p><div class="meta-row"><span>${ico('users')} ${esc(teacherName(c.teacher))}</span><span>${ico('book')} ${c.lessons.length} lessons</span><span>${esc(c.level)}</span></div>
  ${en ? `<div class="progress" aria-label="Progress"><i style="width:${progressPct(ME.email, c.id)}%"></i></div><small class="muted">${progressPct(ME.email, c.id)}% complete</small>` : ''}</div>
  <div class="card-foot"><button class="btn btn-ghost btn-sm" data-act="courseDetail" data-id="${c.id}">${ico('eye')} Details</button><button class="btn ${en ? 'btn-gold' : 'btn-primary'} btn-sm" data-act="${en ? 'courseDetail' : 'enroll'}" data-id="${c.id}">${en ? 'Continue' : esc(t('ui.enroll', 'Enroll'))}</button></div></article>`;
}
const cF = { q: '', cat: 'All' };
function renderCourses() {
  setHTML($('#courseChips'), ['All'].concat(COURSE_CATS).map(c => `<button class="chip" data-act="courseCat" data-cat="${c}" aria-pressed="${cF.cat === c}">${c}</button>`).join(''));
  const list = DB.courses.filter(c => (cF.cat === 'All' || c.cat === cF.cat) && (!cF.q || (c.title + c.desc + c.cat + teacherName(c.teacher)).toLowerCase().includes(cF.q)));
  setHTML($('#courseGrid'), list.length ? list.map(courseCard).join('') : '<div class="empty" style="grid-column:1/-1">No courses match your search.</div>');
}
function enroll(cid) {
  if (!ME) return requireLogin('Log in or register to enroll in a course.');
  const c = byId(DB.courses, cid); if (!c) return;
  const list = DB.enroll[ME.email] = DB.enroll[ME.email] || [];
  if (!list.includes(cid)) { list.push(cid); dbSave('enroll'); logActivity(`Enrolled in ${c.title}`); notify(`You enrolled in ${c.title}.`, ME.email); toast(`Enrolled in “${c.title}”.`, 'ok'); }
  refreshCurrent(); courseDetail(cid);
}
function courseDetail(cid) {
  const c = byId(DB.courses, cid); if (!c) return; const en = isEnrolled(cid), pct = en ? progressPct(ME.email, cid) : 0, done = en ? doneLessons(ME.email, cid) : [];
  const exams = DB.exams.filter(e => e.courseId === cid), mats = DB.materials.filter(m => m.courseId === cid), asg = DB.assignments.filter(a => a.courseId === cid);
  openModal(`<div class="pd"><div><img data-img="${esc(c.img)}" alt="${esc(c.title)}"><p class="eyebrow" style="margin-top:14px">${esc(c.cat)} · ${esc(c.level)}</p></div><div><h2 id="modalTitle">${esc(c.title)}</h2><p>${esc(c.desc)}</p><p class="muted">Teacher: ${esc(teacherName(c.teacher))}</p>
  ${en ? `<div class="progress"><i style="width:${pct}%"></i></div><p class="muted">${pct}% complete</p>` : `<button class="btn btn-gold" data-act="enroll" data-id="${cid}">${esc(t('ui.enroll', 'Enroll'))} now</button>`}
  ${pct === 100 ? `<button class="btn btn-primary" data-act="certificate" data-id="${cid}">${ico('award')} View certificate</button>` : ''}</div></div>
  <h3 style="margin-top:1.4rem">Lessons</h3>${c.lessons.map((l, i) => `<div class="lesson ${done.includes(l.id) ? 'done' : ''}"><span>${l.type === 'video' ? ico('play') : ico('file')}</span><div class="grow"><b>${i + 1}. ${esc(l.title)}</b><br><small class="muted">${l.type === 'video' ? 'Video lesson' : l.type === 'pdf' ? 'PDF lesson' : 'Reading'} · ${l.min} min</small></div>${en ? `<button class="btn btn-ghost btn-sm" data-act="openLesson" data-course="${cid}" data-id="${l.id}">${done.includes(l.id) ? 'Review' : 'Open'}</button>` : '<span class="badge">Enroll to open</span>'}</div>`).join('')}
  <div class="grid g2" style="margin-top:1rem"><div><h3>Examinations &amp; quizzes</h3>${exams.length ? exams.map(e => `<div class="lesson"><div class="grow"><b>${esc(e.title)}</b><br><small class="muted">${e.questions.length} questions · ${e.minutes} min</small></div><button class="btn btn-primary btn-sm" data-act="takeExam" data-id="${e.id}">Start</button></div>`).join('') : '<p class="muted">No exam published yet.</p>'}</div>
  <div><h3>Downloadable materials</h3>${mats.length ? mats.map(m => `<div class="lesson"><div class="grow"><b>${esc(m.title)}</b><br><small class="muted">${esc(m.type)}</small></div><button class="btn btn-ghost btn-sm" data-act="downloadMaterial" data-id="${m.id}">${ico('download')}</button></div>`).join('') : '<p class="muted">No materials yet.</p>'}${asg.length ? `<h3>Assignments</h3>${asg.map(a => `<div class="lesson"><div class="grow"><b>${esc(a.title)}</b><br><small class="muted">Due ${niceDate(a.due)} · ${a.points} pts</small></div></div>`).join('')}` : ''}</div></div>`, 'wide');
}
function lessonModal(cid, lid) {
  const c = byId(DB.courses, cid), l = c && c.lessons.find(x => x.id === lid); if (!l) return; const done = doneLessons(ME.email, cid).includes(lid);
  const media = l.type === 'video' ? (l.videoUrl ? videoEmbed(l.videoUrl) : `<div class="video-ph"><div>${ico('play')}<p>Video lesson placeholder<br><small>Add a video link for this lesson (Admin → Courses). Until then, read the lesson outline below.</small></p></div></div>`) : '';
  openModal(`<p class="eyebrow">${esc(c.title)}</p><h2 id="modalTitle">${esc(l.title)}</h2>${media}<p style="margin-top:14px">${esc(l.text)}</p>
  <div class="modal-actions"><button class="btn ${done ? 'btn-ghost' : 'btn-gold'}" data-act="toggleLesson" data-course="${cid}" data-id="${lid}">${done ? '✓ Completed. Mark as not done' : 'Mark as complete'}</button><button class="btn btn-ghost" data-act="downloadLesson" data-course="${cid}" data-id="${lid}">${ico('download')} Lesson PDF</button><button class="btn btn-ghost" data-act="courseDetail" data-id="${cid}">Back to course</button></div>`, 'narrow');
}
function videoEmbed(url) {
  const yt = String(url).match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]{6,})/);
  if (yt) return `<iframe class="video" src="https://www.youtube.com/embed/${yt[1]}" title="Video lesson" allowfullscreen loading="lazy"></iframe>`;
  return `<video class="video" controls preload="metadata" src="${esc(url)}"></video>`;
}
function toggleLesson(cid, lid) {
  const p = DB.progress[ME.email] = DB.progress[ME.email] || {}, arr = p[cid] = p[cid] || [], i = arr.indexOf(lid);
  if (i >= 0) arr.splice(i, 1); else { arr.push(lid); logActivity('Completed a lesson'); }
  dbSave('progress'); const pct = progressPct(ME.email, cid);
  if (pct === 100 && i < 0) { notify('Course complete! Your certificate is ready.', ME.email); toast('Course complete! Certificate unlocked.', 'ok'); }
  lessonModal(cid, lid); refreshCurrent(true);
}
function certificate(cid) {
  const c = byId(DB.courses, cid); if (!c || !ME) return;
  openModal(`<div class="certificate" id="certBox"><span class="eyebrow">Strivers Academy</span><h2>CERTIFICATE OF COMPLETION</h2><p>This certifies that</p><div class="nm">${esc(ME.name)}</div><p>has successfully completed the course</p><h3>${esc(c.title)}</h3><p class="muted">${niceDate(today())} · Demo certificate (not an official document)</p></div>
  <div class="modal-actions"><button class="btn btn-gold" data-act="certDownload" data-id="${cid}">${ico('download')} Download certificate (PNG)</button><button class="btn btn-ghost" data-act="courseDetail" data-id="${cid}">Back</button></div>`);
}
function certificatePng(cid) {
  const c = byId(DB.courses, cid), cv = document.createElement('canvas'); cv.width = 1400; cv.height = 990; const x = cv.getContext('2d');
  x.fillStyle = '#fff'; x.fillRect(0, 0, 1400, 990); x.strokeStyle = '#B8921F'; x.lineWidth = 14; x.strokeRect(30, 30, 1340, 930); x.lineWidth = 3; x.strokeRect(60, 60, 1280, 870);
  x.fillStyle = '#0B1F4B'; x.textAlign = 'center'; x.font = '700 30px Arial'; x.fillText('STRIVERS ACADEMY', 700, 160); x.font = '800 64px Georgia'; x.fillText('CERTIFICATE OF COMPLETION', 700, 280);
  x.font = '28px Arial'; x.fillText('This certifies that', 700, 380); x.font = '700 70px Georgia'; x.fillStyle = '#B8921F'; x.fillText(ME.name, 700, 490); x.fillStyle = '#0B1F4B'; x.fillRect(360, 515, 680, 4);
  x.font = '28px Arial'; x.fillText('has successfully completed the course', 700, 600); x.font = '700 48px Arial'; x.fillText(c.title, 700, 690); x.font = '22px Arial'; x.fillStyle = '#5B6783'; x.fillText(niceDate(today()) + ' · Demo certificate (not an official document)', 700, 800);
  cv.toBlob(b => { saveBlob(b, 'certificate-' + slug(c.title) + '.png'); toast('Certificate downloaded.', 'ok'); });
}

/* ---- library ---- */
const lF = { q: '', cat: 'All' };
function libCard(l) {
  return `<article class="card lib-card"><div class="media"><img class="card-img" data-img="${esc(l.img)}" alt="${esc(l.title)}" loading="lazy"><span class="tag dark">${l.type === 'video' ? 'Video' : 'PDF'}</span></div><div class="card-body"><small class="muted">${esc(l.cat)}</small><h3>${esc(l.title)}</h3><p>${esc(l.desc)}</p></div>
  <div class="card-foot"><button class="btn btn-ghost btn-sm" data-act="libPreview" data-id="${l.id}">${ico('eye')} Preview</button><button class="btn btn-primary btn-sm" data-act="libDownload" data-id="${l.id}">${ico('download')} ${esc(t('ui.download', 'Download'))}</button></div></article>`;
}
function renderLibrary() {
  const cnt = {}; DB.library.forEach(l => cnt[l.cat] = (cnt[l.cat] || 0) + 1);
  setHTML($('#libChips'), ['All'].concat(LIB_CATS).map(c => `<button class="chip" data-act="libCat" data-cat="${c}" aria-pressed="${lF.cat === c}">${c}<span class="n">${c === 'All' ? DB.library.length : (cnt[c] || 0)}</span></button>`).join(''));
  const list = DB.library.filter(l => (lF.cat === 'All' || l.cat === lF.cat) && (!lF.q || (l.title + l.desc + l.cat).toLowerCase().includes(lF.q)));
  setHTML($('#libGrid'), list.length ? list.map(libCard).join('') : '<div class="empty" style="grid-column:1/-1">Nothing found. Try another word or category.</div>');
}
function libPreview(id) {
  const l = byId(DB.library, id); if (!l) return;
  const media = l.type === 'video' ? (l.videoUrl ? videoEmbed(l.videoUrl) : `<div class="video-ph"><div>${ico('play')}<p>No video file attached yet.<br><small>An administrator can add a video link in Admin → Learning materials.</small></p></div></div>`) : `<img data-img="${esc(l.img)}" alt="${esc(l.title)}" style="border-radius:12px;max-height:260px;width:100%;object-fit:cover">`;
  openModal(`<p class="eyebrow">${esc(l.cat)}</p><h2 id="modalTitle">${esc(l.title)}</h2>${media}<p style="margin-top:14px">${esc(l.desc)}</p><p class="muted">${l.type === 'pdf' ? l.pages + ' pages (sample)' : 'Video lesson'} · Strivers Academy</p>
  <div class="modal-actions"><button class="btn btn-primary" data-act="libDownload" data-id="${id}">${ico('download')} ${l.type === 'video' ? 'Download lesson outline (PDF)' : 'Download PDF'}</button><button class="btn btn-ghost" data-act="closeModal">Close</button></div>`, 'narrow');
}
function libDownload(id) {
  const l = byId(DB.library, id); if (!l) return;
  downloadPdf(l.title, [l.cat, '', l.desc, '', 'SAMPLE FILE generated in your browser.', 'Replace it with the real document by uploading it through the administration dashboard.', '', 'Strivers Academy Digital Library'], slug(l.title) + '.pdf');
}

/* ---- projects ---- */
const pF = { cat: 'All' };
function projectCard(p) {
  return `<article class="card proj-card"><div class="media"><img class="card-img" data-img="${esc(p.img)}" alt="${esc(p.title)}" loading="lazy"><span class="tag">${esc(p.cat)}</span></div><div class="card-body"><h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p><div class="tags">${(p.tech || []).map(x => `<span>${esc(x)}</span>`).join('')}</div></div>
  <div class="card-foot"><button class="btn btn-primary btn-sm" data-act="projectDetail" data-id="${p.id}">View Project</button></div></article>`;
}
function renderProjects() {
  const cnt = {}; DB.projects.forEach(p => cnt[p.cat] = (cnt[p.cat] || 0) + 1);
  setHTML($('#projChips'), ['All'].concat(PROJECT_CATS).map(c => `<button class="chip" data-act="projCat" data-cat="${c}" aria-pressed="${pF.cat === c}">${c}<span class="n">${c === 'All' ? DB.projects.length : (cnt[c] || 0)}</span></button>`).join(''));
  const list = DB.projects.filter(p => pF.cat === 'All' || p.cat === pF.cat);
  setHTML($('#projGrid'), list.length ? list.map(projectCard).join('') : '<div class="empty" style="grid-column:1/-1">No projects in this category yet.</div>');
}
function projectDetail(id) {
  const p = byId(DB.projects, id); if (!p) return;
  openModal(`<img data-img="${esc(p.img)}" alt="${esc(p.title)}" style="border-radius:12px;margin-bottom:14px"><p class="eyebrow">${esc(p.cat)}</p><h2 id="modalTitle">${esc(p.title)}</h2><p>${esc(p.desc)}</p><p>${esc(p.details || '')}</p><h4>Technologies used</h4><div class="tags">${(p.tech || []).map(x => `<span>${esc(x)}</span>`).join('')}</div>
  <div class="modal-actions">${p.link ? `<a class="btn btn-gold" href="${esc(p.link)}" target="_blank" rel="noopener">Open live project</a>` : ''}<button class="btn btn-ghost" data-act="viewImage" data-id="${esc(p.img)}">${ico('image')} View project image</button><button class="btn btn-ghost" data-act="closeModal">Close</button></div>`, 'narrow');
}

/* ---- news ---- */
const nF = { type: 'All' };
function renderNews() {
  setHTML($('#newsChips'), ['All'].concat(NEWS_TYPES).map(c => `<button class="chip" data-act="newsType" data-cat="${c}" aria-pressed="${nF.type === c}">${c}</button>`).join(''));
  const list = sortedNews().filter(n => nF.type === 'All' || n.type === nF.type), mgr = can('news.publish');
  setHTML($('#newsList'), list.length ? list.map(n => { const d = new Date(n.date); return `<article class="card news-item"><div class="news-date"><b>${isNaN(d) ? '--' : String(d.getDate()).padStart(2, '0')}</b><small>${isNaN(d) ? '' : d.toLocaleString('en-GB', { month: 'short' })}</small></div><div><span class="tag">${esc(n.type)}</span><h3 style="margin-top:8px">${esc(n.title)}</h3><p>${esc(n.body)}</p></div>${mgr ? `<div class="act"><button class="btn btn-ghost btn-sm" data-act="entityEdit" data-ent="news" data-id="${n.id}">${ico('edit')} Edit</button> <button class="btn btn-ghost btn-sm" data-act="entityDelete" data-ent="news" data-id="${n.id}">${ico('trash')}</button></div>` : ''}</article>`; }).join('') : '<div class="empty">No announcements in this category.</div>');
}
function newsOpen(id) { const n = byId(DB.news, id); if (!n) return; openModal(`<span class="tag">${esc(n.type)}</span><h2 id="modalTitle" style="margin-top:10px">${esc(n.title)}</h2><p class="muted">${niceDate(n.date)}</p><p>${esc(n.body)}</p><div class="modal-actions"><button class="btn btn-ghost" data-act="closeModal">Close</button></div>`, 'narrow'); }

/* ---- teachers ---- */
function renderTeachers() {
  setHTML($('#teacherGrid'), DB.teachers.map(tc => { const cs = DB.courses.filter(c => c.teacher === tc.id); return `<article class="card person"><img data-img="${esc(tc.img)}" alt="${esc(tc.name)}" loading="lazy"><b>${esc(tc.name)}</b><small>${esc(tc.subject)}</small><small>${cs.length} course${cs.length === 1 ? '' : 's'}</small><p class="muted" style="font-size:.85rem">${esc(tc.bio || '')}</p><button class="btn btn-ghost btn-sm" data-act="contactTeacher" data-id="${tc.id}">${ico('mail')} Contact</button></article>`; }).join('') || '<div class="empty">No teachers yet.</div>');
}

/* ---- learning center ---- */
const SQL_SCHEMA = `-- Strivers Academy LMS: suggested PostgreSQL schema (starting point)
CREATE TABLE users (id SERIAL PRIMARY KEY, email TEXT UNIQUE NOT NULL, password_hash TEXT NOT NULL, full_name TEXT NOT NULL, role TEXT NOT NULL CHECK (role IN ('student','teacher','director','admin')), phone TEXT, address TEXT, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE students (id SERIAL PRIMARY KEY, user_id INT REFERENCES users(id), grade TEXT, section TEXT);
CREATE TABLE teachers (id SERIAL PRIMARY KEY, user_id INT REFERENCES users(id), subject TEXT, bio TEXT);
CREATE TABLE courses (id SERIAL PRIMARY KEY, title TEXT NOT NULL, category TEXT, level TEXT, description TEXT, teacher_id INT REFERENCES teachers(id), image_id INT);
CREATE TABLE lessons (id SERIAL PRIMARY KEY, course_id INT REFERENCES courses(id) ON DELETE CASCADE, title TEXT, kind TEXT, minutes INT, body TEXT, video_url TEXT, position INT);
CREATE TABLE enrollments (student_id INT REFERENCES students(id), course_id INT REFERENCES courses(id), enrolled_at TIMESTAMPTZ DEFAULT now(), PRIMARY KEY (student_id, course_id));
CREATE TABLE lesson_progress (student_id INT, lesson_id INT, completed_at TIMESTAMPTZ, PRIMARY KEY (student_id, lesson_id));
CREATE TABLE exams (id SERIAL PRIMARY KEY, course_id INT REFERENCES courses(id), title TEXT, minutes INT);
CREATE TABLE questions (id SERIAL PRIMARY KEY, exam_id INT REFERENCES exams(id) ON DELETE CASCADE, kind TEXT CHECK (kind IN ('mcq','tf','short')), prompt TEXT, options JSONB, answer JSONB);
CREATE TABLE results (id SERIAL PRIMARY KEY, exam_id INT REFERENCES exams(id), student_id INT REFERENCES students(id), score INT, total INT, taken_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE assignments (id SERIAL PRIMARY KEY, course_id INT REFERENCES courses(id), title TEXT, due_date DATE, points INT, instructions TEXT);
CREATE TABLE submissions (id SERIAL PRIMARY KEY, assignment_id INT REFERENCES assignments(id), student_id INT REFERENCES students(id), body TEXT, file_key TEXT, grade INT, feedback TEXT, submitted_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE attendance (day DATE, student_id INT REFERENCES students(id), status CHAR(1) CHECK (status IN ('P','A','L')), PRIMARY KEY (day, student_id));
CREATE TABLE product_categories (id SERIAL PRIMARY KEY, name TEXT UNIQUE);
CREATE TABLE products (id SERIAL PRIMARY KEY, name TEXT NOT NULL, category_id INT REFERENCES product_categories(id), description TEXT, price_etb NUMERIC(12,2) NOT NULL, discount_price_etb NUMERIC(12,2), stock INT, is_digital BOOLEAN DEFAULT false, file_key TEXT, image_id INT);
CREATE TABLE orders (id TEXT PRIMARY KEY, user_id INT REFERENCES users(id), customer_name TEXT, email TEXT, phone TEXT, address TEXT, subtotal_etb NUMERIC(12,2), delivery_etb NUMERIC(12,2), total_etb NUMERIC(12,2), status TEXT, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE order_items (order_id TEXT REFERENCES orders(id), product_id INT REFERENCES products(id), quantity INT, unit_price_etb NUMERIC(12,2));
CREATE TABLE payments (id SERIAL PRIMARY KEY, order_id TEXT REFERENCES orders(id), provider TEXT CHECK (provider IN ('telebirr','cbe_birr','bank_transfer')), provider_reference TEXT, amount_etb NUMERIC(12,2), status TEXT, verified_at TIMESTAMPTZ, raw_webhook JSONB);
CREATE TABLE reviews (id SERIAL PRIMARY KEY, product_id INT REFERENCES products(id), user_id INT REFERENCES users(id), rating INT CHECK (rating BETWEEN 1 AND 5), body TEXT, created_at TIMESTAMPTZ DEFAULT now());
CREATE TABLE images (id SERIAL PRIMARY KEY, name TEXT, category TEXT, folder TEXT, file_key TEXT, mime TEXT, width INT, height INT, bytes INT, alt TEXT, description TEXT);
CREATE TABLE announcements (id SERIAL PRIMARY KEY, title TEXT, kind TEXT, body TEXT, published_on DATE);
CREATE TABLE projects (id SERIAL PRIMARY KEY, title TEXT, category TEXT, description TEXT, technologies TEXT[], link TEXT, image_id INT);
CREATE TABLE messages (id SERIAL PRIMARY KEY, name TEXT, email TEXT, subject TEXT, body TEXT, created_at TIMESTAMPTZ DEFAULT now());
`;
const PLAN_LINES = ['1. AUTHENTICATION: server-side login, argon2id or bcrypt hashing, HTTP-only secure cookies or short-lived JWT, email verification, rate limiting.',
  '2. ROLES: student, teacher, director, admin. Check the role on EVERY API request. Never trust the browser.', '3. DATABASE: PostgreSQL or MySQL. Use the schema file in the Download Center as a start. Back up nightly and test restores.',
  '4. FILE UPLOADS: accept only allowed types and sizes, scan, store in object storage (not the web root), serve digital purchases through signed, expiring URLs.',
  '5. PAYMENTS (ETB): integrate Telebirr and CBE Birr merchant APIs on the server. Create a payment request, redirect, then verify the provider webhook signature and amount before marking an order paid. Bank transfers: record the reference and verify manually or via statement import.',
  '6. INPUT VALIDATION: validate and escape on the server as well as in the browser.', '7. IMAGES: store originals in object storage with a CDN, create resized copies, keep alt text in the database.',
  '8. PRIVACY: publish a reviewed privacy policy and terms. Collect only needed data.', '9. MONITORING: error logging, uptime alerts, audit log of admin actions.',
  '10. This demo build keeps data in the browser (localStorage). That is for presentation only.'];
function renderLearning() {
  const roles = [['student@demo.local', 'Student', 'cap', 'Courses, progress, assignments, exams, attendance and results.', 'portal'], ['teacher@demo.local', 'Teacher', 'pen', 'Upload materials, create quizzes, review submissions, take attendance.', 'portal'], ['director@demo.local', 'Director', 'chart', 'School-wide overview with charts, activity, sales and achievements.', 'director'], ['admin@demo.local', 'Administrator', 'settings', 'Manage users, courses, products, orders, images and website content.', 'admin']];
  setHTML($('#roleCards'), roles.map(([email, n, i, d, r]) => `<article class="card feature"><span>${ico(i)}</span><h3>${n} dashboard</h3><p>${d}</p><button class="btn btn-primary btn-sm" style="margin-top:12px" data-act="demoLogin" data-email="${email}" data-to="${r}">Try the demo ${n.toLowerCase()}</button></article>`).join(''));
  const feats = [['Courses & lessons', 'Video, PDF and reading lessons with progress tracking.', 'book', 'courses'], ['Assignments', 'Teachers create work, students submit, teachers grade.', 'pen', 'portal'], ['Online assessments', 'Multiple choice, true/false and short answer with timers and auto-marking.', 'check', 'portal'], ['Attendance', 'Daily present / absent / late records with percentages.', 'clock', 'portal'], ['Results & report cards', 'Exam results, grade tables and printable report cards.', 'award', 'portal'], ['Certificates', 'Finish every lesson to unlock a downloadable certificate.', 'cap', 'courses'], ['Digital library', 'Textbooks, notes, past papers and videos with preview and download.', 'file', 'library'], ['Online store', 'Sell original products in ETB with cart and checkout.', 'store', 'store'], ['Image & media library', 'One place for every website image, with ZIP export.', 'image', 'gallery']];
  setHTML($('#lmsFeatures'), feats.map(([h, d, i, r]) => `<article class="card feature"><span>${ico(i)}</span><h3>${h}</h3><p>${d}</p><a class="link-more" href="#${r}">Open →</a></article>`).join(''));
  const dl = DB.library.filter(l => l.type === 'pdf').slice(0, 3).map(l => `<article class="card feature"><span>${ico('file')}</span><h3>${esc(l.title)}</h3><p>${esc(l.cat)}</p><button class="btn btn-ghost btn-sm" data-act="libDownload" data-id="${l.id}">${ico('download')} Download PDF</button></article>`).join('');
  setHTML($('#downloadCenter'), dl + `<article class="card feature"><span>${ico('shield')}</span><h3>Backend &amp; security plan</h3><p>Steps to take this demo to production.</p><button class="btn btn-ghost btn-sm" data-act="dlPlan">${ico('download')} Download PDF</button></article><article class="card feature"><span>${ico('grid')}</span><h3>Database schema (SQL)</h3><p>Suggested tables for a real database.</p><button class="btn btn-ghost btn-sm" data-act="dlSchema">${ico('download')} Download .sql</button></article><article class="card feature"><span>${ico('image')}</span><h3>Image library export</h3><p>All images in one organised ZIP.</p><button class="btn btn-ghost btn-sm" data-act="zipAll">${ico('download')} Download ZIP</button></article>`);
}

/* ---------------------------------------------------------------------
   08  LMS: charts, student + teacher dashboards, exams, assignments, attendance
   --------------------------------------------------------------------- */
/* ---- tiny SVG chart helpers (theme-aware through CSS classes) ---- */
const niceMax = v => { v = Math.max(v, 1); const p = Math.pow(10, Math.floor(Math.log10(v))); return Math.ceil(v / p * 2) / 2 * p; };
function barChart(items, o = {}) {
  const W = 520, h = o.h || 210, pad = { l: 40, r: 8, t: 22, b: 42 }, n = Math.max(items.length, 1), mx = o.max || niceMax(Math.max(0, ...items.map(i => i.v)));
  const step = (W - pad.l - pad.r) / n, bw = Math.min(56, step * .62); let s = `<svg class="chart" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(o.label || 'Bar chart')}">`;
  for (let i = 0; i <= 4; i++) { const y = pad.t + (h - pad.t - pad.b) * (1 - i / 4); s += `<line class="ax" x1="${pad.l}" x2="${W - pad.r}" y1="${y}" y2="${y}"/><text class="tx" x="${pad.l - 6}" y="${y + 4}" text-anchor="end">${fmt(mx * i / 4)}</text>`; }
  items.forEach((it, i) => { const x = pad.l + step * i + (step - bw) / 2, bh = (h - pad.t - pad.b) * Math.min(1, it.v / mx), y = h - pad.b - bh; const lb = String(it.l).length > 9 ? String(it.l).slice(0, 8) + '…' : it.l;
    s += `<rect class="${it.cls || 'bar'}" x="${x}" y="${y}" width="${bw}" height="${Math.max(bh, 1)}" rx="4"><title>${esc(it.l)}: ${fmt(it.v)}${o.unit || ''}</title></rect><text class="val" x="${x + bw / 2}" y="${y - 5}" text-anchor="middle">${fmt(it.v)}${o.unit || ''}</text><text class="tx" x="${x + bw / 2}" y="${h - pad.b + 16}" text-anchor="middle">${esc(lb)}</text>`; });
  return s + '</svg>';
}
function lineChart(vals, labels, o = {}) {
  const W = 520, h = o.h || 210, pad = { l: 46, r: 14, t: 18, b: 34 }, mx = niceMax(Math.max(0, ...vals)), n = vals.length, iw = W - pad.l - pad.r, ih = h - pad.t - pad.b;
  const X = i => pad.l + (n < 2 ? iw / 2 : iw * i / (n - 1)), Y = v => pad.t + ih * (1 - v / mx);
  let s = `<svg class="chart" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(o.label || 'Line chart')}">`;
  for (let i = 0; i <= 4; i++) { const y = pad.t + ih * (1 - i / 4); s += `<line class="ax" x1="${pad.l}" x2="${W - pad.r}" y1="${y}" y2="${y}"/><text class="tx" x="${pad.l - 6}" y="${y + 4}" text-anchor="end">${fmt(mx * i / 4)}</text>`; }
  if (n) { const pts = vals.map((v, i) => `${X(i)},${Y(v)}`); s += `<path class="area" d="M${X(0)},${Y(0)} L${pts.join(' L')} L${X(n - 1)},${Y(0)}Z"/><path class="ln" d="M${pts.join(' L')}"/>`; vals.forEach((v, i) => { s += `<circle class="dot" cx="${X(i)}" cy="${Y(v)}" r="${i === n - 1 ? 6 : 4}"><title>${esc(labels[i])}: ${fmt(v)}</title></circle><text class="tx" x="${X(i)}" y="${h - 10}" text-anchor="middle">${esc(labels[i])}</text>`; }); s += `<text class="val" x="${X(n - 1)}" y="${Y(vals[n - 1]) - 12}" text-anchor="end">${fmt(vals[n - 1])}</text>`; }
  return s + '</svg>';
}
const DONUT_COL = ['#2450A8', '#D4AF37', '#17803D', '#C0392B', '#6D4BC0', '#0E7490'];
function donut(parts, center = '') {
  const tot = parts.reduce((s, p) => s + p.v, 0) || 1, r = 70, C2 = 2 * Math.PI * r; let off = 0;
  let s = `<svg class="chart" viewBox="0 0 220 180" style="max-width:260px;margin:auto" role="img" aria-label="Donut chart"><g transform="rotate(-90 110 90)"><circle cx="110" cy="90" r="${r}" fill="none" stroke="var(--surface-2)" stroke-width="26"/>`;
  parts.forEach((p, i) => { const len = C2 * p.v / tot; s += `<circle cx="110" cy="90" r="${r}" fill="none" stroke="${DONUT_COL[i % 6]}" stroke-width="26" stroke-dasharray="${len} ${C2 - len}" stroke-dashoffset="${-off}"><title>${esc(p.l)}: ${p.v}</title></circle>`; off += len; });
  return s + `</g><text x="110" y="97" text-anchor="middle" class="val" style="font-size:20px">${esc(center)}</text></svg><div class="legend">${parts.map((p, i) => `<span><i style="background:${DONUT_COL[i % 6]}"></i>${esc(p.l)} (${p.v})</span>`).join('')}</div>`;
}

/* ---- helpers ---- */
function attendanceOf(sid) {
  const days = Object.keys(DB.attendance).sort(); const rec = days.filter(d => DB.attendance[d][sid]).map(d => ({ d, s: DB.attendance[d][sid] }));
  const p = rec.filter(r => r.s === 'P').length + rec.filter(r => r.s === 'L').length * .5; return { rec, pct: rec.length ? Math.round(p / rec.length * 100) : null };
}
const examTitle = id => (byId(DB.exams, id) || { title: 'Exam' }).title;
const studentByEmail = e => DB.students.find(s => s.email === e);
const subjStudent = () => ME.role === 'student' ? (meStudent() || { id: '', name: ME.name, email: ME.email, grade: '', section: '', img: 'stu-1' }) : DB.students[0];
const subjTeacher = () => ME.role === 'teacher' ? (meTeacher() || DB.teachers[0]) : DB.teachers[0];
let portalView = null;

function renderPortal() {
  const root = $('#portalRoot');
  if (!ME) return setHTML(root, gate('Student & teacher portal', 'Log in to see courses, assignments, exams, attendance and results.'));
  const both = ME.role === 'admin' || ME.role === 'director'; let view = ME.role === 'teacher' ? 'teacher' : ME.role === 'student' ? 'student' : (portalView || 'student');
  const sw = both ? `<div class="seg" role="group" aria-label="Choose view"><button data-act="portalView" data-view="student" aria-pressed="${view === 'student'}">Student view</button><button data-act="portalView" data-view="teacher" aria-pressed="${view === 'teacher'}">Teacher view</button></div>` : '';
  setHTML(root, view === 'teacher' ? teacherDash(sw) : studentDash(sw));
}

/* ---- STUDENT DASHBOARD ---- */
function studentDash(sw) {
  const st = subjStudent(), email = st.email, enr = (DB.enroll[email] || []).map(id => byId(DB.courses, id)).filter(Boolean);
  const asg = DB.assignments.filter(a => enr.some(c => c.id === a.courseId)), subs = DB.submissions.filter(s => s.email === email);
  const exams = DB.exams.filter(e => enr.some(c => c.id === e.courseId)), res = DB.results.filter(r => r.email === email).sort((a, b) => b.date.localeCompare(a.date));
  const att = st.id ? attendanceOf(st.id) : { rec: [], pct: null }, avgProg = enr.length ? Math.round(enr.reduce((s, c) => s + progressPct(email, c.id), 0) / enr.length) : 0;
  const avgScore = res.length ? Math.round(res.reduce((s, r) => s + r.pct, 0) / res.length) : null, pending = asg.filter(a => !subs.find(s => s.assignId === a.id)).length;
  const bd = { mcq: [0, 0], tf: [0, 0], short: [0, 0] }; res.forEach(r => Object.keys(bd).forEach(k => { if (r.breakdown && r.breakdown[k]) { bd[k][0] += r.breakdown[k][0]; bd[k][1] += r.breakdown[k][1]; } }));
  const lab = { mcq: 'Multiple choice', tf: 'True / false', short: 'Short answer' };
  const mats = DB.materials.filter(m => enr.some(c => c.id === m.courseId)), acts = DB.activity.filter(a => a.who === email).slice(0, 6), certs = enr.filter(c => progressPct(email, c.id) === 100);
  const asgRow = a => { const s = subs.find(x => x.assignId === a.id), od = !s && a.due < today(); const stt = s ? (s.grade != null ? `<span class="badge ok">Graded ${s.grade}/${a.points}</span>` : '<span class="badge warn">Submitted</span>') : od ? '<span class="badge bad">Overdue</span>' : '<span class="badge">To do</span>'; return `<li><div class="grow"><b>${esc(a.title)}</b><small>${esc((byId(DB.courses, a.courseId) || {}).title || '')} · due ${niceDate(a.due)}${s && s.feedback ? ' · ' + esc(s.feedback) : ''}</small></div>${stt}<button class="btn btn-ghost btn-sm" data-act="submitAssignment" data-id="${a.id}" data-email="${esc(email)}">${s ? 'Resubmit' : 'Submit'}</button></li>`; };
  return `<div class="dash-head"><img data-img="${esc(st.img || 'stu-1')}" alt=""><div class="grow"><h2>${esc(st.name)}</h2><small>${st.grade ? 'Grade ' + esc(st.grade) + st.section + ' · ' : ''}${esc(email)}</small></div>${sw}<button class="btn btn-gold btn-sm" data-act="reportCard" data-id="${esc(st.id)}">${ico('file')} Report card</button></div>
  <div class="stat-grid"><div class="card stat-card"><small>Enrolled courses</small><b>${enr.length}</b></div><div class="card stat-card"><small>Average progress</small><b>${avgProg}%</b></div><div class="card stat-card"><small>Assignments to do</small><b>${pending}</b></div><div class="card stat-card"><small>Attendance</small><b>${att.pct == null ? '–' : att.pct + '%'}</b></div><div class="card stat-card"><small>Average exam score</small><b>${avgScore == null ? '–' : avgScore + '%'}</b></div></div>
  <div class="dash-grid">
  <section class="card panel w8"><h3>My courses <a class="link-more" href="#courses">Browse more →</a></h3>${enr.length ? `<ul class="list">${enr.map(c => `<li><div class="grow"><b>${esc(c.title)}</b><small>${esc(teacherName(c.teacher))}</small><div class="progress" style="margin-top:6px"><i style="width:${progressPct(email, c.id)}%"></i></div></div><span>${progressPct(email, c.id)}%</span><button class="btn btn-primary btn-sm" data-act="courseDetail" data-id="${c.id}">Continue</button></li>`).join('')}</ul>` : '<div class="empty">You are not enrolled yet. <a href="#courses">Find a course</a>.</div>'}</section>
  <section class="card panel w4"><h3>Notifications</h3>${myNotifs().length ? `<ul class="list">${myNotifs().slice(0, 5).map(n => `<li><div class="grow">${esc(n.text)}<small>${niceDate(n.date)}</small></div></li>`).join('')}</ul>` : '<div class="empty">No notifications.</div>'}</section>
  <section class="card panel w8"><h3>Assignments</h3>${asg.length ? `<ul class="list">${asg.map(asgRow).join('')}</ul>` : '<div class="empty">No assignments for your courses.</div>'}</section>
  <section class="card panel w4"><h3>Upcoming examinations</h3>${exams.length ? `<ul class="list">${exams.map(e => { const last = res.find(r => r.examId === e.id); return `<li><div class="grow"><b>${esc(e.title)}</b><small>${e.questions.length} questions · ${e.minutes} min${last ? ' · last ' + last.pct + '%' : ''}</small></div><button class="btn btn-primary btn-sm" data-act="takeExam" data-id="${e.id}">${last ? 'Retake' : 'Start'}</button></li>`; }).join('')}</ul>` : '<div class="empty">No exams yet.</div>'}</section>
  <section class="card panel"><h3>Academic performance</h3>${res.length ? barChart(res.slice(0, 6).reverse().map(r => ({ l: examTitle(r.examId).split(':')[0], v: r.pct })), { max: 100, unit: '%', label: 'Exam scores' }) : '<div class="empty">Take an exam to see your results.</div>'}</section>
  <section class="card panel"><h3>Performance analysis</h3>${Object.keys(bd).some(k => bd[k][1]) ? Object.keys(bd).map(k => { const p = bd[k][1] ? Math.round(bd[k][0] / bd[k][1] * 100) : 0; return `<p style="margin:0 0 10px"><b>${lab[k]}</b> <span class="muted">${p}%</span></p><div class="progress" style="margin-bottom:12px"><i style="width:${p}%"></i></div>`; }).join('') + `<p class="muted">${avgScore >= 80 ? 'Excellent work. Keep challenging yourself.' : avgScore >= 60 ? 'Good progress. Review the question types with the lowest scores.' : 'Revise the lessons and retake the quizzes to improve.'}</p>` : '<div class="empty">No data yet.</div>'}</section>
  <section class="card panel"><h3>Attendance ${att.pct == null ? '' : `<span class="badge">${att.pct}%</span>`}</h3>${att.rec.length ? `<div class="att-row">${att.rec.slice(-14).map(r => `<span class="att ${r.s}" title="${niceDate(r.d)}">${r.s}</span>`).join('')}</div><p class="muted" style="margin-top:8px">P present · L late · A absent (last ${Math.min(14, att.rec.length)} days)</p>` : '<div class="empty">No attendance recorded yet.</div>'}</section>
  <section class="card panel"><h3>Downloadable learning materials</h3>${mats.length ? `<ul class="list">${mats.map(m => `<li><div class="grow"><b>${esc(m.title)}</b><small>${esc(m.type)}</small></div><button class="btn btn-ghost btn-sm" data-act="downloadMaterial" data-id="${m.id}">${ico('download')}</button></li>`).join('')}</ul>` : '<div class="empty">Enroll in a course to see its materials.</div>'}</section>
  <section class="card panel"><h3>Recent learning activity</h3>${acts.length ? `<ul class="list">${acts.map(a => `<li><div class="grow">${esc(a.text)}<small>${niceDate(a.date)}</small></div></li>`).join('')}</ul>` : '<div class="empty">Your activity will appear here.</div>'}</section>
  <section class="card panel"><h3>Certificates</h3>${certs.length ? `<ul class="list">${certs.map(c => `<li><div class="grow"><b>${esc(c.title)}</b></div><button class="btn btn-gold btn-sm" data-act="certificate" data-id="${c.id}">${ico('award')} View</button></li>`).join('')}</ul>` : '<div class="empty">Finish all lessons in a course to earn a certificate.</div>'}</section></div>`;
}

/* ---- TEACHER DASHBOARD ---- */
function teacherDash(sw) {
  const th = subjTeacher(), all = ME.role !== 'teacher', cs = all ? DB.courses : DB.courses.filter(c => c.teacher === th.id), ids = cs.map(c => c.id);
  const studs = DB.students.filter(s => (DB.enroll[s.email] || []).some(id => ids.includes(id))), asg = DB.assignments.filter(a => ids.includes(a.courseId));
  const subs = DB.submissions.filter(s => asg.some(a => a.id === s.assignId)), unmarked = subs.filter(s => s.grade == null);
  const exams = DB.exams.filter(e => ids.includes(e.courseId)), res = DB.results.filter(r => exams.some(e => e.id === r.examId));
  const mine = DB.materials.filter(m => ids.includes(m.courseId));
  const perf = studs.map(s => { const r = DB.results.filter(x => x.email === s.email && exams.some(e => e.id === x.examId)); return { s, avg: r.length ? Math.round(r.reduce((a, b) => a + b.pct, 0) / r.length) : null, att: attendanceOf(s.id).pct, graded: DB.submissions.filter(x => x.email === s.email && x.grade != null).length }; });
  const examAvg = exams.map(e => { const r = res.filter(x => x.examId === e.id); return { l: e.title.split(':')[0], v: r.length ? Math.round(r.reduce((a, b) => a + b.pct, 0) / r.length) : 0 }; });
  return `<div class="dash-head"><img data-img="${esc(th.img)}" alt=""><div class="grow"><h2>${esc(all ? 'Teacher tools (all courses)' : th.name)}</h2><small>${esc(th.subject)} · ${esc(th.email)}</small></div>${sw}</div>
  <div class="stat-grid"><div class="card stat-card"><small>Courses</small><b>${cs.length}</b></div><div class="card stat-card"><small>Students</small><b>${studs.length}</b></div><div class="card stat-card"><small>Submissions to mark</small><b>${unmarked.length}</b></div><div class="card stat-card"><small>Exam attempts</small><b>${res.length}</b></div></div>
  <div class="card pad" style="margin-bottom:18px"><h3>Quick actions</h3><div class="hero-cta" style="margin-top:6px"><button class="btn btn-primary btn-sm" data-act="uploadMaterial">${ico('upload')} Upload study material</button><button class="btn btn-primary btn-sm" data-act="createAssignment">${ico('pen')} Create assignment</button><button class="btn btn-primary btn-sm" data-act="examBuilder">${ico('check')} Create quiz / exam</button><button class="btn btn-primary btn-sm" data-act="attendanceModal">${ico('clock')} Mark attendance</button><button class="btn btn-gold btn-sm" data-act="entityAdd" data-ent="news">${ico('bell')} Publish announcement</button></div></div>
  <div class="dash-grid">
  <section class="card panel w8"><h3>My courses</h3><ul class="list">${cs.map(c => `<li><div class="grow"><b>${esc(c.title)}</b><small>${DB.students.filter(s => (DB.enroll[s.email] || []).includes(c.id)).length} students · ${c.lessons.length} lessons</small></div><button class="btn btn-ghost btn-sm" data-act="courseDetail" data-id="${c.id}">Open</button></li>`).join('') || '<li class="empty">No courses assigned.</li>'}</ul></section>
  <section class="card panel w4"><h3>Exams &amp; quizzes</h3>${exams.length ? `<ul class="list">${exams.map(e => `<li><div class="grow"><b>${esc(e.title)}</b><small>${e.questions.length} questions</small></div><button class="btn btn-ghost btn-sm" data-act="examBuilder" data-id="${e.id}">${ico('edit')}</button></li>`).join('')}</ul>` : '<div class="empty">None yet.</div>'}</section>
  <section class="card panel w12"><h3>Review student submissions</h3>${subs.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Student</th><th>Assignment</th><th>Submitted</th><th>Work</th><th>Grade</th><th>Feedback</th><th></th></tr></thead><tbody>${subs.map(s => { const a = byId(DB.assignments, s.assignId), stu = studentByEmail(s.email); return `<tr><td>${esc(stu ? stu.name : s.email)}</td><td>${esc(a.title)}</td><td>${niceDate(s.date)}</td><td>${esc(s.text || '')}${s.file ? `<br><small class="muted">${ico('file')} ${esc(s.file)}</small>` : ''}</td><td><input id="g_${s.id}" type="number" min="0" max="${a.points}" value="${s.grade ?? ''}" style="width:70px" aria-label="Grade out of ${a.points}"> / ${a.points}</td><td><input id="f_${s.id}" value="${esc(s.feedback || '')}" aria-label="Feedback"></td><td class="act"><button class="btn btn-primary btn-sm" data-act="gradeSub" data-id="${s.id}">Save</button></td></tr>`; }).join('')}</tbody></table></div>` : '<div class="empty">No submissions yet.</div>'}</section>
  <section class="card panel w8"><h3>Monitor academic performance</h3>${perf.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Student</th><th>Avg exam score</th><th>Attendance</th><th>Graded work</th><th></th></tr></thead><tbody>${perf.map(p => `<tr><td>${esc(p.s.name)}</td><td>${p.avg == null ? '–' : p.avg + '%'}</td><td>${p.att == null ? '–' : p.att + '%'}</td><td>${p.graded}</td><td class="act"><button class="btn btn-ghost btn-sm" data-act="reportCard" data-id="${p.s.id}">Report card</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No students enrolled.</div>'}</section>
  <section class="card panel w4"><h3>Class average by exam</h3>${examAvg.length ? barChart(examAvg, { max: 100, unit: '%', h: 200, label: 'Class average by exam' }) : '<div class="empty">No exams.</div>'}</section>
  <section class="card panel w12"><h3>Study materials</h3>${mine.length ? `<ul class="list">${mine.map(m => `<li><div class="grow"><b>${esc(m.title)}</b><small>${esc((byId(DB.courses, m.courseId) || {}).title || '')} · ${esc(m.fileName)} · ${niceDate(m.date)}</small></div><button class="btn btn-ghost btn-sm" data-act="downloadMaterial" data-id="${m.id}">${ico('download')}</button></li>`).join('')}</ul>` : '<div class="empty">Upload your first material.</div>'}</section></div>`;
}

/* ---- materials ---- */
function courseOptions(selected) { const cs = ME && ME.role === 'teacher' ? DB.courses.filter(c => c.teacher === subjTeacher().id) : DB.courses; return cs.map(c => `<option value="${c.id}" ${c.id === selected ? 'selected' : ''}>${esc(c.title)}</option>`).join(''); }
function uploadMaterial() {
  openModal(`<h2 id="modalTitle">Upload study material</h2><form class="form" data-form="material" novalidate><label for="muCourse">Course</label><select id="muCourse" name="courseId">${courseOptions()}</select><label for="muTitle">Title</label><input id="muTitle" name="title" required>
  <label for="muFile">File</label><input id="muFile" name="file" type="file"><p class="muted">Demo storage keeps files up to 400 KB in this browser. Larger files save only their details.</p><p class="err" role="alert" hidden></p><button class="btn btn-primary" type="submit">Upload</button></form>`, 'narrow');
}
function downloadMaterial(id) {
  const m = byId(DB.materials, id); if (!m) return;
  if (m.data) { const mime = m.data.slice(5, m.data.indexOf(';')) || 'application/octet-stream'; saveBlob(new Blob([dataUriBytes(m.data)], { type: mime }), m.fileName); return toast('Downloaded ' + m.fileName, 'ok'); }
  downloadPdf(m.title, ['Course material: ' + ((byId(DB.courses, m.courseId) || {}).title || ''), '', 'SAMPLE FILE generated in your browser.', 'The original upload was not stored in this demo. In production files are kept in protected storage.'], slug(m.title) + '.pdf');
}

/* ---- assignments ---- */
function submitAssignment(id) {
  if (!ME) return requireLogin(); const a = byId(DB.assignments, id); if (!a) return; const email = subjStudent().email, prev = DB.submissions.find(s => s.assignId === id && s.email === email);
  openModal(`<h2 id="modalTitle">${esc(a.title)}</h2><p class="muted">Due ${niceDate(a.due)} · ${a.points} points</p><p>${esc(a.desc)}</p><form class="form" data-form="submission" data-id="${id}" data-email="${esc(email)}" novalidate><label for="sbText">Your answer</label><textarea id="sbText" name="text" rows="5">${esc(prev ? prev.text : '')}</textarea><label for="sbFile">Attach a file (name is saved)</label><input id="sbFile" name="file" type="file"><p class="err" role="alert" hidden></p><button class="btn btn-primary" type="submit">${prev ? 'Resubmit' : 'Submit'} assignment</button></form>`, 'narrow');
}
function createAssignment() {
  openModal(`<h2 id="modalTitle">Create assignment</h2><form class="form" data-form="assignment" novalidate><label for="asCourse">Course</label><select id="asCourse" name="courseId">${courseOptions()}</select><label for="asTitle">Title</label><input id="asTitle" name="title" required><label for="asDue">Due date</label><input id="asDue" name="due" type="date" value="${daysFromNow(7)}" required><label for="asPts">Points</label><input id="asPts" name="points" type="number" min="1" value="20"><label for="asDesc">Instructions</label><textarea id="asDesc" name="desc" rows="3"></textarea><p class="err" role="alert" hidden></p><button class="btn btn-primary" type="submit">Publish assignment</button></form>`, 'narrow');
}
function gradeSub(id) {
  const s = byId(DB.submissions, id), a = s && byId(DB.assignments, s.assignId); if (!s) return; const g = $('#g_' + id).value, f = $('#f_' + id).value.trim();
  if (g === '' || isNaN(+g) || +g < 0 || +g > a.points) return toast(`Enter a grade between 0 and ${a.points}.`, 'warn');
  s.grade = +g; s.feedback = f; dbSave('submissions'); notify(`Your work “${a.title}” was graded: ${g}/${a.points}.`, s.email); logActivity(`Graded ${a.title}`); toast('Grade saved and student notified.', 'ok'); refreshCurrent(true);
}

/* ---- attendance ---- */
function attendanceModal(date) {
  date = date || today(); const rec = DB.attendance[date] || {};
  const list = ME && ME.role === 'teacher' ? DB.students.filter(s => (DB.enroll[s.email] || []).some(id => DB.courses.some(c => c.id === id && c.teacher === subjTeacher().id))) : DB.students;
  openModal(`<h2 id="modalTitle">Attendance</h2><div class="admin-row"><div><label for="attDate">Date</label><input id="attDate" type="date" value="${date}" data-change="attDate"></div><div><button class="btn btn-ghost btn-sm" data-act="attAll">Mark everyone present</button></div></div>
  <form data-form="attendance" data-date="${date}"><div class="table-wrap" style="margin-top:12px"><table class="tbl"><thead><tr><th>Student</th><th>Present</th><th>Late</th><th>Absent</th></tr></thead><tbody>${list.map(s => `<tr><td>${esc(s.name)}</td>${['P', 'L', 'A'].map(v => `<td><input type="radio" name="att_${s.id}" value="${v}" ${(rec[s.id] || 'P') === v ? 'checked' : ''} aria-label="${v} for ${esc(s.name)}"></td>`).join('')}</tr>`).join('') || '<tr><td colspan="4">No students.</td></tr>'}</tbody></table></div><div class="modal-actions"><button class="btn btn-primary" type="submit">Save attendance</button></div></form>`, 'wide');
}

/* ---- report card ---- */
function reportData(sid) {
  const st = byId(DB.students, sid); if (!st) return null; const grades = DB.grades.filter(g => g.studentId === sid), res = DB.results.filter(r => r.email === st.email), att = attendanceOf(sid);
  const rows = grades.map(g => ({ k: g.subject + ' (' + g.term + ')', v: g.score })).concat(res.map(r => ({ k: examTitle(r.examId), v: r.pct })));
  const avg = rows.length ? Math.round(rows.reduce((s, r) => s + r.v, 0) / rows.length) : null; return { st, rows, avg, att, remark: avg == null ? 'No marks recorded yet.' : avg >= 85 ? 'Excellent' : avg >= 70 ? 'Very good' : avg >= 50 ? 'Satisfactory' : 'Needs improvement' };
}
function reportCard(sid) {
  const d = reportData(sid || (subjStudent() || {}).id); if (!d) return toast('No student record found for this account.', 'warn');
  openModal(`<p class="eyebrow">Strivers Academy · Report card</p><h2 id="modalTitle">${esc(d.st.name)}</h2><p class="muted">Grade ${esc(d.st.grade)}${esc(d.st.section)} · ${esc(d.st.email)}</p>
  <div class="table-wrap"><table class="tbl"><thead><tr><th>Subject / assessment</th><th>Score</th></tr></thead><tbody>${d.rows.map(r => `<tr><td>${esc(r.k)}</td><td>${r.v}%</td></tr>`).join('') || '<tr><td colspan="2">No marks recorded.</td></tr>'}</tbody></table></div>
  <p style="margin-top:12px"><b>Average:</b> ${d.avg == null ? '–' : d.avg + '%'} · <b>Attendance:</b> ${d.att.pct == null ? '–' : d.att.pct + '%'} · <b>Remark:</b> ${d.remark}</p><p class="muted">Demo data: not an official record.</p>
  <div class="modal-actions"><button class="btn btn-gold" data-act="reportPdf" data-id="${d.st.id}">${ico('download')} Download PDF</button><button class="btn btn-ghost" data-act="closeModal">Close</button></div>`, 'narrow');
}
function reportPdf(sid) { const d = reportData(sid); if (!d) return; downloadPdf('Report card: ' + d.st.name, [`Grade ${d.st.grade}${d.st.section}`, '', ...d.rows.map(r => `${r.k}: ${r.v}%`), '', `Average: ${d.avg == null ? '-' : d.avg + '%'}`, `Attendance: ${d.att.pct == null ? '-' : d.att.pct + '%'}`, `Remark: ${d.remark}`, '', 'Demo data, not an official record.'], 'report-card-' + slug(d.st.name) + '.pdf'); }

/* ---- ONLINE EXAMS: timed, auto-marked ---- */
let EXAM = null;
function stopExam() { if (EXAM && EXAM.timer) clearInterval(EXAM.timer); EXAM = null; }
function takeExam(id) {
  if (!ME) return requireLogin('Log in to take an exam.'); const e = byId(DB.exams, id); if (!e) return; if (!e.questions.length) return toast('This exam has no questions yet.', 'warn');
  stopExam();
  const qHtml = e.questions.map((q, i) => `<div class="exam-q"><h4>${i + 1}. ${esc(q.q)} <small class="muted">(${q.type === 'mcq' ? 'multiple choice' : q.type === 'tf' ? 'true / false' : 'short answer'})</small></h4>` +
    (q.type === 'mcq' ? q.opts.map((o, k) => `<label><input type="radio" name="q_${q.id}" value="${k}"> ${esc(o)}</label>`).join('') : q.type === 'tf' ? `<label><input type="radio" name="q_${q.id}" value="true"> True</label><label><input type="radio" name="q_${q.id}" value="false"> False</label>` : `<input name="q_${q.id}" autocomplete="off" aria-label="Your answer">`) + '</div>').join('');
  openModal(`<h2 id="modalTitle">${esc(e.title)}</h2><div class="timer" id="examTimer"><span>Time left</span><b id="examClock">--:--</b></div><form data-form="exam" data-id="${id}" novalidate>${qHtml}<div class="modal-actions"><button class="btn btn-gold" type="submit">Submit exam</button><button class="btn btn-ghost" type="button" data-act="closeModal">Cancel</button></div></form>`, 'wide');
  EXAM = { id, end: Date.now() + e.minutes * 60000 };
  const tick = () => { if (!EXAM) return; const left = Math.max(0, EXAM.end - Date.now()), m = Math.floor(left / 60000), s = Math.floor(left % 60000 / 1000); const c = $('#examClock'); if (c) c.textContent = String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0'); const tm = $('#examTimer'); if (tm) tm.classList.toggle('low', left < 60000); if (left <= 0) { const f = $('form[data-form="exam"]'); if (f) { toast('Time is up. Your exam was submitted.', 'warn'); submitExam(f); } } };
  tick(); EXAM.timer = setInterval(tick, 1000);
}
function submitExam(form) {
  const e = byId(DB.exams, form.dataset.id); if (!e) return; stopExam(); const fd = new FormData(form), bd = { mcq: [0, 0], tf: [0, 0], short: [0, 0] }; let score = 0; const review = [];
  e.questions.forEach(q => {
    const v = fd.get('q_' + q.id); let ok = false, shown = '';
    if (q.type === 'mcq') { ok = v !== null && +v === q.ans; shown = q.opts[q.ans]; } else if (q.type === 'tf') { ok = v !== null && (v === 'true') === q.ans; shown = q.ans ? 'True' : 'False'; }
    else { const a = String(v || '').toLowerCase().trim(); ok = !!a && q.ans.some(k => a.includes(String(k).toLowerCase().trim())); shown = q.ans.join(' / '); }
    bd[q.type][1]++; if (ok) { bd[q.type][0]++; score++; } review.push({ q, ok, shown, given: v });
  });
  const total = e.questions.length, pct = Math.round(score / total * 100), email = ME.role === 'student' ? ME.email : ME.email;
  DB.results.unshift({ id: uid('r'), email, examId: e.id, score, total, pct, date: today(), breakdown: bd }); dbSave('results'); logActivity(`Completed ${e.title}: ${pct}%`); notify(`Exam result: ${e.title} ${pct}%`, ME.email);
  const lab = { mcq: 'Multiple choice', tf: 'True / false', short: 'Short answer' };
  openModal(`<div style="text-align:center"><div class="score-ring" style="--p:${pct}%"><span>${pct}%</span></div><h2 id="modalTitle">${score} / ${total} correct</h2><p class="muted">${pct >= 80 ? 'Excellent work!' : pct >= 50 ? 'Good effort. Review the answers below.' : 'Keep practising. Review the answers and try again.'}</p></div>
  <h4>Performance analysis</h4>${Object.keys(bd).filter(k => bd[k][1]).map(k => { const p = Math.round(bd[k][0] / bd[k][1] * 100); return `<p style="margin:0 0 4px"><b>${lab[k]}</b> <span class="muted">${bd[k][0]}/${bd[k][1]}</span></p><div class="progress" style="margin-bottom:10px"><i style="width:${p}%"></i></div>`; }).join('')}
  <h4>Answer review</h4>${review.map((r, i) => `<div class="lesson ${r.ok ? 'done' : ''}"><div class="grow"><b>${i + 1}. ${esc(r.q.q)}</b><br><small>${r.ok ? '✓ Correct' : '✗ Correct answer: ' + esc(r.shown)}</small></div></div>`).join('')}
  <p class="muted">Short answers are marked automatically by keyword, so a teacher can review them.</p><div class="modal-actions"><button class="btn btn-primary" data-act="takeExam" data-id="${e.id}">Retake</button><button class="btn btn-ghost" data-act="closeModal">Close</button></div>`, 'wide');
  refreshCurrent(true);
}

/* ---- exam builder (teachers / admin) ---- */
function qBlock(type, q = {}) {
  const id = q.id || uid('q'), n = uid('c');
  const head = `<div class="exam-q qb" data-type="${type}" data-qid="${id}"><div class="admin-row"><div style="flex:3"><label>${type === 'mcq' ? 'Multiple-choice question' : type === 'tf' ? 'True / false question' : 'Short-answer question'}</label><input class="qp" value="${esc(q.q || '')}" placeholder="Type the question"></div><button type="button" class="btn btn-ghost btn-sm" data-act="removeQ" aria-label="Remove question">${ico('trash')}</button></div>`;
  if (type === 'mcq') return head + [0, 1, 2, 3].map(i => `<div class="admin-row" style="margin-top:6px"><label class="check-inline" style="flex:0 0 auto"><input type="radio" name="${n}" class="qc" value="${i}" ${(q.ans ?? 0) === i ? 'checked' : ''} aria-label="Correct option ${i + 1}"></label><input class="qo" value="${esc((q.opts || [])[i] || '')}" placeholder="Option ${i + 1}"></div>`).join('') + '<small class="muted">Select the radio button beside the correct option.</small></div>';
  if (type === 'tf') return head + `<label>Correct answer</label><select class="qt"><option value="true" ${q.ans !== false ? 'selected' : ''}>True</option><option value="false" ${q.ans === false ? 'selected' : ''}>False</option></select></div>`;
  return head + `<label>Accepted keywords (comma separated)</label><input class="qk" value="${esc((q.ans || []).join(', '))}" placeholder="e.g. hypotenuse"></div>`;
}
function examBuilder(id) {
  const e = id ? byId(DB.exams, id) : null;
  openModal(`<h2 id="modalTitle">${e ? 'Edit' : 'Create'} quiz / examination</h2><form class="form" data-form="examBuild" data-id="${id || ''}" novalidate><label for="ebTitle">Title</label><input id="ebTitle" name="title" value="${esc(e ? e.title : '')}" required><label for="ebCourse">Course</label><select id="ebCourse" name="courseId">${courseOptions(e && e.courseId)}</select><label for="ebMin">Time limit (minutes)</label><input id="ebMin" name="minutes" type="number" min="1" max="240" value="${e ? e.minutes : 10}">
  <div id="qList" style="margin-top:12px">${e ? e.questions.map(q => qBlock(q.type, q)).join('') : qBlock('mcq')}</div><div class="hero-cta" style="margin:8px 0"><button type="button" class="btn btn-ghost btn-sm" data-act="addQ" data-type="mcq">+ Multiple choice</button><button type="button" class="btn btn-ghost btn-sm" data-act="addQ" data-type="tf">+ True / false</button><button type="button" class="btn btn-ghost btn-sm" data-act="addQ" data-type="short">+ Short answer</button></div><p class="err" role="alert" hidden></p><div class="modal-actions"><button class="btn btn-primary" type="submit">Save exam</button>${e ? `<button class="btn btn-danger" type="button" data-act="entityDelete" data-ent="exams" data-id="${e.id}">Delete</button>` : ''}</div></form>`, 'wide');
}
function readExamForm(form) {
  const qs = []; let err = '';
  $$('.qb', form).forEach((b, i) => {
    const type = b.dataset.type, q = $('.qp', b).value.trim(); if (!q) { err = `Question ${i + 1} has no text.`; return; }
    if (type === 'mcq') { const opts = $$('.qo', b).map(x => x.value.trim()), ans = +(($('.qc:checked', b) || {}).value || 0); if (opts.filter(Boolean).length < 2 || !opts[ans]) { err = `Question ${i + 1} needs at least two options and a filled correct option.`; return; } qs.push({ id: b.dataset.qid, type, q, opts, ans }); }
    else if (type === 'tf') qs.push({ id: b.dataset.qid, type, q, ans: $('.qt', b).value === 'true' });
    else { const kw = $('.qk', b).value.split(',').map(x => x.trim()).filter(Boolean); if (!kw.length) { err = `Question ${i + 1} needs at least one keyword.`; return; } qs.push({ id: b.dataset.qid, type, q, ans: kw }); }
  });
  if (!err && !qs.length) err = 'Add at least one question.'; return { qs, err };
}

/* ---------------------------------------------------------------------
   09  DIRECTOR DASHBOARD, ADMINISTRATION DASHBOARD AND GENERIC CRUD
   --------------------------------------------------------------------- */
const liveOrders = () => DB.orders.filter(o => o.status !== 'Cancelled');
const revenueOf = () => DB.orders.filter(o => o.verified && o.status !== 'Cancelled').reduce((s, o) => s + num(o.total), 0);
function monthlySales(n = 6) {
  const out = [], now = new Date();
  for (let i = n - 1; i >= 0; i--) { const d = new Date(now.getFullYear(), now.getMonth() - i, 1), key = d.toISOString().slice(0, 7); out.push({ key, l: d.toLocaleString('en-GB', { month: 'short' }), v: liveOrders().filter(o => String(o.date).slice(0, 7) === key).reduce((s, o) => s + num(o.total), 0) }); }
  return out;
}
function orderStatusParts() { return ORDER_STATUS.map(s => ({ l: s, v: DB.orders.filter(o => o.status === s).length })).filter(p => p.v); }

function renderDirector() {
  const root = $('#directorRoot');
  if (!ME) return setHTML(root, gate("Director's dashboard", 'Log in with a director or administrator account.'));
  if (!can('director.view')) return setHTML(root, `<div class="card login-gate"><h2>Access restricted</h2><p class="muted">Your role (${esc(ME.role)}) cannot open the Director's dashboard. An administrator can change this under Admin → Users &amp; permissions.</p></div>`);
  const ms = monthlySales(), byCourse = DB.courses.map(c => ({ l: c.title.split(' ')[0], v: DB.students.filter(s => (DB.enroll[s.email] || []).includes(c.id)).length }));
  const byGrade = ['9', '10', '11', '12'].map(g => ({ l: 'Gr ' + g, v: DB.students.filter(s => s.grade === g).length }));
  const top = DB.results.slice().sort((a, b) => b.pct - a.pct).slice(0, 4), digital = DB.products.filter(p => p.digital);
  setHTML(root, `<div class="section-head" style="margin-bottom:14px"><h2>Platform overview</h2><span class="badge demo">Includes demo data</span></div>
  <div class="stat-grid"><div class="card stat-card"><small>Total students</small><b>${DB.students.length}</b></div><div class="card stat-card"><small>Total teachers</small><b>${DB.teachers.length}</b></div><div class="card stat-card"><small>Available courses</small><b>${DB.courses.length}</b></div><div class="card stat-card"><small>Digital products</small><b>${digital.length}</b><span class="sub">of ${DB.products.length} products</span></div><div class="card stat-card"><small>Orders</small><b>${DB.orders.length}</b><span class="sub">${liveOrders().length} active</span></div><div class="card stat-card"><small>Verified sales</small><b>${etb(revenueOf())}</b></div><div class="card stat-card"><small>Library items</small><b>${DB.library.length}</b></div><div class="card stat-card"><small>Images</small><b>${IMGS.length}</b></div></div>
  <div class="dash-grid">
  <section class="card panel"><h3>Enrollment by course</h3>${barChart(byCourse, { label: 'Enrollment by course' })}</section>
  <section class="card panel"><h3>Sales by month (ETB)</h3>${lineChart(ms.map(m => m.v), ms.map(m => m.l), { label: 'Sales by month' })}</section>
  <section class="card panel w4"><h3>Orders by status</h3>${orderStatusParts().length ? donut(orderStatusParts(), String(DB.orders.length)) : '<div class="empty">No orders.</div>'}</section>
  <section class="card panel w4"><h3>Students by grade</h3>${barChart(byGrade, { h: 190, label: 'Students by grade' })}</section>
  <section class="card panel w4"><h3>Student achievements</h3><ul class="list">${top.map(r => `<li><div class="grow"><b>${esc((studentByEmail(r.email) || { name: r.email }).name)}</b><small>${esc(examTitle(r.examId))}</small></div><span class="badge ok">${r.pct}%</span></li>`).join('') || '<li class="empty">No results yet.</li>'}${sortedNews().filter(n => n.type === 'Student Achievements').slice(0, 1).map(n => `<li><div class="grow"><b>${esc(n.title)}</b><small>${niceDate(n.date)}</small></div></li>`).join('')}</ul></section>
  <section class="card panel"><h3>Academic activities</h3><ul class="list">${DB.activity.slice(0, 6).map(a => `<li><div class="grow">${esc(a.text)}<small>${esc(a.who)} · ${niceDate(a.date)}</small></div></li>`).join('')}</ul></section>
  <section class="card panel"><h3>Marketplace activity</h3><ul class="list">${DB.orders.slice(0, 6).map(o => `<li><div class="grow"><b>${o.id}</b> · ${esc(o.name)}<small>${o.items.map(i => esc(i.name)).join(', ')}</small></div><span>${etb(o.total)}</span>${statusBadge(o.status)}</li>`).join('') || '<li class="empty">No orders.</li>'}</ul></section>
  <section class="card panel"><h3>Latest projects <a class="link-more" href="#projects">All →</a></h3><ul class="list">${DB.projects.slice(0, 4).map(p => `<li><img class="t" data-img="${esc(p.img)}" alt="" style="width:56px;height:38px;object-fit:cover;border-radius:6px"><div class="grow"><b>${esc(p.title)}</b><small>${esc(p.cat)}</small></div><button class="btn btn-ghost btn-sm" data-act="projectDetail" data-id="${p.id}">View</button></li>`).join('')}</ul></section>
  <section class="card panel"><h3>Important announcements <a class="link-more" href="#news">All →</a></h3><ul class="list">${sortedNews().slice(0, 4).map(n => `<li><div class="grow"><b>${esc(n.title)}</b><small>${esc(n.type)} · ${niceDate(n.date)}</small></div></li>`).join('')}</ul></section>
  <section class="card panel w12"><h3>Platform development highlights</h3><div class="grid g3">${[['cap', 'Learning management system', 'Dashboards, courses, assignments, timed exams, attendance, report cards and certificates.'], ['store', 'Online store in ETB', 'Products, cart, checkout and orders, with a payment adapter ready for Telebirr and CBE Birr.'], ['image', 'Central image library', `${IMGS.length} images with copy, download and one-click ZIP export.`], ['file', 'Digital library', `${DB.library.length} resources with search, preview and download.`], ['code', 'Creative portfolio', `${DB.projects.length} projects showing student and teacher innovation.`], ['shield', 'Ready for a backend', 'Schema, security plan and role permissions are prepared for real deployment.']].map(([i, h, d]) => `<div class="card feature" style="box-shadow:none"><span>${ico(i)}</span><h3>${h}</h3><p>${d}</p></div>`).join('')}</div></section></div>`);
}

/* ---------- generic CRUD configuration ---------- */
const optT = () => DB.teachers.map(t => [t.id, t.name]), optC = () => DB.courses.map(c => [c.id, c.title]), optS = () => DB.students.map(s => [s.id, s.name]);
const ENT = {
  students: { label: 'Student', cols: [['img', ''], ['name', 'Name'], ['grade', 'Grade'], ['section', 'Section'], ['email', 'Email']], fields: [{ k: 'name', l: 'Full name', req: 1 }, { k: 'grade', l: 'Grade', type: 'select', opts: ['9', '10', '11', '12'] }, { k: 'section', l: 'Section', type: 'select', opts: ['A', 'B', 'C'] }, { k: 'email', l: 'Email', type: 'email', req: 1 }, { k: 'img', l: 'Photo', type: 'image', cat: 'students' }], defaults: { img: 'stu-1', grade: '9', section: 'A' } },
  teachers: { label: 'Teacher', cols: [['img', ''], ['name', 'Name'], ['subject', 'Subject'], ['email', 'Email']], fields: [{ k: 'name', l: 'Full name', req: 1 }, { k: 'subject', l: 'Subject', req: 1 }, { k: 'email', l: 'Email', type: 'email', req: 1 }, { k: 'img', l: 'Photo', type: 'image', cat: 'teachers' }, { k: 'bio', l: 'Short biography', type: 'textarea' }], defaults: { img: 'tea-1' } },
  classes: { label: 'Class', cols: [['name', 'Class'], ['grade', 'Grade'], ['section', 'Section'], ['teacher', 'Class teacher'], ['room', 'Room']], fields: [{ k: 'name', l: 'Class name', req: 1 }, { k: 'grade', l: 'Grade' }, { k: 'section', l: 'Section' }, { k: 'teacher', l: 'Class teacher', type: 'select', opts: optT }, { k: 'room', l: 'Room' }] },
  subjects: { label: 'Subject', cols: [['name', 'Subject'], ['code', 'Code'], ['grade', 'Grade']], fields: [{ k: 'name', l: 'Subject name', req: 1 }, { k: 'code', l: 'Code' }, { k: 'grade', l: 'Grade level' }] },
  courses: { label: 'Course', cols: [['img', ''], ['title', 'Title'], ['cat', 'Category'], ['teacher', 'Teacher'], ['level', 'Level'], ['lessons', 'Lessons']], fields: [{ k: 'title', l: 'Course title', req: 1 }, { k: 'cat', l: 'Category', type: 'select', opts: COURSE_CATS }, { k: 'teacher', l: 'Teacher', type: 'select', opts: optT }, { k: 'level', l: 'Level' }, { k: 'img', l: 'Cover image', type: 'image', cat: 'courses' }, { k: 'desc', l: 'Description', type: 'textarea' }, { k: 'lessons', l: 'Lessons (one per line: title | video, pdf or reading | minutes | optional video URL)', type: 'lessons' }], defaults: { img: 'crs-programming', cat: 'Technology' } },
  materials: { label: 'Course material', cols: [['title', 'Title'], ['courseId', 'Course'], ['type', 'Type'], ['fileName', 'File'], ['date', 'Date']], fields: [{ k: 'title', l: 'Title', req: 1 }, { k: 'courseId', l: 'Course', type: 'select', opts: optC }, { k: 'type', l: 'Type', type: 'select', opts: ['PDF', 'Slides', 'Document', 'Video'] }, { k: 'fileName', l: 'File name' }, { k: 'date', l: 'Date', type: 'date' }], defaults: () => ({ date: today(), type: 'PDF' }) },
  library: { label: 'Library item', cols: [['img', ''], ['title', 'Title'], ['cat', 'Category'], ['type', 'Type']], fields: [{ k: 'title', l: 'Title', req: 1 }, { k: 'cat', l: 'Category', type: 'select', opts: LIB_CATS }, { k: 'type', l: 'Type', type: 'select', opts: ['pdf', 'video'] }, { k: 'pages', l: 'Pages', type: 'number' }, { k: 'img', l: 'Cover image', type: 'image', cat: 'education' }, { k: 'videoUrl', l: 'Video URL (YouTube or .mp4), for video items', type: 'url' }, { k: 'desc', l: 'Description', type: 'textarea' }], defaults: { img: 'lib-textbook', cat: 'Textbooks', type: 'pdf', pages: 10 } },
  assignments: { label: 'Assignment', cols: [['title', 'Title'], ['courseId', 'Course'], ['due', 'Due'], ['points', 'Points']], fields: [{ k: 'title', l: 'Title', req: 1 }, { k: 'courseId', l: 'Course', type: 'select', opts: optC }, { k: 'due', l: 'Due date', type: 'date' }, { k: 'points', l: 'Points', type: 'number' }, { k: 'desc', l: 'Instructions', type: 'textarea' }], defaults: () => ({ due: daysFromNow(7), points: 20 }) },
  exams: { label: 'Examination', cols: [['title', 'Title'], ['courseId', 'Course'], ['minutes', 'Minutes'], ['questions', 'Questions']], fields: [], custom: true },
  grades: { label: 'Grade', cols: [['studentId', 'Student'], ['subject', 'Subject'], ['term', 'Term'], ['score', 'Score']], fields: [{ k: 'studentId', l: 'Student', type: 'select', opts: optS }, { k: 'subject', l: 'Subject', type: 'select', opts: () => DB.subjects.map(s => s.name) }, { k: 'term', l: 'Term', type: 'select', opts: ['Term 1', 'Term 2', 'Term 3'] }, { k: 'score', l: 'Score (0-100)', type: 'number', min: 0, max: 100, req: 1 }] },
  products: { label: 'Product', cols: [['img', ''], ['name', 'Name'], ['cat', 'Category'], ['price', 'Price'], ['disc', 'Discount price'], ['stock', 'Stock']], fields: [{ k: 'name', l: 'Product name', req: 1 }, { k: 'cat', l: 'Category', type: 'select', opts: () => DB.categories.map(c => c.name) }, { k: 'price', l: 'Price (ETB)', type: 'number', min: 0, req: 1 }, { k: 'disc', l: 'Discount price (ETB, 0 for none)', type: 'number', min: 0 }, { k: 'stock', l: 'Stock (leave empty for unlimited / digital)', type: 'number', min: 0, nullable: 1 }, { k: 'digital', l: 'Product type', type: 'select', opts: [['true', 'Digital download'], ['false', 'Physical item']], bool: 1 }, { k: 'img', l: 'Product image', type: 'image', cat: 'products' }, { k: 'desc', l: 'Description', type: 'textarea' }, { k: 'specs', l: 'Specifications (one per line, like “Format: PDF”)', type: 'lines' }], defaults: { img: 'prod-study-guides', cat: 'Educational Materials', price: 100, disc: 0, digital: true, specs: [] } },
  categories: { label: 'Category', cols: [['name', 'Category name']], fields: [{ k: 'name', l: 'Category name', req: 1 }] },
  news: { label: 'Announcement', cols: [['title', 'Title'], ['type', 'Type'], ['date', 'Date']], fields: [{ k: 'title', l: 'Title', req: 1 }, { k: 'type', l: 'Type', type: 'select', opts: NEWS_TYPES }, { k: 'date', l: 'Date', type: 'date' }, { k: 'body', l: 'Message', type: 'textarea', req: 1 }], defaults: () => ({ date: today(), type: 'School News' }) },
  projects: { label: 'Project', cols: [['img', ''], ['title', 'Title'], ['cat', 'Category'], ['tech', 'Technologies']], fields: [{ k: 'title', l: 'Project title', req: 1 }, { k: 'cat', l: 'Category', type: 'select', opts: PROJECT_CATS }, { k: 'img', l: 'Project image', type: 'image', cat: 'projects' }, { k: 'tech', l: 'Technologies used (comma separated)', type: 'list' }, { k: 'desc', l: 'Short description', type: 'textarea' }, { k: 'details', l: 'Project details', type: 'textarea' }, { k: 'link', l: 'Project link (optional)', type: 'url' }], defaults: { img: 'proj-lms', cat: 'Website Development', tech: [] } }
};
const canEdit = ent => !!ME && (ME.role === 'admin' || (ent === 'news' && can('news.publish')) || (ent === 'exams' && ME.role === 'teacher'));
function optList(f) { const o = typeof f.opts === 'function' ? f.opts() : f.opts; return o.map(x => Array.isArray(x) ? x : [x, x]); }
function fieldHtml(f, v, ent) {
  const id = 'ef_' + f.k, req = f.req ? 'required' : '';
  if (f.type === 'select') return `<label for="${id}">${esc(f.l)}</label><select id="${id}" name="${f.k}">${optList(f).map(([val, lab]) => `<option value="${esc(val)}" ${String(v) === String(val) ? 'selected' : ''}>${esc(lab)}</option>`).join('')}</select>`;
  if (f.type === 'image') { const list = IMGS.slice().sort((a, b) => (b.cat === f.cat) - (a.cat === f.cat) || a.name.localeCompare(b.name)); return `<label for="${id}">${esc(f.l)}</label><select id="${id}" name="${f.k}">${list.map(i => `<option value="${esc(i.id)}" ${i.id === v ? 'selected' : ''}>${esc(i.name)} (${esc(i.cat)})</option>`).join('')}</select><small class="muted">Pick from the Image Library. Upload new images there first.</small>`; }
  if (f.type === 'textarea') return `<label for="${id}">${esc(f.l)}</label><textarea id="${id}" name="${f.k}" rows="3" ${req}>${esc(v ?? '')}</textarea>`;
  if (f.type === 'list') return `<label for="${id}">${esc(f.l)}</label><input id="${id}" name="${f.k}" value="${esc((v || []).join(', '))}">`;
  if (f.type === 'lines') return `<label for="${id}">${esc(f.l)}</label><textarea id="${id}" name="${f.k}" rows="4">${esc((v || []).join('\n'))}</textarea>`;
  if (f.type === 'lessons') return `<label for="${id}">${esc(f.l)}</label><textarea id="${id}" name="${f.k}" rows="6">${esc((v || []).map(l => [l.title, l.type, l.min, l.videoUrl || ''].join(' | ')).join('\n'))}</textarea>`;
  return `<label for="${id}">${esc(f.l)}</label><input id="${id}" name="${f.k}" type="${f.type || 'text'}" value="${esc(v ?? '')}" ${f.min != null ? `min="${f.min}"` : ''} ${f.max != null ? `max="${f.max}"` : ''} ${f.type === 'number' ? 'step="any"' : ''} ${req}>`;
}
function entityForm(ent, id) {
  if (!canEdit(ent)) return toast('You do not have permission to do that.', 'warn');
  if (ent === 'exams') return examBuilder(id);
  const cfg = ENT[ent], rec = id ? byId(DB[ent], id) : null, d = typeof cfg.defaults === 'function' ? cfg.defaults() : (cfg.defaults || {});
  const val = rec || Object.assign({}, d);
  openModal(`<h2 id="modalTitle">${rec ? 'Edit' : 'Add'} ${cfg.label.toLowerCase()}</h2><form class="form" data-form="entity" data-ent="${ent}" data-id="${id || ''}" novalidate>${cfg.fields.map(f => fieldHtml(f, val[f.k], ent)).join('')}<p class="err" role="alert" hidden></p><div class="modal-actions"><button class="btn btn-primary" type="submit">Save</button><button class="btn btn-ghost" type="button" data-act="closeModal">Cancel</button></div></form>`, 'narrow');
}
function saveEntity(form) {
  const ent = form.dataset.ent, cfg = ENT[ent], id = form.dataset.id, fd = new FormData(form), err = $('.err', form); let rec = id ? byId(DB[ent], id) : null; const isNew = !rec; const out = {};
  for (const f of cfg.fields) {
    let v = fd.get(f.k); v = v == null ? '' : String(v);
    if (f.req && !v.trim()) { err.textContent = `${f.l.split('(')[0].trim()} is required.`; err.hidden = false; return; }
    if (f.type === 'email' && v && !isEmail(v)) { err.textContent = 'Enter a valid email address.'; err.hidden = false; return; }
    if (f.type === 'url' && v && !/^https?:\/\//i.test(v)) { err.textContent = 'Links must start with http:// or https://'; err.hidden = false; return; }
    if (f.type === 'number') { if (v === '' && f.nullable) v = null; else { v = num(v); if (f.min != null && v < f.min) v = f.min; if (f.max != null && v > f.max) v = f.max; } }
    else if (f.bool) v = v === 'true'; else if (f.type === 'list') v = v.split(',').map(x => x.trim()).filter(Boolean); else if (f.type === 'lines') v = v.split('\n').map(x => x.trim()).filter(Boolean);
    else if (f.type === 'lessons') { const old = rec ? rec.lessons : []; v = v.split('\n').map(x => x.trim()).filter(Boolean).map((ln, i) => { const [title, type, min, url] = ln.split('|').map(s => s.trim()); const ty = ['video', 'pdf', 'reading'].includes((type || '').toLowerCase()) ? type.toLowerCase() : 'reading'; return { id: 'l' + (i + 1), title: title || 'Lesson ' + (i + 1), type: ty, min: num(min) || 10, videoUrl: /^https?:/i.test(url || '') ? url : '', text: (old[i] && old[i].text) || `Overview of "${title}". Sample lesson text: replace it with your own teaching content.` }; }); }
    out[f.k] = v;
  }
  if (!rec) rec = { id: uid(ent[0]) };
  Object.assign(rec, out); if (ent === 'products' && !rec.digital && rec.stock === null) rec.stock = 0; if (ent === 'courses' && !rec.lessons) rec.lessons = [];
  if (isNew) { DB[ent].unshift(rec); if (ent === 'courses' && !rec.lessons.length) rec.lessons = []; }
  dbSave(ent); closeModal(); logActivity(`${isNew ? 'Added' : 'Updated'} ${cfg.label.toLowerCase()}: ${rec.name || rec.title || rec.subject || ''}`);
  if (ent === 'news' && isNew) notify('New announcement: ' + rec.title, 'all'); if (ent === 'products' && isNew) notify('New product: ' + rec.name, 'all'); if (ent === 'courses' && isNew) notify('New course: ' + rec.title, 'all');
  toast(`${cfg.label} saved.`, 'ok'); refreshCurrent(true);
}
function deleteEntity(ent, id) {
  if (!canEdit(ent)) return toast('You do not have permission to do that.', 'warn'); const rec = byId(DB[ent], id); if (!rec) return;
  confirmBox(`Delete “${rec.name || rec.title || rec.subject || rec.id}”? This cannot be undone.`, () => {
    DB[ent] = DB[ent].filter(x => x.id !== id); dbSave(ent); if (ent === 'products') { DB.cart = DB.cart.filter(c => c.pid !== id); saveCart(); }
    logActivity(`Deleted ${ENT[ent].label.toLowerCase()}: ${rec.name || rec.title || ''}`); toast('Deleted.', 'ok'); closeModal(); refreshCurrent(true);
  }, 'Delete');
}
function dispVal(ent, k, v, rec) {
  if (k === 'img') return `<img class="t" data-img="${esc(v)}" alt="">`; if (k === 'teacher') return esc(teacherName(v)); if (k === 'courseId') return esc((byId(DB.courses, v) || {}).title || v); if (k === 'studentId') return esc((byId(DB.students, v) || {}).name || v);
  if (k === 'price' || k === 'disc') return num(v) ? etb(v) : '–'; if (k === 'stock') return v === null || v === undefined || v === '' ? '∞' : v; if (k === 'date' || k === 'due') return niceDate(v);
  if (k === 'lessons' || k === 'questions') return (v || []).length; if (Array.isArray(v)) return esc(v.join(', ')); return esc(v ?? '');
}
let admQ = '';
function crudTable(ent) {
  const cfg = ENT[ent], q = admQ.toLowerCase(), rows = DB[ent].filter(r => !q || JSON.stringify(r).toLowerCase().includes(q)), edit = canEdit(ent);
  return `<div class="table-wrap"><table class="tbl"><thead><tr>${cfg.cols.map(c => `<th>${c[1]}</th>`).join('')}${edit ? '<th></th>' : ''}</tr></thead><tbody>${rows.map(r => `<tr>${cfg.cols.map(([k]) => `<td>${dispVal(ent, k, r[k], r)}</td>`).join('')}${edit ? `<td class="act"><button class="btn btn-ghost btn-sm" data-act="entityEdit" data-ent="${ent}" data-id="${r.id}" aria-label="Edit">${ico('edit')}</button> <button class="btn btn-ghost btn-sm" data-act="entityDelete" data-ent="${ent}" data-id="${r.id}" aria-label="Delete">${ico('trash')}</button></td>` : ''}</tr>`).join('') || `<tr><td colspan="${cfg.cols.length + 1}"><div class="empty">Nothing found.</div></td></tr>`}</tbody></table></div>`;
}
function crudView(ent, title, extra = '') {
  return `<div class="adm-head"><h2>${title}</h2><div class="field-inline"><span data-ico="search"></span><input id="admSearch" type="search" placeholder="Search ${title.toLowerCase()}" value="${esc(admQ)}" aria-label="Search ${esc(title)}" data-input="admSearch" data-ent="${ent}"></div><button class="btn btn-primary btn-sm" data-act="entityAdd" data-ent="${ent}">+ Add</button></div>${extra}<div id="admTable">${crudTable(ent)}</div>`;
}

/* ---------- ADMIN DASHBOARD ---------- */
const ADMIN_TABS = [['overview', 'Overview', 'chart'], ['content', 'Website content', 'pen'], ['users', 'Users & permissions', 'shield'], ['students', 'Students', 'users'], ['teachers', 'Teachers', 'cap'], ['classes', 'Classes', 'grid'], ['subjects', 'Subjects', 'book'], ['courses', 'Courses', 'book'], ['materials', 'Learning materials', 'file'], ['assignments', 'Assignments', 'pen'], ['exams', 'Examinations', 'check'], ['grades', 'Grades & results', 'award'], ['attendance', 'Attendance', 'clock'], ['reportcards', 'Report cards', 'file'], ['products', 'Products', 'store'], ['categories', 'Product categories', 'folder'], ['orders', 'Orders', 'receipt'], ['customers', 'Customers', 'users'], ['payments', 'Payments', 'shield'], ['news', 'Announcements', 'bell'], ['projects', 'Projects', 'code'], ['images', 'Image gallery', 'image'], ['messages', 'Messages & subscribers', 'mail'], ['settings', 'Website settings', 'settings']];
let admTab = 'overview';
function renderAdmin() {
  const root = $('#adminRoot');
  if (!ME) return setHTML(root, gate('Administration', 'Log in with an administrator account to manage the website.'));
  if (ME.role !== 'admin') return setHTML(root, `<div class="card login-gate"><h2>Access restricted</h2><p class="muted">Only administrators can open this area. You are signed in as ${esc(ME.role)}.</p></div>`);
  setHTML(root, `<div class="adm-layout"><nav class="adm-nav" aria-label="Administration sections">${ADMIN_TABS.map(([k, l, i]) => `<button data-act="admTab" data-tab="${k}" aria-current="${admTab === k}">${ico(i)} ${l}</button>`).join('')}</nav><div id="admMain" style="min-width:0"></div></div>`);
  renderAdminMain();
}
function renderAdminMain() {
  const m = $('#admMain'); if (!m) return; $$('.adm-nav button').forEach(b => b.setAttribute('aria-current', b.dataset.tab === admTab));
  setHTML(m, adminBody(admTab));
}
function adminBody(tab) {
  if (['students', 'teachers', 'classes', 'subjects', 'courses', 'assignments', 'products', 'categories', 'news', 'projects'].includes(tab)) return crudView(tab, ADMIN_TABS.find(t => t[0] === tab)[1]);
  if (tab === 'exams') return crudView('exams', 'Examinations', '<p class="muted">Add or edit exams with the question builder. Questions are marked automatically.</p>').replace('data-act="entityAdd" data-ent="exams"', 'data-act="entityAdd" data-ent="exams"');
  if (tab === 'materials') { admQ = ''; return `<div class="adm-head"><h2>Learning materials</h2></div><h3>Course materials</h3><div class="adm-head"><span></span><button class="btn btn-primary btn-sm" data-act="entityAdd" data-ent="materials">+ Add</button></div>${crudTable('materials')}<h3 style="margin-top:2rem">Digital library items</h3><div class="adm-head"><span></span><button class="btn btn-primary btn-sm" data-act="entityAdd" data-ent="library">+ Add</button></div>${crudTable('library')}`; }
  if (tab === 'grades') { const res = DB.results.slice(0, 40); return `<div class="adm-head"><h2>Grades &amp; results</h2></div><h3>Manual grades</h3><div class="adm-head"><span></span><button class="btn btn-primary btn-sm" data-act="entityAdd" data-ent="grades">+ Add grade</button></div>${crudTable('grades')}<h3 style="margin-top:2rem">Exam results (latest 40)</h3><div class="table-wrap"><table class="tbl"><thead><tr><th>Student</th><th>Exam</th><th>Score</th><th>Date</th><th></th></tr></thead><tbody>${res.map(r => `<tr><td>${esc((studentByEmail(r.email) || { name: r.email }).name)}</td><td>${esc(examTitle(r.examId))}</td><td>${r.score}/${r.total} (${r.pct}%)</td><td>${niceDate(r.date)}</td><td class="act"><button class="btn btn-ghost btn-sm" data-act="delResult" data-id="${r.id}" aria-label="Delete result">${ico('trash')}</button></td></tr>`).join('')}</tbody></table></div>`; }
  if (tab === 'attendance') { const days = Object.keys(DB.attendance).sort().reverse().slice(0, 10); return `<div class="adm-head"><h2>Attendance</h2><button class="btn btn-primary btn-sm" data-act="attendanceModal">${ico('clock')} Mark attendance</button></div><div class="table-wrap"><table class="tbl"><thead><tr><th>Date</th><th>Present</th><th>Late</th><th>Absent</th><th>Rate</th><th></th></tr></thead><tbody>${days.map(d => { const v = Object.values(DB.attendance[d]), p = v.filter(x => x === 'P').length, l = v.filter(x => x === 'L').length, a = v.filter(x => x === 'A').length; return `<tr><td>${niceDate(d)}</td><td>${p}</td><td>${l}</td><td>${a}</td><td>${v.length ? Math.round((p + l * .5) / v.length * 100) : 0}%</td><td class="act"><button class="btn btn-ghost btn-sm" data-act="attendanceModal" data-date="${d}">Edit</button></td></tr>`; }).join('')}</tbody></table></div>`; }
  if (tab === 'reportcards') return `<div class="adm-head"><h2>Report cards</h2></div><div class="table-wrap"><table class="tbl"><thead><tr><th>Student</th><th>Grade</th><th>Average</th><th>Attendance</th><th></th></tr></thead><tbody>${DB.students.map(s => { const d = reportData(s.id); return `<tr><td>${esc(s.name)}</td><td>${esc(s.grade)}${esc(s.section)}</td><td>${d.avg == null ? '–' : d.avg + '%'}</td><td>${d.att.pct == null ? '–' : d.att.pct + '%'}</td><td class="act"><button class="btn btn-ghost btn-sm" data-act="reportCard" data-id="${s.id}">Open</button></td></tr>`; }).join('')}</tbody></table></div>`;
  if (tab === 'orders') return `<div class="adm-head"><h2>Orders</h2><div class="field-inline"><span data-ico="search"></span><input type="search" id="admSearch" placeholder="Search orders" value="${esc(admQ)}" data-input="admOrders" aria-label="Search orders"></div></div><div id="admTable">${ordersTable()}</div>`;
  if (tab === 'customers') { const m = {}; DB.orders.forEach(o => { const c = m[o.email] = m[o.email] || { name: o.name, email: o.email, phone: o.phone, n: 0, total: 0 }; c.n++; if (o.status !== 'Cancelled') c.total += num(o.total); }); return `<div class="adm-head"><h2>Customers</h2></div><div class="table-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Email</th><th>Phone</th><th>Orders</th><th>Total spent</th></tr></thead><tbody>${Object.values(m).map(c => `<tr><td>${esc(c.name)}</td><td>${esc(c.email)}</td><td>${esc(c.phone)}</td><td>${c.n}</td><td>${etb(c.total)}</td></tr>`).join('') || '<tr><td colspan="5"><div class="empty">No customers yet.</div></td></tr>'}</tbody></table></div>`; }
  if (tab === 'payments') return `<div class="adm-head"><h2>Payments</h2></div><div class="notice">No payment gateway is connected, so payments are verified by an administrator (for example after checking a Telebirr, CBE Birr or bank statement). The browser can never confirm a payment by itself.</div><div class="table-wrap" style="margin-top:12px"><table class="tbl"><thead><tr><th>Order</th><th>Date</th><th>Method</th><th>Amount</th><th>Status</th><th></th></tr></thead><tbody>${DB.orders.map(o => `<tr><td><b>${o.id}</b></td><td>${niceDate(o.date)}</td><td>${esc(o.method)}</td><td>${etb(o.total)}</td><td>${o.verified ? '<span class="badge ok">Verified</span>' : '<span class="badge warn">Unverified</span>'}</td><td class="act">${o.verified || o.status === 'Cancelled' ? '' : `<button class="btn btn-primary btn-sm" data-act="verifyPay" data-id="${o.id}">Mark verified</button> `}<button class="btn btn-ghost btn-sm" data-act="gatewayCheck" data-id="${o.id}">Check gateway</button></td></tr>`).join('')}</tbody></table></div>`;
  if (tab === 'users') return usersTab();
  if (tab === 'content') return contentTab();
  if (tab === 'images') { const bytes = IMGS.reduce((s, i) => s + (i.bytes || 0), 0), per = CATS.slice(1).map(([k, l]) => `<tr><td>${l}</td><td>${IMGS.filter(i => i.cat === k).length}</td></tr>`).join(''); return `<div class="adm-head"><h2>Image gallery</h2><button class="btn btn-gold btn-sm" data-act="goGallery">${ico('image')} Open Image &amp; Media Library</button></div><div class="stat-grid"><div class="card stat-card"><small>Images</small><b>${IMGS.length}</b></div><div class="card stat-card"><small>Total size</small><b>${fmtBytes(bytes)}</b></div><div class="card stat-card"><small>Folders</small><b>${allFolders().length}</b></div></div><p>Upload, rename, replace, move, describe and delete images on the Image Gallery page. All changes apply across the whole website.</p><div class="table-wrap" style="max-width:420px"><table class="tbl" style="min-width:0"><thead><tr><th>Category</th><th>Images</th></tr></thead><tbody>${per}</tbody></table></div>`; }
  if (tab === 'messages') return `<div class="adm-head"><h2>Messages &amp; subscribers</h2></div><h3>Contact messages (${DB.messages.length})</h3>${DB.messages.length ? `<div class="table-wrap"><table class="tbl"><thead><tr><th>Date</th><th>From</th><th>Subject</th><th>Message</th><th></th></tr></thead><tbody>${DB.messages.map(x => `<tr><td>${niceDate(x.date)}</td><td>${esc(x.name)}<br><small class="muted">${esc(x.email)}</small></td><td>${esc(x.subject)}</td><td>${esc(x.message)}</td><td class="act"><button class="btn btn-ghost btn-sm" data-act="delMessage" data-id="${x.id}" aria-label="Delete message">${ico('trash')}</button></td></tr>`).join('')}</tbody></table></div>` : '<div class="empty">No messages yet.</div>'}<h3 style="margin-top:2rem">Feedback (${DB.feedback.length})</h3>${DB.feedback.length ? `<ul class="list">${DB.feedback.map(f => `<li><div class="grow"><span class="stars">${stars(f.rate)}</span> ${esc(f.text)}<small>${niceDate(f.date)}</small></div></li>`).join('')}</ul>` : '<div class="empty">No feedback yet.</div>'}<h3 style="margin-top:2rem">Newsletter subscribers (${DB.subscribers.length})</h3>${DB.subscribers.length ? `<p>${DB.subscribers.map(s => esc(s.email)).join(', ')}</p><button class="btn btn-ghost btn-sm" data-act="exportSubs">${ico('download')} Export CSV</button>` : '<div class="empty">No subscribers yet.</div>'}`;
  if (tab === 'settings') { const s = DB.settings; return `<div class="adm-head"><h2>Website settings</h2></div><form class="card form pad" data-form="settings" style="max-width:640px" novalidate><h3>Social media links</h3>${['facebook', 'telegram', 'youtube', 'instagram'].map(n => `<label for="st_${n}">${n[0].toUpperCase() + n.slice(1)} URL</label><input id="st_${n}" name="${n}" type="url" placeholder="https://" value="${esc(s.social[n] || '')}">`).join('')}<h3 style="margin-top:14px">Store</h3><label for="st_del">Delivery fee for physical items (ETB)</label><input id="st_del" name="delivery" type="number" min="0" value="${num(s.delivery)}"><label for="st_pay">Payment instructions shown at checkout</label><textarea id="st_pay" name="paymentNote" rows="3" placeholder="e.g. Telebirr number, CBE Birr number, bank account name and number">${esc(s.paymentNote || '')}</textarea><p class="err" role="alert" hidden></p><button class="btn btn-primary" type="submit">Save settings</button></form>
  <div class="card pad" style="margin-top:18px;max-width:640px"><h3>Data tools (demo)</h3><p class="muted">All demo data lives in this browser.</p><div class="hero-cta"><button class="btn btn-ghost btn-sm" data-act="exportData">${ico('download')} Export all data (JSON)</button><button class="btn btn-danger btn-sm" data-act="resetDemo">${ico('refresh')} Reset demo data</button></div></div>`; }
  return `<div class="adm-head"><h2>Overview</h2><span class="badge demo">Includes demo data</span></div>${adminOverview()}`;
}
function adminOverview() {
  const ms = monthlySales(), low = DB.products.filter(p => p.stock !== null && p.stock !== '' && num(p.stock) <= 5), pend = DB.orders.filter(o => o.status === 'Awaiting payment');
  const custs = new Set(DB.orders.map(o => o.email)).size;
  return `<div class="stat-grid"><div class="card stat-card"><small>Students</small><b>${DB.students.length}</b></div><div class="card stat-card"><small>Teachers</small><b>${DB.teachers.length}</b></div><div class="card stat-card"><small>Courses</small><b>${DB.courses.length}</b></div><div class="card stat-card"><small>Products</small><b>${DB.products.length}</b></div><div class="card stat-card"><small>Orders</small><b>${DB.orders.length}</b><span class="sub">${pend.length} awaiting payment</span></div><div class="card stat-card"><small>Verified sales</small><b>${etb(revenueOf())}</b></div><div class="card stat-card"><small>Customers</small><b>${custs}</b></div><div class="card stat-card"><small>Images</small><b>${IMGS.length}</b></div></div>
  <div class="dash-grid"><section class="card panel"><h3>Sales by month (ETB)</h3>${lineChart(ms.map(m => m.v), ms.map(m => m.l), { label: 'Sales by month' })}</section><section class="card panel"><h3>Orders by status</h3>${orderStatusParts().length ? donut(orderStatusParts(), String(DB.orders.length)) : '<div class="empty">No orders yet.</div>'}</section>
  <section class="card panel"><h3>Recent activity</h3><ul class="list">${DB.activity.slice(0, 8).map(a => `<li><div class="grow">${esc(a.text)}<small>${esc(a.who)} · ${niceDate(a.date)}</small></div></li>`).join('')}</ul></section>
  <section class="card panel"><h3>Needs attention</h3><ul class="list">${pend.slice(0, 4).map(o => `<li><div class="grow"><b>${o.id}</b> awaiting payment<small>${esc(o.name)} · ${etb(o.total)}</small></div><button class="btn btn-ghost btn-sm" data-act="admTab" data-tab="payments">Open</button></li>`).join('')}${low.map(p => `<li><div class="grow"><b>${esc(p.name)}</b><small>Low stock: ${p.stock}</small></div><button class="btn btn-ghost btn-sm" data-act="entityEdit" data-ent="products" data-id="${p.id}">Edit</button></li>`).join('')}${!pend.length && !low.length ? '<li class="empty">Nothing needs attention.</li>' : ''}</ul></section></div>`;
}
function ordersTable() {
  const q = admQ.toLowerCase(), rows = DB.orders.filter(o => !q || JSON.stringify(o).toLowerCase().includes(q));
  return `<div class="table-wrap"><table class="tbl"><thead><tr><th>Order</th><th>Date</th><th>Customer</th><th>Total</th><th>Method</th><th>Status</th><th></th></tr></thead><tbody>${rows.map(o => `<tr><td><b>${o.id}</b></td><td>${niceDate(o.date)}</td><td>${esc(o.name)}<br><small class="muted">${esc(o.email)}</small></td><td>${etb(o.total)}</td><td>${esc(o.method)}</td><td><select data-change="orderStatus" data-id="${o.id}" aria-label="Status of ${o.id}">${ORDER_STATUS.map(s => `<option ${s === o.status ? 'selected' : ''}>${s}</option>`).join('')}</select></td><td class="act"><button class="btn btn-ghost btn-sm" data-act="orderView" data-id="${o.id}">${ico('eye')}</button> <button class="btn btn-ghost btn-sm" data-act="orderDelete" data-id="${o.id}" aria-label="Delete order">${ico('trash')}</button></td></tr>`).join('') || '<tr><td colspan="7"><div class="empty">No orders.</div></td></tr>'}</tbody></table></div>`;
}
function orderView(id) {
  const o = byId(DB.orders, id); if (!o) return;
  openModal(`<h2 id="modalTitle">Order ${o.id}</h2><p>${statusBadge(o.status)} ${o.verified ? '<span class="badge ok">Payment verified</span>' : '<span class="badge warn">Payment not verified</span>'}</p><dl class="info-grid"><dt>Date</dt><dd>${niceDate(o.date)}</dd><dt>Customer</dt><dd>${esc(o.name)}</dd><dt>Email</dt><dd>${esc(o.email)}</dd><dt>Phone</dt><dd>${esc(o.phone)}</dd><dt>Address</dt><dd>${esc(o.address || '–')}</dd><dt>Method</dt><dd>${esc(o.method)}</dd></dl>
  <div class="table-wrap" style="margin-top:12px"><table class="tbl" style="min-width:0"><tbody>${o.items.map(i => `<tr><td>${esc(i.name)} × ${i.qty}</td><td>${etb(i.price * i.qty)}</td></tr>`).join('')}<tr><td><b>Total</b></td><td><b>${etb(o.total)}</b></td></tr></tbody></table></div><div class="modal-actions"><button class="btn btn-primary" data-act="receipt" data-id="${o.id}">${ico('download')} PDF</button><button class="btn btn-ghost" data-act="closeModal">Close</button></div>`, 'narrow');
}
function setOrderStatus(id, status) {
  const o = byId(DB.orders, id); if (!o) return; const was = o.status; o.status = status;
  if (status === 'Cancelled' && was !== 'Cancelled') o.items.forEach(i => { const p = byId(DB.products, i.pid); if (p && p.stock !== null && p.stock !== '' && p.stock !== undefined) p.stock = num(p.stock) + i.qty; });
  if (['Payment verified', 'Processing', 'Delivered'].includes(status)) o.verified = true;
  dbSave('orders'); dbSave('products'); notify(`Order ${o.id} is now: ${status}`, o.email); logActivity(`Order ${o.id} → ${status}`); toast(`Order ${o.id} set to “${status}”.`, 'ok'); refreshCurrent(true);
}
function usersTab() {
  return `<div class="adm-head"><h2>Users &amp; permissions</h2><button class="btn btn-primary btn-sm" data-act="userAdd">+ Add user</button></div><div class="table-wrap"><table class="tbl"><thead><tr><th>Name</th><th>Email</th><th>Role</th><th></th></tr></thead><tbody>${DB.users.map(u => `<tr><td>${esc(u.name)}</td><td>${esc(u.email)}</td><td><select data-change="userRole" data-email="${esc(u.email)}" ${u.email === ME.email ? 'disabled' : ''} aria-label="Role of ${esc(u.name)}">${ROLES.map(r => `<option ${r === u.role ? 'selected' : ''}>${r}</option>`).join('')}</select></td><td class="act">${u.email === ME.email ? '<span class="badge">You</span>' : `<button class="btn btn-ghost btn-sm" data-act="userDelete" data-email="${esc(u.email)}" aria-label="Delete user">${ico('trash')}</button>`}</td></tr>`).join('')}</tbody></table></div>
  <h3 style="margin-top:2rem">Role permissions</h3><p class="muted">Tick what each role may do. Administrators always have every permission. In production these checks must also run on the server.</p><div class="table-wrap perm-grid"><table class="tbl"><thead><tr><th>Permission</th>${ROLES.map(r => `<th>${r}</th>`).join('')}</tr></thead><tbody>${FEATURES.map(([f, l]) => `<tr><td>${l}</td>${ROLES.map(r => `<td><input type="checkbox" data-change="permToggle" data-role="${r}" data-feature="${f}" ${r === 'admin' || (DB.perms[r] || {})[f] ? 'checked' : ''} ${r === 'admin' ? 'disabled' : ''} aria-label="${l} for ${r}"></td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function contentTab() {
  const keys = Object.keys(CONTENT_DEF);
  return `<div class="adm-head"><h2>Website content</h2><button class="btn btn-ghost btn-sm" data-act="contentReset">Reset all to defaults</button></div><p class="muted">Edit the text shown on the website. Leave a box unchanged to keep the default. Official information that was not supplied is shown as placeholders.</p>
  <form class="form" data-form="content" novalidate>${keys.map(k => { const v = (DB.content[k] != null && DB.content[k] !== '') ? DB.content[k] : CONTENT_DEF[k]; return `<label for="ct_${k}">${esc(k)}</label><textarea id="ct_${k}" name="${esc(k)}" rows="${v.length > 90 ? 3 : 1}">${esc(v)}</textarea>`; }).join('')}<div class="modal-actions" style="position:sticky;bottom:0;background:var(--bg);padding:10px 0"><button class="btn btn-primary" type="submit">Save content</button></div></form>`;
}

/* ---------------------------------------------------------------------
   10  IMAGE & MEDIA LIBRARY PAGE + ADMINISTRATOR IMAGE TOOLS
   --------------------------------------------------------------------- */
const gF = { cat: 'all', q: '', sort: 'name' };
const SEL = new Set();
function galleryList() {
  const q = gF.q.toLowerCase();
  const l = IMGS.filter(i => (gF.cat === 'all' || i.cat === gF.cat) && (!q || (i.name + ' ' + i.desc + ' ' + i.file + ' ' + i.folder).toLowerCase().includes(q)));
  if (gF.sort === 'size') l.sort((a, b) => b.bytes - a.bytes); else if (gF.sort === 'newest') l.sort((a, b) => (b.created || 0) - (a.created || 0)); else l.sort((a, b) => a.name.localeCompare(b.name));
  return l;
}
function gcard(i) {
  const mg = can('gallery.manage');
  return `<article class="gcard ${SEL.has(i.id) ? 'sel' : ''}" data-gid="${esc(i.id)}"><div class="thumb"><img data-img="${esc(i.id)}" data-act="viewImage" data-id="${esc(i.id)}" alt="" loading="lazy" style="cursor:zoom-in"><label class="pick"><input type="checkbox" data-change="selImg" data-id="${esc(i.id)}" ${SEL.has(i.id) ? 'checked' : ''} aria-label="Select ${esc(i.name)}"></label></div>
  <div class="gmeta"><b title="${esc(i.name)}">${esc(i.name)}</b><small>${esc(i.folder)}/${esc(i.file)}</small><small>${i.w}×${i.h} · ${fmtBytes(i.bytes || 0)}</small></div>
  <div class="gtools"><button data-act="copyImage" data-id="${esc(i.id)}" title="Copy Image" aria-label="Copy image ${esc(i.name)}">${ico('copy')}</button><button data-act="downloadImage" data-id="${esc(i.id)}" title="Download Image" aria-label="Download image ${esc(i.name)}">${ico('download')}</button><button data-act="copyImageUrl" data-id="${esc(i.id)}" title="Copy Image URL" aria-label="Copy image URL for ${esc(i.name)}">${ico('link')}</button><button data-act="viewImage" data-id="${esc(i.id)}" title="View Full Image" aria-label="View full image ${esc(i.name)}">${ico('eye')}</button><button data-act="imageInfo" data-id="${esc(i.id)}" title="Image Information" aria-label="Image information for ${esc(i.name)}">${ico('info')}</button>${mg ? `<button class="danger" data-act="deleteImage" data-id="${esc(i.id)}" title="Delete Image" aria-label="Delete image ${esc(i.name)}">${ico('trash')}</button>` : ''}</div></article>`;
}
function syncSelection() {
  const vis = galleryList(), n = SEL.size; $('#selCount').textContent = `${n} selected`;
  const box = $('#selAllBox'); box.checked = vis.length > 0 && vis.every(i => SEL.has(i.id)); box.indeterminate = !box.checked && vis.some(i => SEL.has(i.id));
  $$('.gcard').forEach(c => { const on = SEL.has(c.dataset.gid); c.classList.toggle('sel', on); const cb = $('input[type=checkbox]', c); if (cb) cb.checked = on; });
}
function renderGallery() {
  const cnt = {}; IMGS.forEach(i => cnt[i.cat] = (cnt[i.cat] || 0) + 1);
  setHTML($('#galleryChips'), CATS.map(([k, l]) => `<button class="chip" data-act="galleryCat" data-cat="${k}" aria-pressed="${gF.cat === k}">${l}<span class="n">${k === 'all' ? IMGS.length : (cnt[k] || 0)}</span></button>`).join(''));
  const list = galleryList(); [...SEL].forEach(id => { if (!getImg(id)) SEL.delete(id); });
  setHTML($('#galleryGrid'), list.length ? list.map(gcard).join('') : '<div class="empty" style="grid-column:1/-1">No images match. Try another category or search.</div>');
  $('#galleryTotals').textContent = `${IMGS.length} images · ${fmtBytes(IMGS.reduce((s, i) => s + (i.bytes || 0), 0))}`;
  const adm = $('#galleryAdmin'), mg = can('gallery.manage'); adm.hidden = !mg; if (mg) renderGalleryAdmin();
  syncSelection();
}
function renderGalleryAdmin() {
  const cats = CATS.slice(1), folders = allFolders();
  setHTML($('#galleryAdmin'), `<h3>Administrator tools</h3>
  <div class="dropzone" id="dropZone">Drag images here or choose files (PNG, JPG, WebP, GIF, SVG · up to 3 MB each)<br><input id="upFiles" type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" multiple style="margin-top:8px" aria-label="Choose images to upload"></div>
  <div class="admin-row"><div><label for="upCat">Category</label><select id="upCat">${cats.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></div><div><label for="upFolder">Folder</label><select id="upFolder"><option value="">Match the category</option>${folders.map(f => `<option>${f}</option>`).join('')}</select></div><div><button class="btn btn-primary btn-sm" data-act="uploadGo">${ico('upload')} Upload selected files</button></div></div>
  <div class="admin-row"><div><label for="newFolder">Create folder</label><input id="newFolder" placeholder="e.g. events"></div><div><button class="btn btn-ghost btn-sm" data-act="createFolder">${ico('folder')} Create folder</button></div></div>
  <div class="admin-row"><div><label for="extUrl">Add image by URL</label><input id="extUrl" type="url" placeholder="https://…/picture.jpg"></div><div><label for="extName">Name</label><input id="extName" placeholder="Image name"></div><div><label for="extMode">Handling</label><select id="extMode"><option value="link">Keep as external link</option><option value="import">Import a copy (host must allow it)</option></select></div><div><button class="btn btn-ghost btn-sm" data-act="addExternal">${ico('plus')} Add image</button></div></div>
  <div class="admin-row"><div><label for="moveCat">Move selected images to</label><select id="moveCat">${cats.map(([k, l]) => `<option value="${k}">${l}</option>`).join('')}</select></div><div><button class="btn btn-ghost btn-sm" data-act="moveSelected">Move selected</button> <button class="btn btn-danger btn-sm" data-act="deleteSelected">${ico('trash')} Delete selected</button> <button class="btn btn-ghost btn-sm" data-act="restoreBuiltIn">${ico('refresh')} Restore built-in images</button></div></div>`);
  const dz = $('#dropZone'); if (dz) { ['dragenter', 'dragover'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.add('over'); })); ['dragleave', 'drop'].forEach(ev => dz.addEventListener(ev, e => { e.preventDefault(); dz.classList.remove('over'); })); dz.addEventListener('drop', e => uploadFiles(e.dataTransfer.files)); }
}
function imageInfo(id) {
  const im = getImg(id); if (!im) return; const mg = can('gallery.manage'), ext = /^https?:/i.test(im.src), cats = CATS.slice(1);
  const dims = `${im.w} × ${im.h} px`, kind = im.seed ? 'Built-in placeholder illustration' : ext ? 'External link' : 'Uploaded image';
  openModal(`<h2 id="modalTitle">${esc(im.name)}</h2><img data-img="${esc(id)}" alt="" style="border-radius:12px;max-height:260px;margin:0 auto 14px;object-fit:contain;background:var(--surface-2)">
  <dl class="info-grid"><dt>File</dt><dd>${esc(im.folder)}/${esc(im.file)}</dd><dt>Category</dt><dd>${esc((CATS.find(c => c[0] === im.cat) || [0, im.cat])[1])}</dd><dt>Dimensions</dt><dd>${dims}</dd><dt>File size</dt><dd>${fmtBytes(im.bytes || 0)}</dd><dt>Type</dt><dd>${esc(im.mime || 'unknown')}</dd><dt>Source</dt><dd>${kind}</dd><dt>URL / path</dt><dd>${esc(imgUrl(im))}</dd><dt>Description</dt><dd>${esc(im.desc || '–')}</dd></dl>
  <div class="modal-actions"><button class="btn btn-ghost btn-sm" data-act="copyImage" data-id="${esc(id)}">${ico('copy')} Copy Image</button><button class="btn btn-ghost btn-sm" data-act="downloadImage" data-id="${esc(id)}">${ico('download')} Download</button><button class="btn btn-ghost btn-sm" data-act="copyImageUrl" data-id="${esc(id)}">${ico('link')} Copy URL</button><button class="btn btn-ghost btn-sm" data-act="viewImage" data-id="${esc(id)}">${ico('eye')} View full</button></div>
  ${mg ? `<h3 style="margin-top:1.4rem">Edit image</h3><form class="form" data-form="imageEdit" data-id="${esc(id)}" novalidate><label for="ieName">Name</label><input id="ieName" name="name" value="${esc(im.name)}" required><label for="ieFile">File name</label><input id="ieFile" name="file" value="${esc(im.file)}" required>
  <label for="ieCat">Category</label><select id="ieCat" name="cat">${cats.map(([k, l]) => `<option value="${k}" ${k === im.cat ? 'selected' : ''}>${l}</option>`).join('')}</select><label for="ieFolder">Folder</label><select id="ieFolder" name="folder">${allFolders().map(f => `<option ${f === im.folder ? 'selected' : ''}>${f}</option>`).join('')}</select>
  <label for="ieDesc">Description and alternative text</label><textarea id="ieDesc" name="desc" rows="2">${esc(im.desc || '')}</textarea><label for="ieUrl">External image URL (optional, replaces the image)</label><input id="ieUrl" name="url" type="url" value="${ext ? esc(im.src) : ''}" placeholder="https://"><p class="err" role="alert" hidden></p>
  <div class="modal-actions"><button class="btn btn-primary" type="submit">Save changes</button><label class="btn btn-ghost" style="margin:0;cursor:pointer">${ico('upload')} Replace image<input type="file" accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml" data-change="replaceImage" data-id="${esc(id)}" style="display:none"></label><button class="btn btn-danger" type="button" data-act="deleteImage" data-id="${esc(id)}">${ico('trash')} Delete</button></div></form>` : ''}`, 'narrow');
}
function updateImage(id, patch) {
  const im = getImg(id); if (!im) return false;
  if (im.seed) IMGSTATE.edits[id] = Object.assign(IMGSTATE.edits[id] || {}, patch); else Object.assign(IMGSTATE.added.find(x => x.id === id), patch);
  const ok = saveImages(); hydrateImages(); return ok;
}
function readFileAsDataURL(file) { return new Promise((res, rej) => { const r = new FileReader(); r.onload = () => res(r.result); r.onerror = () => rej(new Error('Could not read the file')); r.readAsDataURL(file); }); }
function measureImage(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res({ w: i.naturalWidth || 800, h: i.naturalHeight || 520, img: i }); i.onerror = () => rej(new Error('That file is not a valid image')); i.src = src; }); }
async function prepareFile(file) {
  const okTypes = ['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml'];
  if (!okTypes.includes(file.type)) throw new Error(`${file.name}: only PNG, JPG, WebP, GIF or SVG images are allowed.`);
  if (file.size > 3 * 1024 * 1024) throw new Error(`${file.name}: larger than 3 MB.`);
  let src = await readFileAsDataURL(file), m = await measureImage(src), mime = file.type;
  if (m.w > 1600 && mime !== 'image/svg+xml' && mime !== 'image/gif') { const k = 1600 / m.w, c = document.createElement('canvas'); c.width = 1600; c.height = Math.round(m.h * k); c.getContext('2d').drawImage(m.img, 0, 0, c.width, c.height); src = c.toDataURL(mime, .9); m = { w: c.width, h: c.height }; }
  return { src, w: m.w, h: m.h, mime, bytes: dataUriBytes(src).length };
}
async function uploadFiles(files) {
  if (!can('gallery.manage')) return toast('Only authorised administrators can upload images.', 'warn');
  files = Array.from(files || []); if (!files.length) return toast('Choose one or more image files first.', 'warn');
  const cat = ($('#upCat') || {}).value || 'other', folder = ($('#upFolder') || {}).value || CAT_FOLDER[cat]; let ok = 0;
  for (const f of files) {
    try {
      const p = await prepareFile(f), base = f.name.replace(/\.[^.]+$/, ''), im = { id: uid('img'), name: base, cat, folder, file: uniqueFile(slug(base) + extFor(p.mime), folder), desc: '', created: Date.now(), ...p };
      IMGSTATE.added.push(im); if (!saveImages()) { IMGSTATE.added.pop(); rebuildImages(); toast('Browser storage is full. Delete some uploads or use external links.', 'bad'); break; } ok++;
    } catch (e) { toast(e.message, 'warn'); }
  }
  if (ok) { logActivity(`Uploaded ${ok} image(s)`); toast(`${ok} image${ok > 1 ? 's' : ''} uploaded.`, 'ok'); }
  renderGallery();
}
async function addExternal() {
  if (!can('gallery.manage')) return; const url = $('#extUrl').value.trim(), name = $('#extName').value.trim() || 'External image', cat = $('#upCat').value, folder = $('#upFolder').value || CAT_FOLDER[cat], mode = $('#extMode').value;
  if (!/^https?:\/\//i.test(url)) return toast('Enter a full image URL starting with http:// or https://', 'warn');
  let im = { id: uid('img'), name, cat, folder, desc: 'External image', created: Date.now(), src: url, w: 0, h: 0, bytes: 0, mime: 'image/*' };
  try { const m = await measureImage(url); im.w = m.w; im.h = m.h; } catch (e) { return toast('That URL did not load as an image. Check the link.', 'warn'); }
  const guess = (url.split('?')[0].match(/\.(png|jpe?g|webp|gif|svg)$/i) || [0, 'jpg'])[1].toLowerCase().replace('jpeg', 'jpg'); im.mime = { png: 'image/png', jpg: 'image/jpeg', webp: 'image/webp', gif: 'image/gif', svg: 'image/svg+xml' }[guess]; im.file = uniqueFile(slug(name) + '.' + guess, folder);
  if (mode === 'import') { try { const r = await fetch(url, { mode: 'cors' }); if (!r.ok) throw new Error('HTTP ' + r.status); const b = await r.blob(); im.src = await readFileAsDataURL(b); im.bytes = b.size; im.mime = b.type || im.mime; im.desc = 'Imported from ' + url; } catch (e) { toast('The host does not allow copying, so the image was added as an external link. ZIP exports skip it if the host blocks access.', 'warn'); } }
  IMGSTATE.added.push(im); if (!saveImages()) { IMGSTATE.added.pop(); rebuildImages(); return toast('Browser storage is full.', 'bad'); }
  logActivity('Added image ' + name); toast('Image added.', 'ok'); renderGallery();
}
function deleteImages(ids) {
  if (!can('gallery.manage')) return toast('Only authorised administrators can delete images.', 'warn'); if (!ids.length) return toast('Select images first.', 'warn');
  confirmBox(`Delete ${ids.length} image${ids.length > 1 ? 's' : ''}? Pages that use them will show a placeholder. Built-in images can be brought back with “Restore built-in images”.`, () => {
    ids.forEach(id => { const im = getImg(id); if (!im) return; if (im.seed) { IMGSTATE.removed.push(id); delete IMGSTATE.edits[id]; } else IMGSTATE.added = IMGSTATE.added.filter(x => x.id !== id); SEL.delete(id); });
    saveImages(); logActivity(`Deleted ${ids.length} image(s)`); toast('Deleted.', 'ok'); closeModal(); renderGallery(); hydrateImages();
  }, 'Delete');
}
function replaceImage(id, file) {
  if (!file) return; prepareFile(file).then(p => {
    const im = getImg(id), ext = extFor(p.mime), base = im.file.replace(/\.[^.]+$/, '');
    if (updateImage(id, { ...p, file: uniqueFile(base + ext, im.folder, id) })) toast('Image replaced everywhere it is used.', 'ok'); else toast('Browser storage is full.', 'bad');
    logActivity('Replaced image ' + im.name); renderGallery(); imageInfo(id);
  }).catch(e => toast(e.message, 'warn'));
}
function saveImageEdit(form) {
  const id = form.dataset.id, im = getImg(id), fd = new FormData(form), err = $('.err', form); const name = String(fd.get('name')).trim(); let file = String(fd.get('file')).trim().toLowerCase().replace(/[^a-z0-9._-]/g, '-');
  if (!name || !file) { err.textContent = 'Name and file name are required.'; err.hidden = false; return; }
  const ext = extFor(im.mime); if (!/\.[a-z0-9]+$/.test(file)) file += ext.startsWith('.img') ? '' : ext;
  const folder = String(fd.get('folder')), patch = { name, file: uniqueFile(file, folder, id), cat: String(fd.get('cat')), folder, desc: String(fd.get('desc')).trim() }, url = String(fd.get('url')).trim();
  if (url && url !== im.src) { if (!/^https?:\/\//i.test(url)) { err.textContent = 'External URLs must start with http:// or https://'; err.hidden = false; return; } patch.src = url; }
  if (!updateImage(id, patch)) toast('Browser storage is full.', 'bad'); else toast('Image updated.', 'ok'); logActivity('Edited image ' + name); closeModal(); renderGallery();
}
function moveSelected() {
  if (!can('gallery.manage')) return; if (!SEL.size) return toast('Select images first.', 'warn'); const cat = $('#moveCat').value;
  [...SEL].forEach(id => updateImage(id, { cat, folder: CAT_FOLDER[cat] })); toast(`Moved ${SEL.size} image(s) to ${(CATS.find(c => c[0] === cat) || [0, cat])[1]}.`, 'ok'); renderGallery();
}
function createFolder() {
  const raw = $('#newFolder').value.trim(), f = slug(raw); if (!raw) return toast('Type a folder name.', 'warn'); if (allFolders().includes(f)) return toast('That folder already exists.', 'warn');
  IMGSTATE.folders.push(f); saveImages(); toast(`Folder “${f}” created. Choose it when uploading or editing an image.`, 'ok'); renderGallery();
}

/* ---------------------------------------------------------------------
   11  SEARCH, NOTIFICATIONS, FORMS, ACTIONS, ROUTER AND BOOT
   --------------------------------------------------------------------- */
/* ---- global search ---- */
function openSearch() { $('#searchOverlay').hidden = false; document.body.style.overflow = 'hidden'; const i = $('#globalSearch'); i.focus(); runSearch(i.value); }
function closeSearch() { $('#searchOverlay').hidden = true; if ($('#modal').hidden) document.body.style.overflow = ''; }
function runSearch(q) {
  q = q.trim().toLowerCase(); const box = $('#searchResults');
  if (q.length < 2) { box.innerHTML = '<p class="muted" style="padding:12px">Type at least two letters to search the whole website.</p>'; return; }
  const has = (...f) => f.join(' ').toLowerCase().includes(q), G = [];
  const item = (kind, id, label, sub, img) => `<button class="sr-item" data-act="searchGo" data-kind="${kind}" data-id="${esc(id)}">${img ? `<img data-img="${esc(img)}" alt="">` : ''}<span><b>${esc(label)}</b><small>${esc(sub)}</small></span></button>`;
  const add = (title, items) => { if (items.length) G.push(`<div class="sr-group"><h4>${title}</h4>${items.slice(0, 5).join('')}</div>`); };
  add('Courses', DB.courses.filter(c => has(c.title, c.desc, c.cat)).map(c => item('course', c.id, c.title, c.cat, c.img)));
  add('Products', DB.products.filter(p => has(p.name, p.desc, p.cat)).map(p => item('product', p.id, p.name, etb(priceOf(p)), p.img)));
  add('Digital library', DB.library.filter(l => has(l.title, l.desc, l.cat)).map(l => item('library', l.id, l.title, l.cat, l.img)));
  add('Projects', DB.projects.filter(p => has(p.title, p.desc, p.cat, (p.tech || []).join(' '))).map(p => item('project', p.id, p.title, p.cat, p.img)));
  add('News', DB.news.filter(n => has(n.title, n.body, n.type)).map(n => item('news', n.id, n.title, n.type)));
  add('Teachers', DB.teachers.filter(x => has(x.name, x.subject)).map(x => item('teacher', x.id, x.name, x.subject, x.img)));
  add('Images', IMGS.filter(i => has(i.name, i.desc, i.file)).map(i => item('image', i.id, i.name, i.folder + '/' + i.file, i.id)));
  setHTML(box, G.join('') || `<p class="muted" style="padding:12px">No results for “${esc(q)}”.</p>`);
}
function searchGo(kind, id) {
  closeSearch();
  if (kind === 'course') { goto('courses'); courseDetail(id); } else if (kind === 'product') { goto('store'); productDetail(id); } else if (kind === 'library') { goto('library'); libPreview(id); }
  else if (kind === 'project') { goto('projects'); projectDetail(id); } else if (kind === 'news') { goto('news'); newsOpen(id); } else if (kind === 'teacher') goto('teachers');
  else if (kind === 'image') { gF.cat = 'all'; gF.q = (getImg(id) || {}).name || ''; $('#gallerySearch').value = gF.q; goto('gallery'); renderGallery(); }
}

/* ---- notifications ---- */
function renderNotifBadge() { const n = myNotifs().filter(x => !x.read).length, el = $('#notifCount'); el.textContent = n; el.hidden = n === 0; }
function renderNotifPanel() {
  const l = myNotifs().slice(0, 12);
  setHTML($('#notifPanel'), `<h4>${esc(t('ui.notifications', 'Notifications'))} <button class="btn btn-ghost btn-sm" data-act="markNotifs" style="float:right">Mark all read</button></h4>${l.map(n => `<button class="pop-item ${n.read ? '' : 'unread'}" data-act="notifClick" data-id="${n.id}">${esc(n.text)}<small>${niceDate(n.date)}</small></button>`).join('') || '<p class="muted" style="padding:10px">You are all caught up.</p>'}`);
}
function closePopovers() { $$('.popover').forEach(p => p.hidden = true); }

/* ---- theme ---- */
function setTheme(th) { document.documentElement.dataset.theme = th; Store.set('theme', th); const b = $('#themeBtn'); b.innerHTML = ico(th === 'dark' ? 'sun' : 'moon'); }

/* ---- forms ---- */
const showErr = (f, m) => { const e = $('.err', f); if (e) { e.textContent = m; e.hidden = false; } else toast(m, 'warn'); return false; };
const clearErr = f => { const e = $('.err', f); if (e) e.hidden = true; };
const FORMS = {
  login(f) {
    const fd = new FormData(f), email = String(fd.get('email')).trim().toLowerCase(); if (!isEmail(email)) return showErr(f, 'Enter a valid email address.'); if (!String(fd.get('password'))) return showErr(f, 'Enter your password.');
    const u = DB.users.find(x => x.email === email); if (!u) return showErr(f, 'No account found for that email. Create an account or use a demo role below.'); loginAs(u);
  },
  register(f) {
    const fd = new FormData(f), name = String(fd.get('name')).trim(), email = String(fd.get('email')).trim().toLowerCase(), phone = String(fd.get('phone')).trim(), p = String(fd.get('password')), p2 = String(fd.get('password2'));
    if (name.length < 2) return showErr(f, 'Enter your full name.'); if (!isEmail(email)) return showErr(f, 'Enter a valid email address.'); if (DB.users.some(u => u.email === email)) return showErr(f, 'An account with this email already exists. Please log in.');
    if (phone && !isPhone(phone)) return showErr(f, 'Enter a valid Ethiopian phone number, like 0911223344 or +251911223344.'); if (p.length < 8 || !/\d/.test(p) || !/[a-zA-Z]/.test(p)) return showErr(f, 'Password needs 8+ characters with letters and a number.'); if (p !== p2) return showErr(f, 'The two passwords do not match.');
    const st = { id: uid('s'), name, grade: '', section: '', email, img: 'stu-1' }; DB.students.push(st); dbSave('students');
    const u = { email, name, role: 'student', ref: st.id, phone, address: '', created: today() }; DB.users.push(u); dbSave('users'); notify(`New student registered: ${name}`, 'role:admin'); loginAs(u); /* password is deliberately NOT stored */
  },
  contact(f) {
    const fd = new FormData(f), name = String(fd.get('name')).trim(), email = String(fd.get('email')).trim(), msg = String(fd.get('message')).trim();
    if (name.length < 2) return showErr(f, 'Please enter your name.'); if (!isEmail(email)) return showErr(f, 'Please enter a valid email address.'); if (msg.length < 5) return showErr(f, 'Please write your message.');
    DB.messages.unshift({ id: uid('m'), name, email, subject: String(fd.get('subject')), message: msg, date: today() }); dbSave('messages'); notify(`New message from ${name}`, 'role:admin'); clearErr(f); f.reset(); toast('Message saved. In this demo it stays in this browser (Admin → Messages). A live site needs an email or backend service.', 'ok');
  },
  feedback(f) {
    const fd = new FormData(f), text = String(fd.get('text')).trim(); if (text.length < 3) return showErr(f, 'Please write your feedback.');
    DB.feedback.unshift({ id: uid('f'), rate: +fd.get('rate'), text, date: today() }); dbSave('feedback'); clearErr(f); f.reset(); toast('Thank you for your feedback!', 'ok');
  },
  newsletter(f) {
    const email = String(new FormData(f).get('email')).trim().toLowerCase(); const err = f.nextElementSibling;
    if (!isEmail(email)) { if (err && err.classList.contains('err')) { err.textContent = 'Enter a valid email address.'; err.hidden = false; } return; } if (err && err.classList.contains('err')) err.hidden = true;
    if (DB.subscribers.some(s => s.email === email)) return toast('You are already subscribed.', 'warn'); DB.subscribers.push({ email, date: today() }); dbSave('subscribers'); f.reset(); toast('Subscribed. Thank you!', 'ok');
  },
  review(f) {
    const fd = new FormData(f), name = String(fd.get('name')).trim(), text = String(fd.get('text')).trim(); if (!name) return showErr(f, 'Enter your name.'); if (text.length < 3) return showErr(f, 'Write a short review.');
    DB.reviews.push({ id: uid('rv'), pid: f.dataset.pid, name, rating: +fd.get('rating'), text, date: today() }); dbSave('reviews'); toast('Review added. Thank you!', 'ok'); productDetail(f.dataset.pid); refreshCurrent(true);
  },
  checkout(f) {
    const fd = new FormData(f), d = { name: String(fd.get('name')), email: String(fd.get('email')), phone: String(fd.get('phone')), address: String(fd.get('address')), method: String(fd.get('method')) }, T = cartTotals();
    if (d.name.trim().length < 2) return showErr(f, 'Enter your full name.'); if (!isEmail(d.email)) return showErr(f, 'Enter a valid email address.'); if (!isPhone(d.phone)) return showErr(f, 'Enter a valid phone number, like 0911223344 or +251911223344.');
    if (T.physical && d.address.trim().length < 4) return showErr(f, 'Enter a delivery address for the physical items.'); if (!T.rows.length) return showErr(f, 'Your cart is empty.');
    const bad = T.rows.find(r => r.qty > stockInfo(r.p).max); if (bad) return showErr(f, `“${bad.p.name}” has only ${stockInfo(bad.p).max} in stock.`); placeOrder(d);
  },
  profile(f) {
    const fd = new FormData(f), name = String(fd.get('name')).trim(), phone = String(fd.get('phone')).trim(); if (name.length < 2) return showErr(f, 'Enter your name.'); if (phone && !isPhone(phone)) return showErr(f, 'Enter a valid phone number.');
    ME.name = name; ME.phone = phone; ME.address = String(fd.get('address')).trim(); dbSave('users'); const s = meStudent(); if (s) { s.name = name; dbSave('students'); } renderUserArea(); toast('Profile saved.', 'ok'); renderAccount();
  },
  entity: saveEntity,
  material(f) {
    const fd = new FormData(f), title = String(fd.get('title')).trim(), file = fd.get('file'); if (!title) return showErr(f, 'Enter a title.');
    const rec = { id: uid('m'), title, courseId: String(fd.get('courseId')), type: 'PDF', fileName: slug(title) + '.pdf', date: today(), by: ME.ref || '' };
    const finish = () => { DB.materials.unshift(rec); dbSave('materials'); logActivity('Uploaded material: ' + title); (DB.students.filter(s => (DB.enroll[s.email] || []).includes(rec.courseId))).forEach(s => notify(`New material: ${title}`, s.email)); closeModal(); toast('Material uploaded.', 'ok'); refreshCurrent(true); };
    if (file && file.name) { rec.fileName = file.name; rec.type = (file.name.split('.').pop() || 'file').toUpperCase(); if (file.size <= 400 * 1024) readFileAsDataURL(file).then(d => { rec.data = d; finish(); }).catch(() => finish()); else { toast('That file is over 400 KB, so only its details were saved (demo storage limit).', 'warn'); finish(); } } else finish();
  },
  submission(f) {
    const fd = new FormData(f), text = String(fd.get('text')).trim(), file = fd.get('file'), fname = file && file.name ? file.name : ''; if (!text && !fname) return showErr(f, 'Write an answer or attach a file.');
    const aid = f.dataset.id, email = f.dataset.email; let s = DB.submissions.find(x => x.assignId === aid && x.email === email);
    if (s) Object.assign(s, { text, file: fname || s.file, date: today(), grade: null, feedback: '' }); else DB.submissions.push({ id: uid('sub'), assignId: aid, email, text, file: fname, date: today(), grade: null, feedback: '' });
    dbSave('submissions'); logActivity('Submitted: ' + byId(DB.assignments, aid).title, email); closeModal(); toast('Assignment submitted.', 'ok'); refreshCurrent(true);
  },
  assignment(f) {
    const fd = new FormData(f), title = String(fd.get('title')).trim(); if (!title) return showErr(f, 'Enter a title.'); if (!fd.get('due')) return showErr(f, 'Choose a due date.');
    const a = { id: uid('a'), courseId: String(fd.get('courseId')), title, due: String(fd.get('due')), points: Math.max(1, num(fd.get('points')) || 10), desc: String(fd.get('desc')).trim() };
    DB.assignments.push(a); dbSave('assignments'); DB.students.filter(s => (DB.enroll[s.email] || []).includes(a.courseId)).forEach(s => notify(`New assignment: ${title} (due ${niceDate(a.due)})`, s.email)); logActivity('Created assignment: ' + title); closeModal(); toast('Assignment published.', 'ok'); refreshCurrent(true);
  },
  attendance(f) {
    const date = f.dataset.date, rec = DB.attendance[date] || {}; $$('input[type=radio]:checked', f).forEach(r => { rec[r.name.replace('att_', '')] = r.value; }); DB.attendance[date] = rec; dbSave('attendance'); logActivity('Attendance saved for ' + date); closeModal(); toast('Attendance saved.', 'ok'); refreshCurrent(true);
  },
  exam: submitExam,
  examBuild(f) {
    const fd = new FormData(f), title = String(fd.get('title')).trim(); if (!title) return showErr(f, 'Enter an exam title.'); const { qs, err } = readExamForm(f); if (err) return showErr(f, err);
    const id = f.dataset.id, ex = id ? byId(DB.exams, id) : null, data = { title, courseId: String(fd.get('courseId')), minutes: Math.max(1, Math.min(240, num(fd.get('minutes')) || 10)), questions: qs };
    if (ex) Object.assign(ex, data); else DB.exams.push(Object.assign({ id: uid('e') }, data)); dbSave('exams'); logActivity('Saved exam: ' + title);
    if (!ex) DB.students.filter(s => (DB.enroll[s.email] || []).includes(data.courseId)).forEach(s => notify(`New exam available: ${title}`, s.email)); closeModal(); toast('Exam saved.', 'ok'); refreshCurrent(true);
  },
  content(f) {
    const fd = new FormData(f); Object.keys(CONTENT_DEF).forEach(k => { const v = String(fd.get(k) ?? '').trim(); if (!v || v === CONTENT_DEF[k]) delete DB.content[k]; else DB.content[k] = v; }); dbSave('content'); applyContent(document); toast('Website content saved.', 'ok');
  },
  settings(f) {
    const fd = new FormData(f), s = DB.settings; for (const n of ['facebook', 'telegram', 'youtube', 'instagram']) { const v = String(fd.get(n)).trim(); if (v && !/^https?:\/\//i.test(v)) return showErr(f, `${n}: links must start with https://`); s.social[n] = v; }
    s.delivery = Math.max(0, num(fd.get('delivery'))); s.paymentNote = String(fd.get('paymentNote')).trim(); dbSave('settings'); renderCartBadge(); toast('Settings saved.', 'ok');
  },
  imageEdit: saveImageEdit,
  user(f) {
    const fd = new FormData(f), name = String(fd.get('name')).trim(), email = String(fd.get('email')).trim().toLowerCase(); if (name.length < 2) return showErr(f, 'Enter a name.'); if (!isEmail(email)) return showErr(f, 'Enter a valid email.'); if (DB.users.some(u => u.email === email)) return showErr(f, 'That email already exists.');
    DB.users.push({ email, name, role: String(fd.get('role')), ref: '', phone: '', address: '', created: today() }); dbSave('users'); closeModal(); toast('User added. (Demo: no password is stored.)', 'ok'); refreshCurrent(true);
  }
};

/* ---- actions (everything clickable is wired here) ---- */
const refreshCurrent = () => { renderCartBadge(); const fn = RENDER[current]; if (fn) fn(); };
const ACTIONS = {
  openSearch, closeSearch, closeModal, closeLightbox, closeDrawers, openCart, openLogin: () => authModal('login'), openRegister: () => authModal('register'),
  toggleTheme: () => setTheme(document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark'),
  toggleNav() { const n = $('#mainNav'); const o = n.classList.toggle('open'); $('#navToggle').setAttribute('aria-expanded', o); },
  toggleNotif() { const p = $('#notifPanel'), open = p.hidden; closePopovers(); if (open) { renderNotifPanel(); p.hidden = false; } },
  toggleUserMenu() { const p = $('#userMenu'), open = p.hidden; closePopovers(); p.hidden = !open; },
  markNotifs() { myNotifs().forEach(n => n.read = true); dbSave('notifs'); renderNotifBadge(); renderNotifPanel(); },
  notifClick(d) { const n = byId(DB.notifs, d.id); if (n) { n.read = true; dbSave('notifs'); renderNotifBadge(); renderNotifPanel(); } },
  goto: d => { closePopovers(); goto(d.to); },
  logout() { closePopovers(); const was = current; setMe(null); toast('You have been logged out.', 'ok'); if (['portal', 'director', 'admin', 'account'].includes(was)) route(); },
  demoLogin(d) { const u = DB.users.find(x => x.email === d.email); if (u) { loginAs(u); if (d.to) goto(d.to); } },
  forgot: () => toast('Password reset needs a server and an email service. It is not available in this demo.', 'warn'),
  confirmYes() { const fn = pendingConfirm; pendingConfirm = null; if (fn) fn(); },
  toTop: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
  social(d) { const url = DB.settings.social[d.net]; if (url) window.open(url, '_blank', 'noopener'); else toast(ME && ME.role === 'admin' ? 'No link yet. Add it in Admin → Website settings.' : 'This social media link has not been added yet.', 'warn'); },
  focusContact() { goto('contact'); setTimeout(() => { const e = $('#cMsg'); if (e) e.focus(); }, 80); },
  contactTeacher(d) { const tc = byId(DB.teachers, d.id); goto('contact'); setTimeout(() => { $('#cMsg').value = `Message for ${tc ? tc.name : 'the teacher'}:\n`; $('#cMsg').focus(); }, 80); },
  goAccount(d) { if (!ME) return requireLogin('Log in to see your orders and profile.'); acctTab = d.tab || 'profile'; closeModal(); if (current === 'account') renderAccount(); else goto('account'); },
  goGallery: () => goto('gallery'),
  /* store */
  productDetail: d => productDetail(d.id), addCart: d => addToCart(d.id), buyNow(d) { if (addToCart(d.id, 1, true)) openCheckout(); },
  qtyUp: d => changeQty(d.id, 1), qtyDown: d => changeQty(d.id, -1), removeCart: d => removeFromCart(d.id), clearCart() { DB.cart = []; saveCart(); },
  checkout: openCheckout, receipt: d => receiptPdf(d.id), downloadPurchase: d => downloadPurchase(d.id, d.order),
  storeCat(d) { stF.cat = d.cat; renderStore(); }, acctTab(d) { acctTab = d.tab; renderAccount(); },
  /* courses & lms */
  courseDetail: d => courseDetail(d.id), enroll: d => enroll(d.id), courseCat(d) { cF.cat = d.cat; renderCourses(); },
  openLesson: d => lessonModal(d.course, d.id), toggleLesson: d => toggleLesson(d.course, d.id),
  downloadLesson(d) { const c = byId(DB.courses, d.course), l = c && c.lessons.find(x => x.id === d.id); if (l) downloadPdf(l.title, [c.title, '', l.text, '', 'Sample lesson file generated in your browser.'], slug(l.title) + '.pdf'); },
  certificate: d => certificate(d.id), certDownload: d => certificatePng(d.id), takeExam: d => takeExam(d.id), downloadMaterial: d => downloadMaterial(d.id),
  portalView(d) { portalView = d.view; renderPortal(); }, submitAssignment: d => submitAssignment(d.id), createAssignment, gradeSub: d => gradeSub(d.id), uploadMaterial, examBuilder: d => examBuilder(d.id || ''),
  attendanceModal: d => attendanceModal(d.date), attAll() { $$('input[type=radio][value=P]', $('#modal')).forEach(r => r.checked = true); },
  reportCard: d => reportCard(d.id), reportPdf: d => reportPdf(d.id), removeQ(d, el) { const b = el.closest('.qb'); if (b) b.remove(); },
  addQ(d) { $('#qList').insertAdjacentHTML('beforeend', qBlock(d.type)); hydrateIcons($('#qList')); },
  /* library, projects, news */
  libCat(d) { lF.cat = d.cat; renderLibrary(); }, libPreview: d => libPreview(d.id), libDownload: d => libDownload(d.id),
  projCat(d) { pF.cat = d.cat; renderProjects(); }, projectDetail: d => projectDetail(d.id), newsType(d) { nF.type = d.cat; renderNews(); }, newsOpen: d => newsOpen(d.id),
  dlPlan: () => downloadPdf('Backend and security plan', PLAN_LINES, 'strivers-backend-plan.pdf'), dlSchema() { saveBlob(new Blob([SQL_SCHEMA], { type: 'text/plain' }), 'strivers-schema.sql'); toast('Downloaded strivers-schema.sql', 'ok'); },
  searchGo: d => searchGo(d.kind, d.id),
  /* crud + admin */
  entityAdd: d => entityForm(d.ent), entityEdit: d => entityForm(d.ent, d.id), entityDelete: d => deleteEntity(d.ent, d.id),
  admTab(d) { admTab = d.tab; admQ = ''; if (current !== 'admin') goto('admin'); else renderAdminMain(); },
  delResult(d) { confirmBox('Delete this exam result?', () => { DB.results = DB.results.filter(r => r.id !== d.id); dbSave('results'); closeModal(); renderAdminMain(); }, 'Delete'); },
  verifyPay(d) { const o = byId(DB.orders, d.id); if (o) setOrderStatus(o.id, o.status === 'Awaiting payment' ? 'Payment verified' : o.status); if (o) { o.verified = true; dbSave('orders'); renderAdminMain(); } },
  async gatewayCheck(d) { const r = await PaymentGateway.verify(byId(DB.orders, d.id)); toast(r.ok ? 'Verified by gateway.' : r.reason, r.ok ? 'ok' : 'warn'); },
  orderView: d => orderView(d.id), orderDelete(d) { confirmBox('Delete this order record?', () => { DB.orders = DB.orders.filter(o => o.id !== d.id); dbSave('orders'); closeModal(); renderAdminMain(); }, 'Delete'); },
  userAdd() { openModal(`<h2 id="modalTitle">Add user</h2><form class="form" data-form="user" novalidate><label for="uaName">Full name</label><input id="uaName" name="name" required><label for="uaEmail">Email</label><input id="uaEmail" name="email" type="email" required><label for="uaRole">Role</label><select id="uaRole" name="role">${ROLES.map(r => `<option>${r}</option>`).join('')}</select><p class="err" role="alert" hidden></p><button class="btn btn-primary" type="submit">Add user</button></form>`, 'narrow'); },
  userDelete(d) { confirmBox('Delete this user account?', () => { DB.users = DB.users.filter(u => u.email !== d.email); dbSave('users'); closeModal(); renderAdminMain(); }, 'Delete'); },
  contentReset() { confirmBox('Reset all website text to the defaults?', () => { DB.content = {}; dbSave('content'); applyContent(document); closeModal(); renderAdminMain(); toast('Content reset.', 'ok'); }, 'Reset'); },
  delMessage(d) { DB.messages = DB.messages.filter(m => m.id !== d.id); dbSave('messages'); renderAdminMain(); },
  exportSubs() { saveBlob(new Blob(['email,date\n' + DB.subscribers.map(s => `${s.email},${s.date}`).join('\n')], { type: 'text/csv' }), 'subscribers.csv'); },
  exportData() { const o = {}; Object.keys(DB).forEach(k => o[k] = DB[k]); o.imageState = { removed: IMGSTATE.removed, folders: IMGSTATE.folders, uploads: IMGSTATE.added.length }; saveBlob(new Blob([JSON.stringify(o, null, 2)], { type: 'application/json' }), 'strivers-demo-data.json'); toast('Data exported.', 'ok'); },
  resetDemo() { confirmBox('Erase every demo record (users, orders, uploads, settings) and start over?', () => { Object.keys(MEM).forEach(k => delete MEM[k]); try { Object.keys(localStorage).filter(k => k.startsWith('sa_')).forEach(k => localStorage.removeItem(k)); } catch (e) { /* ignore */ } location.hash = '#home'; location.reload(); }, 'Erase and reset'); },
  /* image library */
  galleryCat(d) { gF.cat = d.cat; renderGallery(); }, copyImage: d => copyImage(d.id), downloadImage: d => downloadImage(d.id), copyImageUrl: d => copyImageUrl(d.id), viewImage: d => viewImage(d.id), imageInfo: d => imageInfo(d.id),
  selectAll() { galleryList().forEach(i => SEL.add(i.id)); syncSelection(); toast(`${SEL.size} images selected.`); }, deselectAll() { SEL.clear(); syncSelection(); },
  copySelectedLinks() { if (!SEL.size) return toast('Select images first.', 'warn'); const links = [...SEL].map(id => getImg(id)).filter(Boolean).map(imgUrl); copyText(links.join('\n')).then(() => toast(`${links.length} image link${links.length > 1 ? 's' : ''} copied.`, 'ok')); },
  downloadSelected() { const l = [...SEL].map(getImg).filter(Boolean); if (!l.length) return toast('Select images first.', 'warn'); if (l.length === 1) return downloadImage(l[0].id); zipImages(l, 'strivers-selected-images.zip'); },
  zipAll: () => zipImages(IMGS.slice(), 'strivers-academy-all-images.zip'),
  uploadGo: () => uploadFiles(($('#upFiles') || {}).files), createFolder, addExternal, moveSelected, deleteSelected: () => deleteImages([...SEL]), deleteImage: d => deleteImages([d.id]),
  restoreBuiltIn() { confirmBox('Bring back all deleted built-in images and undo edits to them? Your uploads are kept.', () => { IMGSTATE.removed = []; IMGSTATE.edits = {}; saveImages(); closeModal(); renderGallery(); hydrateImages(); toast('Built-in images restored.', 'ok'); }, 'Restore'); }
};
const CHANGES = {
  attDate: (el) => attendanceModal(el.value || today()),
  selImg: (el) => { el.checked ? SEL.add(el.dataset.id) : SEL.delete(el.dataset.id); syncSelection(); },
  replaceImage: (el) => replaceImage(el.dataset.id, el.files[0]),
  orderStatus: (el) => setOrderStatus(el.dataset.id, el.value),
  userRole(el) { const u = DB.users.find(x => x.email === el.dataset.email); if (u) { u.role = el.value; dbSave('users'); toast(`${u.name} is now ${u.role}.`, 'ok'); } },
  permToggle(el) { const p = DB.perms[el.dataset.role] = DB.perms[el.dataset.role] || {}; p[el.dataset.feature] = el.checked; dbSave('perms'); toast('Permission updated.', 'ok'); applyRoleUI(); }
};
const INPUTS = { admSearch(el) { admQ = el.value; $('#admTable').innerHTML = crudTable(el.dataset.ent); hydrateImages($('#admTable')); hydrateIcons($('#admTable')); }, admOrders(el) { admQ = el.value; $('#admTable').innerHTML = ordersTable(); hydrateIcons($('#admTable')); } };

/* ---- router ---- */
const PAGES = ['home', 'about', 'learning', 'courses', 'library', 'store', 'projects', 'gallery', 'teachers', 'portal', 'director', 'admin', 'news', 'account', 'contact', 'privacy', 'terms', 'accessibility', '404'];
const TITLES = { home: 'Home', about: 'About Us', learning: 'Learning Center', courses: 'Courses', library: 'Digital Library', store: 'Online Store', projects: 'My Projects', gallery: 'Image & Media Library', teachers: 'Teachers', portal: 'Student Portal', director: "Director's Dashboard", admin: 'Administration', news: 'News', account: 'My Account', contact: 'Contact Us', privacy: 'Privacy Policy', terms: 'Terms & Conditions', accessibility: 'Accessibility', '404': 'Page not found' };
const RENDER = { home: renderHome, learning: renderLearning, courses: renderCourses, library: renderLibrary, store: renderStore, projects: renderProjects, gallery: renderGallery, teachers: renderTeachers, portal: renderPortal, director: renderDirector, admin: renderAdmin, news: renderNews, account: renderAccount };
let current = 'home';
function route() {
  let h = (location.hash || '#home').slice(1).split('/')[0] || 'home'; if (!PAGES.includes(h)) h = '404';
  current = h; closeDrawers(); closePopovers(); stopExam();
  $$('.page').forEach(p => { p.hidden = p.dataset.route !== h; });
  $$('.nav-link').forEach(a => { const on = a.dataset.route === h || (h === 'news' && false); a.classList.toggle('active', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const page = $('#page-' + h); if (RENDER[h]) RENDER[h](); applyContent(page); hydrateIcons(page); hydrateImages(page);
  document.title = (h === 'home' ? 'STRIVERS ACADEMY LEARNING MANAGEMENT SYSTEM' : TITLES[h] + ' · STRIVERS ACADEMY');
  $('#mainNav').classList.remove('open'); $('#navToggle').setAttribute('aria-expanded', 'false'); window.scrollTo(0, 0);
}

/* ---- boot ---- */
function bindEvents() {
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-act]');
    if (!e.target.closest('.pop-wrap')) closePopovers();
    if (e.target.id === 'modal') return closeModal(); if (e.target.id === 'lightbox') return closeLightbox(); if (e.target.id === 'searchOverlay') return closeSearch();
    if (!el) return; const fn = ACTIONS[el.dataset.act];
    if (!fn) { console.warn('No handler for data-act="' + el.dataset.act + '"'); toast('This button is not connected yet.', 'warn'); return; }
    if (el.tagName === 'A') e.preventDefault(); fn(el.dataset, el, e);
  });
  document.addEventListener('submit', e => { const f = e.target.closest('form[data-form]'); if (!f) return; e.preventDefault(); const h = FORMS[f.dataset.form]; if (h) h(f); });
  document.addEventListener('change', e => {
    const el = e.target.closest('[data-change]'); if (el && CHANGES[el.dataset.change]) CHANGES[el.dataset.change](el);
    if (e.target.id === 'selAllBox') { const on = e.target.checked; galleryList().forEach(i => on ? SEL.add(i.id) : SEL.delete(i.id)); syncSelection(); }
    if (e.target.id === 'langSel') { LANG = e.target.value; Store.set('lang', LANG); applyI18n(); renderUserArea(); refreshCurrent(); }
    if (e.target.id === 'storeSort') { stF.sort = e.target.value; renderStore(); } if (e.target.id === 'storeStock') { stF.stock = e.target.checked; renderStore(); } if (e.target.id === 'storeDeals') { stF.deals = e.target.checked; renderStore(); }
    if (e.target.id === 'gallerySort') { gF.sort = e.target.value; renderGallery(); }
  });
  document.addEventListener('input', e => {
    const el = e.target.closest('[data-input]'); if (el && INPUTS[el.dataset.input]) return INPUTS[el.dataset.input](el);
    const id = e.target.id;
    if (id === 'globalSearch') runSearch(e.target.value); else if (id === 'courseSearch') { cF.q = e.target.value.trim().toLowerCase(); renderCourses(); } else if (id === 'libSearch') { lF.q = e.target.value.trim().toLowerCase(); renderLibrary(); }
    else if (id === 'storeSearch') { stF.q = e.target.value.trim().toLowerCase(); renderStore(); } else if (id === 'gallerySearch') { gF.q = e.target.value.trim(); renderGallery(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') { if (!$('#lightbox').hidden) closeLightbox(); else if (!$('#modal').hidden) closeModal(); else if (!$('#searchOverlay').hidden) closeSearch(); else if (!$('#cartDrawer').hidden) closeDrawers(); else closePopovers(); }
    if ((e.key === '/' || (e.key === 'k' && (e.ctrlKey || e.metaKey))) && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); openSearch(); }
    if (e.key === 'Tab' && !$('#modal').hidden) { const f = $$('button:not([disabled]),input:not([disabled]):not([type=hidden]),select,textarea,a[href]', $('#modalCard')).filter(x => x.offsetParent !== null); if (f.length) { const first = f[0], last = f[f.length - 1]; if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); } else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); } } }
  });
  window.addEventListener('hashchange', route);
  window.addEventListener('scroll', () => { $('#toTop').hidden = window.scrollY < 700; }, { passive: true });
}
function boot() {
  LANG = Store.get('lang', 'en'); setTheme(Store.get('theme', null) || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  loadAll(); rebuildImages(); captureContentDefaults(); loadMe(); applyContent(); hydrateIcons(); hydrateImages(); applyI18n(); renderUserArea(); renderCartBadge(); renderNotifBadge(); applyRoleUI();
  $('#yr').textContent = new Date().getFullYear(); bindEvents(); route();
  const hide = () => { const s = $('#splash'); if (s) { s.classList.add('done'); setTimeout(() => s.remove(), 700); } };
  if (document.readyState === 'complete') setTimeout(hide, 400); else window.addEventListener('load', () => setTimeout(hide, 400)); setTimeout(hide, 2500);
}
window.SA = { ACTIONS, FORMS, CHANGES, DB, PAGES, get images() { return IMGS; }, zipImages, makeZip, crc32, makePdf, getImg, imgUrl, PaymentGateway };
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
