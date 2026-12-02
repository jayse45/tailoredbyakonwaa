import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { loadEnv } from './lib/env.js';
import {
  createOrder,
  getCurrentMonthKey,
  getMonthlyUsage,
  getOrderByRef,
  listEnquiries,
  listOrders,
  logEnquiry,
  normalizeRef,
  updateOrder
} from './lib/store.js';
import { markAsRead, sendCtaUrlButton, sendReplyButtons, sendText } from './lib/whatsapp-api.js';

const require = createRequire(import.meta.url);
const WhatsAppHandoff = require('./public/whatsapp-handoff.js');

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'public');
const IMAGES_DIR = path.join(PUBLIC_DIR, 'assets', 'images');
const LOGOS_DIR = path.join(PUBLIC_DIR, 'assets', 'logos');

const STATIC_ALLOWLIST = new Map([
  ['/', { file: path.join(PUBLIC_DIR, 'index.html'), type: 'text/html; charset=utf-8' }],
  ['/index.html', { file: path.join(PUBLIC_DIR, 'index.html'), type: 'text/html; charset=utf-8' }],
  ['/tailoring', { file: path.join(PUBLIC_DIR, 'tailoring.html'), type: 'text/html; charset=utf-8' }],
  ['/tailoring.html', { file: path.join(PUBLIC_DIR, 'tailoring.html'), type: 'text/html; charset=utf-8' }],
  ['/fabrics', { file: path.join(PUBLIC_DIR, 'fabrics.html'), type: 'text/html; charset=utf-8' }],
  ['/fabrics.html', { file: path.join(PUBLIC_DIR, 'fabrics.html'), type: 'text/html; charset=utf-8' }],
  ['/his-and-hers', { file: path.join(PUBLIC_DIR, 'his-and-hers.html'), type: 'text/html; charset=utf-8' }],
  ['/his-and-hers.html', { file: path.join(PUBLIC_DIR, 'his-and-hers.html'), type: 'text/html; charset=utf-8' }],
  ['/lookbook', { file: path.join(PUBLIC_DIR, 'lookbook.html'), type: 'text/html; charset=utf-8' }],
  ['/lookbook.html', { file: path.join(PUBLIC_DIR, 'lookbook.html'), type: 'text/html; charset=utf-8' }],
  ['/about', { file: path.join(PUBLIC_DIR, 'about.html'), type: 'text/html; charset=utf-8' }],
  ['/about.html', { file: path.join(PUBLIC_DIR, 'about.html'), type: 'text/html; charset=utf-8' }],
  ['/book', { file: path.join(PUBLIC_DIR, 'book.html'), type: 'text/html; charset=utf-8' }],
  ['/book.html', { file: path.join(PUBLIC_DIR, 'book.html'), type: 'text/html; charset=utf-8' }],
  ['/styles.css', { file: path.join(PUBLIC_DIR, 'styles.css'), type: 'text/css; charset=utf-8' }],
  ['/data.js', { file: path.join(PUBLIC_DIR, 'data.js'), type: 'application/javascript; charset=utf-8' }],
  ['/app.js', { file: path.join(PUBLIC_DIR, 'app.js'), type: 'application/javascript; charset=utf-8' }],
  ['/whatsapp-handoff.js', { file: path.join(PUBLIC_DIR, 'whatsapp-handoff.js'), type: 'application/javascript; charset=utf-8' }]
]);

