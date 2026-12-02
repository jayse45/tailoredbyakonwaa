import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

function getDataDir() {
  const dir = process.env.DATA_DIR || path.join(ROOT_DIR, 'data');
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return dir;
}

function readJsonFile(fileName, fallback) {
  const filePath = path.join(getDataDir(), fileName);
  if (!fs.existsSync(filePath)) return fallback;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonFile(fileName, data) {
  const filePath = path.join(getDataDir(), fileName);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), 'utf8');
}

export function getCurrentMonthKey() {
  return new Date().toISOString().slice(0, 7);
}

export function normalizeRef(ref) {
  return String(ref || '').trim().replace(/^#/, '').toUpperCase();
}

export function generateOrderRef() {
  const orders = readJsonFile('orders.json', []);
  const existing = new Set(orders.map((o) => normalizeRef(o.ref)));
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

  for (let attempt = 0; attempt < 25; attempt += 1) {
    let suffix = '';
    const bytes = crypto.randomBytes(4);
    for (let i = 0; i < 4; i += 1) {
      suffix += alphabet[bytes[i] % alphabet.length];
    }
    const candidate = `ORD-${suffix}`;
    if (!existing.has(candidate)) return candidate;
  }

  return `ORD-${Date.now().toString(36).toUpperCase().slice(-5)}`;
}

export function createOrder({
  items = [],
  currency = 'GHS',
  total,
  customerName = '',
  deliveryNote = '',
  source = 'website',
  customerPhone = '',
  ref
}) {
  const orders = readJsonFile('orders.json', []);
  const normalizedRef = ref ? normalizeRef(ref) : generateOrderRef();
  const computedTotal = items.reduce(
    (sum, item) => sum + Math.max(1, Number(item.qty || item.yards || 1)) * Number(item.priceGhs || item.price || 0),
    0
  );
  const finalTotal = total !== undefined ? Number(total) : Number(computedTotal.toFixed(2));
  const now = new Date().toISOString();

  const order = {
    ref: normalizedRef,
    source,
    status: source === 'whatsapp_catalog' ? 'RECEIVED_CATALOG' : 'PENDING_WHATSAPP',
    items: items.map((item) => ({
      id: item.id || item.product_retailer_id || '',
      name: String(item.name || item.product_retailer_id || 'Atelier Piece'),
      category: item.category || 'tailoring',
      qty: Math.max(1, Number(item.qty || item.yards || item.quantity || 1)),
      priceGhs: Number(item.priceGhs || item.price || item.item_price || 0),
      meta: item.meta || ''
    })),
    currency,
    total: finalTotal,
    customerName: String(customerName || '').trim(),
    deliveryNote: String(deliveryNote || '').trim(),
    customerPhone: String(customerPhone || '').trim(),
    createdAt: now,
    updatedAt: now
  };

  orders.push(order);
  writeJsonFile('orders.json', orders);
  return order;
}

export function getOrderByRef(ref) {
  const target = normalizeRef(ref);
  if (!target) return null;
  const orders = readJsonFile('orders.json', []);
  return orders.find((o) => normalizeRef(o.ref) === target) || null;
}

export function updateOrder(ref, patch) {
  const target = normalizeRef(ref);
  const orders = readJsonFile('orders.json', []);
  const index = orders.findIndex((o) => normalizeRef(o.ref) === target);
  if (index === -1) return null;

  orders[index] = {
    ...orders[index],
    ...patch,
    ref: orders[index].ref,
    updatedAt: new Date().toISOString()
  };

  writeJsonFile('orders.json', orders);
  return orders[index];
}

export function listOrders() {
  const orders = readJsonFile('orders.json', []);
  return [...orders].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function logEnquiry({ from, customerName = '', text = '', messageId = '' }) {
  const enquiries = readJsonFile('enquiries.json', []);
  const entry = {
    id: messageId || `enq_${Date.now()}`,
    from: String(from || ''),
    customerName: String(customerName || '').trim(),
    text: String(text || ''),
    createdAt: new Date().toISOString()
  };
  enquiries.push(entry);
  writeJsonFile('enquiries.json', enquiries);
  return entry;
}

export function listEnquiries() {
  const enquiries = readJsonFile('enquiries.json', []);
  return [...enquiries].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
}

export function getMonthlyUsage(monthKey = getCurrentMonthKey()) {
  const usage = readJsonFile('usage.json', {});
  return Number(usage[monthKey] || 0);
}

export function incrementMonthlyUsage(monthKey = getCurrentMonthKey()) {
  const usage = readJsonFile('usage.json', {});
  const next = Number(usage[monthKey] || 0) + 1;
  usage[monthKey] = next;
  writeJsonFile('usage.json', usage);
  return next;
}
