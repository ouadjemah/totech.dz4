import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { ALGIERS_UNIVERSITIES, INITIAL_WILAYAS } from './data/wilayas.js';
import { INITIAL_ORDERS, INITIAL_PRODUCTS, INITIAL_REVIEWS, PROMO_CODES } from './data/seed.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DATA_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DATA_DIR, 'db.json');

function createInitialDb() {
  return {
    products: structuredClone(INITIAL_PRODUCTS),
    wilayas: structuredClone(INITIAL_WILAYAS),
    universities: structuredClone(ALGIERS_UNIVERSITIES),
    promoCodes: structuredClone(PROMO_CODES),
    reviews: structuredClone(INITIAL_REVIEWS),
    orders: structuredClone(INITIAL_ORDERS),
    meta: {
      storeName: 'TOTECH.DZ',
      instagramHandle: '@totech.dz',
      facebookPage: 'Totech Dz',
      followersCount: 1037,
      postsCount: 27,
      adminPin: process.env.ADMIN_PIN || '2026',
    },
  };
}

export function readDb() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    const initial = createInitialDb();
    writeDb(initial);
    return initial;
  }
  const raw = fs.readFileSync(DB_PATH, 'utf-8');
  return JSON.parse(raw);
}

export function writeDb(db) {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  const tempPath = `${DB_PATH}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tempPath, DB_PATH);
}

export function normalizeAlgerianPhone(input) {
  if (!input || typeof input !== 'string') return null;
  let cleaned = input.replace(/[\s\-().]/g, '');
  if (cleaned.startsWith('+213')) {
    cleaned = '0' + cleaned.slice(4);
  } else if (cleaned.startsWith('00213')) {
    cleaned = '0' + cleaned.slice(5);
  }
  if (/^0[567]\d{8}$/.test(cleaned)) {
    return cleaned;
  }
  return null;
}

export function evaluatePromo(db, code, subtotal) {
  if (!code || typeof code !== 'string') {
    return { valid: false, discount: 0, promo: null, message: 'Code promo vide.' };
  }
  const normalized = code.trim().toUpperCase();
  const promo = db.promoCodes.find((p) => p.code.toUpperCase() === normalized);
  if (!promo) {
    return { valid: false, discount: 0, promo: null, message: 'Code promo invalide ou expiré.' };
  }
  if (subtotal < promo.minSubtotal) {
    return {
      valid: false,
      discount: 0,
      promo: null,
      message: `Minimum d'achat requis : ${promo.minSubtotal} DA pour ${promo.code}.`,
    };
  }
  const discount =
    promo.type === 'percent'
      ? Math.round((subtotal * promo.value) / 100)
      : Math.min(subtotal, promo.value);
  return {
    valid: true,
    discount,
    promo,
    message: `Code ${promo.code} appliqué (${promo.label}).`,
  };
}
