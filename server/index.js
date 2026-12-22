import cors from 'cors';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { evaluatePromo, normalizeAlgerianPhone, readDb, writeDb } from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const DIST_DIR = path.join(ROOT_DIR, 'dist');

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json({ limit: '1mb' }));

// Ensure DB initializes cleanly on boot
readDb();

function requireAdmin(req, res, next) {
  const db = readDb();
  const pin = String(req.headers['x-admin-pin'] || '');
  if (pin !== String(db.meta.adminPin)) {
    return res.status(401).json({ error: 'Code PIN gérant incorrect.' });
  }
  return next();
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'totech-dz-api', timestamp: new Date().toISOString() });
});

app.get('/api/storefront', (_req, res) => {
  const db = readDb();
  res.json({
    products: db.products,
    wilayas: db.wilayas,
    universities: db.universities,
    reviews: db.reviews,
    store: {
      storeName: db.meta.storeName,
      instagramHandle: db.meta.instagramHandle,
      facebookPage: db.meta.facebookPage,
      followersCount: db.meta.followersCount,
      postsCount: db.meta.postsCount,
    },
    promoHints: db.promoCodes.map((p) => ({ code: p.code, label: p.label })),
  });
});

// Products
app.get('/api/products', (req, res) => {
  const db = readDb();
  const { category, device, promoOnly, q, sort } = req.query;
  let list = [...db.products];

  if (category && category !== 'Tout') {
    list = list.filter((p) => p.category === category);
  }
  if (device && device !== 'Tout') {
    list = list.filter((p) => p.deviceGroup.includes(String(device)));
  }
  if (promoOnly === 'true') {
    list = list.filter((p) => Boolean(p.originalPrice && p.originalPrice > p.price));
  }
  if (q && String(q).trim()) {
    const query = String(q).trim().toLowerCase();
    list = list.filter(
      (p) =>
        p.name.toLowerCase().includes(query) ||
        p.category.toLowerCase().includes(query) ||
        p.shortDescription.toLowerCase().includes(query) ||
        p.compatibility.some((c) => c.toLowerCase().includes(query))
    );
  }

  if (sort === 'price_asc') {
    list.sort((a, b) => a.price - b.price);
  } else if (sort === 'price_desc') {
    list.sort((a, b) => b.price - a.price);
  } else if (sort === 'rating') {
    list.sort((a, b) => b.rating - a.rating);
  } else {
    list.sort((a, b) => Number(b.featured) - Number(a.featured) || b.reviewCount - a.reviewCount);
  }

  res.json(list);
});

app.post('/api/products', requireAdmin, (req, res) => {
  const db = readDb();
  const body = req.body || {};
  if (!body.name || !body.category || Number(body.price) <= 0) {
    return res.status(400).json({ error: 'Nom, catégorie et prix valide obligatoires.' });
  }

  const slugBase = String(body.name)
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

  const newProduct = {
    id: `prod-${Date.now()}`,
    slug: `${slugBase}-${Date.now().toString().slice(-4)}`,
    name: String(body.name).trim(),
    category: String(body.category),
    deviceGroup: String(body.deviceGroup || 'Phone & PC'),
    price: Math.round(Number(body.price)),
    originalPrice: body.originalPrice ? Math.round(Number(body.originalPrice)) : null,
    promoTag: body.promoTag ? String(body.promoTag).trim() : null,
    badge: body.badge ? String(body.badge).trim() : 'Nouveau',
    image: body.image || '/images/hero-studio.jpg',
    stock: Math.max(0, Math.round(Number(body.stock ?? 10))),
    featured: Boolean(body.featured),
    rating: 5.0,
    reviewCount: 1,
    colors: Array.isArray(body.colors) && body.colors.length ? body.colors : ['Standard'],
    compatibility:
      Array.isArray(body.compatibility) && body.compatibility.length
        ? body.compatibility
        : ['Universel'],
    shortDescription:
      String(body.shortDescription || '').trim() ||
      'Accessoire tech testé et sélectionné par TOTECH.DZ.',
    specs:
      Array.isArray(body.specs) && body.specs.length
        ? body.specs
        : ['Qualité garantie TOTECH.DZ', 'Expédition 58 wilayas'],
  };

  db.products.unshift(newProduct);
  writeDb(db);
  return res.status(201).json(newProduct);
});