const IMAGE_MIME = new Map([
  ['.png', 'image/png'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.webp', 'image/webp'],
  ['.svg', 'image/svg+xml']
]);

loadEnv(path.join(__dirname, '.env'));

function getPublicConfig() {
  const freeLimit = Number(process.env.FREE_MONTHLY_SERVICE_LIMIT || 1000);
  const dryRun =
    process.env.DRY_RUN !== 'false' ||
    !process.env.WHATSAPP_PHONE_NUMBER_ID ||
    !process.env.WHATSAPP_ACCESS_TOKEN;

  return {
    businessName: process.env.BUSINESS_NAME || 'Tailored by Akonwaa',
    businessWhatsAppNumber: process.env.BUSINESS_WHATSAPP_NUMBER || '233241997591',
    dryRun,
    freeLimit,
    paymentBaseUrl: process.env.PAYMENT_BASE_URL || 'https://pay.example.com/order'
  };
}

export function verifyMetaSignature(rawBody, signatureHeader, appSecret) {
  if (!appSecret) return true;
  if (!signatureHeader || typeof signatureHeader !== 'string') return false;

  const expected =
    'sha256=' + crypto.createHmac('sha256', appSecret).update(rawBody).digest('hex');

  const expectedBuf = Buffer.from(expected, 'utf8');
  const receivedBuf = Buffer.from(signatureHeader, 'utf8');
  if (expectedBuf.length !== receivedBuf.length) return false;

  return crypto.timingSafeEqual(expectedBuf, receivedBuf);
}

function readRawBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks)));
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, data) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store'
  });
  res.end(JSON.stringify(data));
}

function buildPaymentUrl(orderRef) {
  const base = (process.env.PAYMENT_BASE_URL || 'https://pay.example.com/order').replace(/\/+$/, '');
  return `${base}/${encodeURIComponent(orderRef)}`;
}

