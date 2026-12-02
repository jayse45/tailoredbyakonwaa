/**
 * Tailored by Akonwaa — Option 2A Serverless Webhook (Cloudflare Workers Free Tier)
 *
 * Environment Variables / Secrets in Cloudflare Worker Settings:
 *   - BUSINESS_NAME (default: "Tailored by Akonwaa")
 *   - WHATSAPP_PHONE_NUMBER_ID
 *   - WHATSAPP_ACCESS_TOKEN (Secret)
 *   - WHATSAPP_VERIFY_TOKEN (Secret)
 *   - WHATSAPP_APP_SECRET (Secret)
 *   - PAYMENT_BASE_URL (e.g. "https://pay.example.com/order")
 *   - FREE_MONTHLY_SERVICE_LIMIT (default: "1000")
 *   - WHATSAPP_API_VERSION (default: "v22.0")
 * Optional KV Binding: WHATSAPP_KV
 */

function hexToBytes(hex) {
  const clean = hex.trim();
  if (clean.length % 2 !== 0) return null;
  const out = new Uint8Array(clean.length / 2);
  for (let i = 0; i < out.length; i += 1) {
    const byte = Number.parseInt(clean.slice(i * 2, i * 2 + 2), 16);
    if (Number.isNaN(byte)) return null;
    out[i] = byte;
  }
  return out;
}

function constantTimeEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a[i] ^ b[i];
  }
  return diff === 0;
}

async function verifyMetaSignature(rawBuffer, signatureHeader, appSecret) {
  if (!appSecret) return true;
  if (!signatureHeader || !signatureHeader.startsWith('sha256=')) return false;

  const receivedBytes = hexToBytes(signatureHeader.slice(7));
  if (!receivedBytes) return false;

  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(appSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  const expectedSig = await crypto.subtle.sign('HMAC', key, rawBuffer);
  return constantTimeEqual(new Uint8Array(expectedSig), receivedBytes);
}

function getMonthKey() {
  return new Date().toISOString().slice(0, 7);
}

async function checkAndIncrementFreeTier(env) {
  const limit = Number(env.FREE_MONTHLY_SERVICE_LIMIT || 1000);
  if (!env.WHATSAPP_KV) {
    return { allowed: true, used: null, limit };
  }

  const key = `usage:${getMonthKey()}`;
  const current = Number((await env.WHATSAPP_KV.get(key)) || 0);
  if (current >= limit) {
    return { allowed: false, used: current, limit };
  }

  const next = current + 1;
  await env.WHATSAPP_KV.put(key, String(next));
  return { allowed: true, used: next, limit };
}

async function callWhatsAppApi(env, payload, { countTowardLimit = true } = {}) {
  if (countTowardLimit) {
    const budget = await checkAndIncrementFreeTier(env);
    if (!budget.allowed) {
      console.warn(
        `[Free-Tier Guard] Reached ${budget.used}/${budget.limit} free service messages. ` +
          'Skipping automated reply; Hannabel can reply manually in WhatsApp Business App (Coexistence) at $0.'
      );
      return { skipped: true, reason: 'FREE_LIMIT_REACHED' };
    }
  }

  const version = env.WHATSAPP_API_VERSION || 'v22.0';
  const url = `https://graph.facebook.com/${version}/${env.WHATSAPP_PHONE_NUMBER_ID}/messages`;

  const response = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${env.WHATSAPP_ACCESS_TOKEN}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errText = await response.text();
    console.error('[Meta Cloud API Error]', response.status, errText);
    return { ok: false, status: response.status, error: errText };
  }

  return { ok: true, data: await response.json() };
}

function buildPaymentUrl(env, orderRef) {
  const base = (env.PAYMENT_BASE_URL || 'https://pay.example.com/order').replace(/\/+$/, '');
  return `${base}/${encodeURIComponent(orderRef)}`;
}