app.put('/api/products/:id', requireAdmin, (req, res) => {
  const db = readDb();
  const idx = db.products.findIndex((p) => p.id === req.params.id);
  if (idx === -1) {
    return res.status(404).json({ error: 'Produit introuvable.' });
  }
  const current = db.products[idx];
  const body = req.body || {};

  db.products[idx] = {
    ...current,
    name: body.name !== undefined ? String(body.name).trim() : current.name,
    category: body.category !== undefined ? String(body.category) : current.category,
    deviceGroup: body.deviceGroup !== undefined ? String(body.deviceGroup) : current.deviceGroup,
    price: body.price !== undefined ? Math.max(100, Math.round(Number(body.price))) : current.price,
    originalPrice:
      body.originalPrice !== undefined
        ? body.originalPrice
          ? Math.round(Number(body.originalPrice))
          : null
        : current.originalPrice,
    stock: body.stock !== undefined ? Math.max(0, Math.round(Number(body.stock))) : current.stock,
    featured: body.featured !== undefined ? Boolean(body.featured) : current.featured,
    promoTag: body.promoTag !== undefined ? body.promoTag : current.promoTag,
    shortDescription:
      body.shortDescription !== undefined
        ? String(body.shortDescription).trim()
        : current.shortDescription,
  };

  writeDb(db);
  return res.json(db.products[idx]);
});

app.delete('/api/products/:id', requireAdmin, (req, res) => {
  const db = readDb();
  const before = db.products.length;
  db.products = db.products.filter((p) => p.id !== req.params.id);
  if (db.products.length === before) {
    return res.status(404).json({ error: 'Produit introuvable.' });
  }
  writeDb(db);
  return res.json({ deleted: true });
});

// Wilayas
app.get('/api/wilayas', (_req, res) => {
  const db = readDb();
  res.json({ wilayas: db.wilayas, universities: db.universities });
});

app.put('/api/wilayas/:code', requireAdmin, (req, res) => {
  const db = readDb();
  const idx = db.wilayas.findIndex((w) => w.code === req.params.code);
  if (idx === -1) {
    return res.status(404).json({ error: 'Wilaya introuvable.' });
  }
  const { stopDeskPrice, homeDeliveryPrice, delay } = req.body || {};
  if (stopDeskPrice !== undefined) {
    db.wilayas[idx].stopDeskPrice = Math.max(0, Math.round(Number(stopDeskPrice)));
  }
  if (homeDeliveryPrice !== undefined) {
    db.wilayas[idx].homeDeliveryPrice = Math.max(0, Math.round(Number(homeDeliveryPrice)));
  }
  if (delay !== undefined && String(delay).trim()) {
    db.wilayas[idx].delay = String(delay).trim();
  }
  writeDb(db);
  return res.json(db.wilayas[idx]);
});

// Promo code validation
app.post('/api/promo/validate', (req, res) => {
  const db = readDb();
  const { code, subtotal } = req.body || {};
  const result = evaluatePromo(db, code, Number(subtotal || 0));
  if (!result.valid) {
    return res.status(400).json(result);
  }
  return res.json(result);
});

// Reviews (Feed Back)
app.get('/api/reviews', (_req, res) => {
  const db = readDb();
  res.json(db.reviews);
});

app.post('/api/reviews', (req, res) => {
  const db = readDb();
  const { author, wilaya, productName, rating, comment } = req.body || {};
  if (!author || !comment || String(comment).trim().length < 6) {
    return res.status(400).json({ error: 'Veuillez renseigner votre nom et un avis détaillé.' });
  }
  const review = {
    id: `rev-${Date.now()}`,
    author: String(author).trim(),
    wilaya: String(wilaya || 'Algérie').trim(),
    productName: String(productName || 'Accessoire TOTECH.DZ').trim(),
    rating: Math.min(5, Math.max(1, Math.round(Number(rating || 5)))),
    comment: String(comment).trim(),
    date: new Date().toISOString().slice(0, 10),
    verified: true,
  };
  db.reviews.unshift(review);
  writeDb(db);
  return res.status(201).json(review);
});