function extractOrderRef(text) {
  const match = String(text || '').match(/#?(ORD-[A-Z0-9]+)/i);
  return match ? normalizeRef(match[1]) : null;
}

async function handleIncomingMessage(message, contacts = []) {
  const from = message.from;
  const messageId = message.id;
  const contact = contacts.find((c) => c.wa_id === from);
  const customerName = contact?.profile?.name || '';
  const cfg = getPublicConfig();

  await markAsRead(messageId);

  if (message.type === 'order' && message.order) {
    const productItems = Array.isArray(message.order.product_items) ? message.order.product_items : [];
    const order = createOrder({
      items: productItems.map((item) => ({
        id: item.product_retailer_id,
        name: item.product_retailer_id || 'Atelier Item',
        qty: item.quantity || 1,
        priceGhs: item.item_price || 0
      })),
      currency: 'GHS',
      customerName,
      deliveryNote: message.order.text || '',
      source: 'whatsapp_catalog',
      customerPhone: from
    });

    const reply = await sendCtaUrlButton(from, {
      header: `Order ${order.ref} Received`,
      body: `Akwaaba${customerName ? `, ${customerName}` : ''}! ${cfg.businessName} received your catalog order (${order.items.length} item(s), ₵${order.total.toFixed(0)}). Tap below to pay your 50% deposit.`,
      footer: 'Roman Hills, Sowutuom · Accra',
      buttonText: 'Pay 50% Deposit',
      url: buildPaymentUrl(order.ref)
    });

    return { case: 'catalog_order', order, reply };
  }

  if (message.type === 'interactive' && message.interactive) {
    const replyId =
      message.interactive.button_reply?.id || message.interactive.list_reply?.id || '';
    const [action, rawRef] = replyId.split(':');
    const ref = normalizeRef(rawRef);
    const existingOrder = ref ? getOrderByRef(ref) : null;

    if (action === 'pay_deposit' && existingOrder) {
      updateOrder(existingOrder.ref, { status: 'DEPOSIT_LINK_SENT', customerPhone: from });
      const reply = await sendCtaUrlButton(from, {
        header: `Deposit for #${existingOrder.ref}`,
        body: `Tap below to pay your 50% deposit for order #${existingOrder.ref}.`,
        buttonText: 'Pay 50% Deposit',
        url: buildPaymentUrl(existingOrder.ref)
      });
      return { case: 'interactive_pay_deposit', order: getOrderByRef(existingOrder.ref), reply };
    }

    if (action === 'book_fitting' && existingOrder) {
      const updated = updateOrder(existingOrder.ref, { status: 'FITTING_REQUESTED', customerPhone: from });
      const reply = await sendText(
        from,
        `Wonderful! For #${updated.ref}, please reply with your preferred day & time to visit our Roman Hills, Sowutuom studio (or ask for our virtual measurement guide).`
      );
      return { case: 'interactive_book_fitting', order: updated, reply };
    }

    if (action === 'ask_hannabel' && existingOrder) {
      const updated = updateOrder(existingOrder.ref, { status: 'OWNER_HANDOFF', customerPhone: from });
      const reply = await sendText(
        from,
        `Noted! We flagged #${updated.ref} for Hannabel. Send your styling or fabric question here and she will reply directly.`
      );
      return { case: 'interactive_ask_hannabel', order: updated, reply };
    }
  }

  const textBody = message.text?.body || '';
  const ref = extractOrderRef(textBody);
  if (ref) {
    const existingOrder = getOrderByRef(ref);
    if (existingOrder) {
      const updated = updateOrder(existingOrder.ref, {
        status: 'CONFIRMED_IN_CHAT',
        customerPhone: from,
        customerName: existingOrder.customerName || customerName
      });

      const reply = await sendReplyButtons(
        from,
        `Akwaaba${updated.customerName ? `, ${updated.customerName}` : ''}! ${cfg.businessName} matched your request #${updated.ref}. How would you like to proceed?`,
        [
          { id: `pay_deposit:${updated.ref}`, title: 'Pay 50% Deposit' },
          { id: `book_fitting:${updated.ref}`, title: 'Book Fitting' },
          { id: `ask_hannabel:${updated.ref}`, title: 'Ask Hannabel' }
        ]
      );
      return { case: 'website_order_ref', order: updated, reply };
    }
  }

  const enquiry = logEnquiry({
    from,
    customerName,
    text: textBody || `[${message.type || 'message'}]`,
    messageId
  });

  const reply = await sendReplyButtons(
    from,
    `Akwaaba${customerName ? `, ${customerName}` : ''}! Welcome to *${cfg.businessName}* (Roman Hills, Sowutuom–Accra). How can we help today?`,
    [
      { id: 'enquiry_bespoke', title: 'Custom Tailoring' },
      { id: 'enquiry_fabrics', title: 'Shop Fabrics' },
      { id: 'enquiry_hishers', title: 'His & Hers Sets' }
    ]
  );

  return { case: 'general_enquiry', enquiry, reply };
}

export async function processWebhookPayload(payload) {
  const results = [];
  const entries = Array.isArray(payload?.entry) ? payload.entry : [];
  for (const entry of entries) {
    const changes = Array.isArray(entry?.changes) ? entry.changes : [];
    for (const change of changes) {
      const value = change?.value || {};
      const contacts = Array.isArray(value.contacts) ? value.contacts : [];
      const messages = Array.isArray(value.messages) ? value.messages : [];
      for (const message of messages) {
        results.push(await handleIncomingMessage(message, contacts));
      }
    }
  }
  return results;
}

export function createServer() {
  return http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url || '/', `http://${req.headers.host || 'localhost'}`);
      const pathname = url.pathname;

      if (req.method === 'GET' && STATIC_ALLOWLIST.has(pathname)) {
        const entry = STATIC_ALLOWLIST.get(pathname);
        res.writeHead(200, { 'Content-Type': entry.type });
        res.end(fs.readFileSync(entry.file));
        return;
      }

      if (req.method === 'GET' && (pathname.startsWith('/assets/images/') || pathname.startsWith('/assets/logos/'))) {
        const baseDir = pathname.startsWith('/assets/logos/') ? LOGOS_DIR : IMAGES_DIR;
        const safeName = path.basename(pathname);
        if (!/^[a-zA-Z0-9._-]+$/.test(safeName)) {
          sendJson(res, 400, { error: 'Invalid asset name' });
          return;
        }
        const resolved = path.resolve(baseDir, safeName);
        if (!resolved.startsWith(path.resolve(baseDir) + path.sep) || !fs.existsSync(resolved)) {
          sendJson(res, 404, { error: 'Asset not found' });
          return;
        }
        const ext = path.extname(safeName).toLowerCase();
        res.writeHead(200, { 'Content-Type': IMAGE_MIME.get(ext) || 'application/octet-stream' });
        res.end(fs.readFileSync(resolved));
        return;
      }

      if (req.method === 'GET' && pathname === '/api/config') {
        sendJson(res, 200, getPublicConfig());
        return;
      }

      if (req.method === 'GET' && pathname === '/api/orders') {
        sendJson(res, 200, { orders: listOrders() });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/enquiries') {
        sendJson(res, 200, { enquiries: listEnquiries() });
        return;
      }

      if (req.method === 'GET' && pathname === '/api/usage') {
        const month = getCurrentMonthKey();
        const used = getMonthlyUsage(month);
        const limit = Number(process.env.FREE_MONTHLY_SERVICE_LIMIT || 1000);
        sendJson(res, 200, { month, used, limit, remaining: Math.max(0, limit - used) });
        return;
      }

      if (req.method === 'POST' && pathname === '/api/orders') {
        const rawBody = await readRawBody(req);
        const body = JSON.parse(rawBody.toString('utf8') || '{}');
        const items = Array.isArray(body.items) ? body.items : [];
        if (items.length === 0) {
          sendJson(res, 400, { error: 'At least one item is required.' });
          return;
        }

        const cfg = getPublicConfig();
        const order = createOrder({
          items,
          currency: body.currency || 'GHS',
          customerName: body.customerName || '',
          deliveryNote: body.deliveryLocation || body.deliveryNote || '',
          source: body.source || 'website'
        });

        const message =
          body.formattedMessage ||
          WhatsAppHandoff.formatBagOrderMessage({
            businessName: cfg.businessName,
            items: order.items,
            currency: order.currency,
            customerName: order.customerName,
            deliveryLocation: order.deliveryNote,
            orderRef: order.ref
          });

        const waLink = WhatsAppHandoff.buildWaLink(cfg.businessWhatsAppNumber, message);
        sendJson(res, 201, { order, message, waLink });
        return;
      }

      if (req.method === 'GET' && pathname === '/webhook/whatsapp') {
        const mode = url.searchParams.get('hub.mode');
        const token = url.searchParams.get('hub.verify_token');
        const challenge = url.searchParams.get('hub.challenge') || '';
        const expectedToken = process.env.WHATSAPP_VERIFY_TOKEN || '';

        if (mode === 'subscribe' && expectedToken && token === expectedToken) {
          res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
          res.end(challenge);
          return;
        }
        res.writeHead(403, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('Verification failed');
        return;
      }

      if (req.method === 'POST' && pathname === '/webhook/whatsapp') {
        const rawBody = await readRawBody(req);
        const appSecret = process.env.WHATSAPP_APP_SECRET || '';
        const signature = req.headers['x-hub-signature-256'];

        if (appSecret && !verifyMetaSignature(rawBody, signature, appSecret)) {
          sendJson(res, 401, { error: 'Invalid X-Hub-Signature-256' });
          return;
        }

        const payload = JSON.parse(rawBody.toString('utf8') || '{}');
        const results = await processWebhookPayload(payload);
        sendJson(res, 200, { ok: true, processed: results.length });
        return;
      }

      sendJson(res, 404, { error: 'Not found' });
    } catch (err) {
      console.error('[Server Error]', err);
      sendJson(res, 500, { error: err.message || 'Internal Server Error' });
    }
  });
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMainModule) {
  const port = Number(process.env.PORT || 3000);
  const server = createServer();
  server.listen(port, () => {
    const cfg = getPublicConfig();
    console.log(`${cfg.businessName} server running at http://localhost:${port}`);
  });
}