async function handleIncomingMessage(env, message, contacts) {
  const from = message.from;
  const contact = contacts.find((c) => c.wa_id === from);
  const customerName = contact?.profile?.name || '';
  const businessName = env.BUSINESS_NAME || 'Tailored by Akonwaa';

  if (message.id) {
    await callWhatsAppApi(
      env,
      { messaging_product: 'whatsapp', status: 'read', message_id: message.id },
      { countTowardLimit: false }
    );
  }

  // Native WhatsApp Catalog order
  if (message.type === 'order' && message.order) {
    const items = Array.isArray(message.order.product_items) ? message.order.product_items : [];
    const total = items.reduce(
      (sum, item) => sum + Number(item.quantity || 1) * Number(item.item_price || 0),
      0
    );
    const catalogRef = `CAT-${Date.now().toString(36).toUpperCase().slice(-4)}`;

    await callWhatsAppApi(env, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: from,
      type: 'interactive',
      interactive: {
        type: 'cta_url',
        header: { type: 'text', text: `Order ${catalogRef} Received` },
        body: {
          text: `Akwaaba${customerName ? `, ${customerName}` : ''}! ${businessName} received your catalog order (${items.length} item(s), total ${total.toFixed(2)}). Tap below to pay your deposit or reply with measurement notes.`
        },
        action: {
          name: 'cta_url',
          parameters: {
            display_text: 'Pay 50% Deposit',
            url: buildPaymentUrl(env, catalogRef)
          }
        }
      }
    });
    return;
  }

  // Interactive button replies
  if (message.type === 'interactive' && message.interactive) {
    const replyId =
      message.interactive.button_reply?.id || message.interactive.list_reply?.id || '';
    const [action, rawRef] = replyId.split(':');
    const orderRef = (rawRef || '').toUpperCase();

    if (action === 'pay_deposit' && orderRef) {
      await callWhatsAppApi(env, {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: from,
        type: 'interactive',
        interactive: {
          type: 'cta_url',
          header: { type: 'text', text: `Deposit for #${orderRef}` },
          body: {
            text: `Tap below to pay your 50% tailoring/fabric deposit for #${orderRef} so our Sowutuom atelier can begin cutting.`
          },
          action: {
            name: 'cta_url',
            parameters: {
              display_text: 'Pay 50% Deposit',
              url: buildPaymentUrl(env, orderRef)
            }
          }
        }
      });
      return;
    }

    if (action === 'book_fitting' && orderRef) {
      await callWhatsAppApi(env, {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: from,
        type: 'text',
        text: {
          body: `Wonderful! For #${orderRef}, please reply with your preferred day & time to visit our studio at Roman Hills, Sowutuom–Accra (or request a virtual measurement guide).`
        }
      });
      return;
    }

    if (action === 'ask_hannabel' && orderRef) {
      await callWhatsAppApi(env, {
        messaging_product: 'whatsapp',
        recipient_type: 'individual',
        to: from,
        type: 'text',
        text: {
          body: `Noted! We have flagged #${orderRef} for Hannabel. Drop your fabric or styling question right here and she will reply directly.`
        }
      });
      return;
    }
  }

  // Website #ORD-XXXX order or bespoke booking reference
  const textBody = message.text?.body || '';
  const match = textBody.match(/#?(ORD-[A-Z0-9]+)/i);
  if (match) {
    const orderRef = match[1].toUpperCase();
    await callWhatsAppApi(env, {
      messaging_product: 'whatsapp',
      recipient_type: 'individual',
      to: from,
      type: 'interactive',
      interactive: {
        type: 'button',
        body: {
          text: `Akwaaba${customerName ? `, ${customerName}` : ''}! ${businessName} received your request #${orderRef}. How would you like to proceed?`
        },
        action: {
          buttons: [
            { type: 'reply', reply: { id: `pay_deposit:${orderRef}`, title: 'Pay 50% Deposit' } },
            { type: 'reply', reply: { id: `book_fitting:${orderRef}`, title: 'Book Fitting' } },
            { type: 'reply', reply: { id: `ask_hannabel:${orderRef}`, title: 'Ask Hannabel' } }
          ]
        }
      }
    });
    return;
  }

  // General enquiry
  await callWhatsAppApi(env, {
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to: from,
    type: 'interactive',
    interactive: {
      type: 'button',
      body: {
        text: `Akwaaba${customerName ? `, ${customerName}` : ''}! Welcome to *${businessName}* (Roman Hills, Sowutuom–Accra). How can we assist you today?`
      },
      action: {
        buttons: [
          { type: 'reply', reply: { id: 'enquiry_bespoke', title: 'Custom Tailoring' } },
          { type: 'reply', reply: { id: 'enquiry_fabrics', title: 'Shop Fabrics' } },
          { type: 'reply', reply: { id: 'enquiry_hishers', title: 'His & Hers Sets' } }
        ]
      }
    }
  });
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === 'GET' && url.pathname === '/') {
      return new Response('Tailored by Akonwaa WhatsApp Webhook is active.', { status: 200 });
    }

    if (request.method === 'GET' && url.pathname === '/webhook/whatsapp') {
      const mode = url.searchParams.get('hub.mode');
      const token = url.searchParams.get('hub.verify_token');
      const challenge = url.searchParams.get('hub.challenge') || '';

      if (mode === 'subscribe' && env.WHATSAPP_VERIFY_TOKEN && token === env.WHATSAPP_VERIFY_TOKEN) {
        return new Response(challenge, { status: 200 });
      }
      return new Response('Verification failed', { status: 403 });
    }

    if (request.method === 'POST' && url.pathname === '/webhook/whatsapp') {
      const rawBuffer = await request.arrayBuffer();
      const signature = request.headers.get('x-hub-signature-256');
      const valid = await verifyMetaSignature(rawBuffer, signature, env.WHATSAPP_APP_SECRET);

      if (!valid) {
        return new Response(JSON.stringify({ error: 'Invalid X-Hub-Signature-256' }), {
          status: 401,
          headers: { 'Content-Type': 'application/json' }
        });
      }

      const payload = JSON.parse(new TextDecoder().decode(rawBuffer) || '{}');
      const entries = Array.isArray(payload.entry) ? payload.entry : [];

      for (const entry of entries) {
        const changes = Array.isArray(entry.changes) ? entry.changes : [];
        for (const change of changes) {
          const value = change.value || {};
          const contacts = Array.isArray(value.contacts) ? value.contacts : [];
          const messages = Array.isArray(value.messages) ? value.messages : [];
          for (const message of messages) {
            await handleIncomingMessage(env, message, contacts);
          }
        }
      }

      return new Response(JSON.stringify({ ok: true }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' }
      });
    }

    return new Response('Not found', { status: 404 });
  }
};