// Orders (Customer Checkout + Tracking + Admin)
app.post('/api/orders', (req, res) => {
  const db = readDb();
  const {
    customerName,
    phone,
    wilayaCode,
    deliveryMode,
    universityId,
    address,
    items,
    promoCode,
    notes,
  } = req.body || {};

  if (!customerName || String(customerName).trim().length < 2) {
    return res.status(400).json({ error: 'Veuillez indiquer votre nom complet.' });
  }

  const normalizedPhone = normalizeAlgerianPhone(phone);
  if (!normalizedPhone) {
    return res.status(400).json({
      error: 'Numéro de téléphone algérien invalide (ex: 0550 12 34 56, 06... ou 07...).',
    });
  }

  const wilaya = db.wilayas.find((w) => w.code === String(wilayaCode));
  if (!wilaya) {
    return res.status(400).json({ error: 'Veuillez sélectionner une wilaya valide (01–58).' });
  }

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Votre panier est vide.' });
  }

  const resolvedItems = [];
  let subtotal = 0;

  for (const item of items) {
    const product = db.products.find((p) => p.id === item.productId);
    if (!product) {
      return res.status(400).json({ error: `Produit introuvable : ${item.productId}` });
    }
    const qty = Math.max(1, Math.min(20, Math.round(Number(item.quantity || 1))));
    if (product.stock < qty) {
      return res.status(400).json({
        error: `Stock insuffisant pour "${product.name}" (disponible : ${product.stock}).`,
      });
    }
    subtotal += product.price * qty;
    resolvedItems.push({
      productId: product.id,
      name: product.name,
      color: item.color || product.colors[0] || 'Standard',
      price: product.price,
      quantity: qty,
      image: product.image,
    });
  }

  let deliveryFee = wilaya.stopDeskPrice;
  let universityName = null;
  let resolvedAddress = String(address || '').trim();

  if (deliveryMode === 'university') {
    if (wilaya.code !== '16') {
      return res.status(400).json({
        error: 'La livraison gratuite universitaire est uniquement disponible pour la wilaya 16 (Alger).',
      });
    }
    const uni = db.universities.find((u) => u.id === universityId);
    if (!uni) {
      return res.status(400).json({ error: 'Veuillez sélectionner votre université à Alger.' });
    }
    deliveryFee = 0;
    universityName = uni.name;
    if (!resolvedAddress) {
      resolvedAddress = `Point de remise : ${uni.name}`;
    }
  } else if (deliveryMode === 'home') {
    deliveryFee = wilaya.homeDeliveryPrice;
    if (!resolvedAddress) {
      return res.status(400).json({ error: 'Veuillez indiquer votre commune et adresse complète.' });
    }
  } else {
    if (!resolvedAddress) {
      resolvedAddress = `Bureau Stop Desk — ${wilaya.name}`;
    }
  }

  let discount = 0;
  let appliedPromo = null;
  if (promoCode && String(promoCode).trim()) {
    const promoEval = evaluatePromo(db, promoCode, subtotal);
    if (!promoEval.valid) {
      return res.status(400).json({ error: promoEval.message });
    }
    discount = promoEval.discount;
    appliedPromo = promoEval.promo.code;
  }

  // Decrement stock
  for (const rItem of resolvedItems) {
    const prod = db.products.find((p) => p.id === rItem.productId);
    if (prod) {
      prod.stock = Math.max(0, prod.stock - rItem.quantity);
    }
  }

  const total = Math.max(0, subtotal - discount + deliveryFee);
  const randomSuffix = Math.floor(1000 + Math.random() * 9000);
  const order = {
    id: `ord-${Date.now()}`,
    ref: `TT-2026-${randomSuffix}`,
    customerName: String(customerName).trim(),
    phone: normalizedPhone,
    wilayaCode: wilaya.code,
    wilayaName: wilaya.name,
    deliveryMode: deliveryMode || 'stopdesk',
    universityId: universityId || null,
    universityName,
    address: resolvedAddress,
    items: resolvedItems,
    subtotal,
    discount,
    promoCode: appliedPromo,
    deliveryFee,
    total,
    status: 'pending',
    notes: String(notes || '').trim(),
    createdAt: new Date().toISOString(),
  };

  db.orders.unshift(order);
  writeDb(db);
  return res.status(201).json(order);
});

app.get('/api/orders/track', (req, res) => {
  const db = readDb();
  const ref = String(req.query.ref || '').trim().toUpperCase();
  const phoneInput = String(req.query.phone || '').trim();

  if (!ref) {
    return res.status(400).json({ error: 'Veuillez saisir la référence de commande (ex: TT-2026-1001).' });
  }

  const order = db.orders.find((o) => o.ref.toUpperCase() === ref);
  if (!order) {
    return res.status(404).json({ error: `Aucune commande trouvée avec la référence ${ref}.` });
  }

  if (phoneInput) {
    const normalized = normalizeAlgerianPhone(phoneInput);
    if (!normalized || normalized !== order.phone) {
      return res.status(403).json({
        error: 'Le numéro de téléphone ne correspond pas à cette référence de commande.',
      });
    }
  }

  return res.json({
    ref: order.ref,
    customerName: order.customerName,
    wilayaCode: order.wilayaCode,
    wilayaName: order.wilayaName,
    deliveryMode: order.deliveryMode,
    universityName: order.universityName,
    items: order.items,
    subtotal: order.subtotal,
    discount: order.discount,
    deliveryFee: order.deliveryFee,
    total: order.total,
    status: order.status,
    createdAt: order.createdAt,
  });
});

// Admin endpoints
app.post('/api/admin/verify', (req, res) => {
  const db = readDb();
  const { pin } = req.body || {};
  if (String(pin || '') === String(db.meta.adminPin)) {
    return res.json({ ok: true });
  }
  return res.status(401).json({ ok: false, error: 'Code PIN invalide (démo : 2026).' });
});

app.get('/api/orders', requireAdmin, (_req, res) => {
  const db = readDb();
  res.json(db.orders);
});

app.patch('/api/orders/:id/status', requireAdmin, (req, res) => {
  const db = readDb();
  const order = db.orders.find((o) => o.id === req.params.id);
  if (!order) {
    return res.status(404).json({ error: 'Commande introuvable.' });
  }
  const allowed = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  const { status } = req.body || {};
  if (!allowed.includes(status)) {
    return res.status(400).json({ error: 'Statut invalide.' });
  }
  order.status = status;
  writeDb(db);
  return res.json(order);
});

app.get('/api/stats', requireAdmin, (_req, res) => {
  const db = readDb();
  const validOrders = db.orders.filter((o) => o.status !== 'cancelled');
  const totalRevenue = validOrders.reduce((acc, o) => acc + o.total, 0);
  const pendingCount = db.orders.filter((o) => o.status === 'pending').length;
  const universityDeliveries = db.orders.filter((o) => o.deliveryMode === 'university').length;
  const lowStockProducts = db.products.filter((p) => p.stock <= 10);

  const wilayaCounts = {};
  for (const o of validOrders) {
    const key = `${o.wilayaCode} - ${o.wilayaName}`;
    wilayaCounts[key] = (wilayaCounts[key] || 0) + 1;
  }

  res.json({
    totalRevenue,
    ordersCount: db.orders.length,
    pendingCount,
    universityDeliveries,
    productsCount: db.products.length,
    lowStockCount: lowStockProducts.length,
    topWilayas: Object.entries(wilayaCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([name, count]) => ({ name, count })),
  });
});

// Serve built production frontend if dist exists
if (fs.existsSync(DIST_DIR)) {
  app.use(express.static(DIST_DIR));
  app.get('/{*splat}', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    return res.sendFile(path.join(DIST_DIR, 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`TOTECH.DZ API listening on http://localhost:${PORT}`);
});
