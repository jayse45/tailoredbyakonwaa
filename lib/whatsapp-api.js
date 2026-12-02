import { getCurrentMonthKey, getMonthlyUsage, incrementMonthlyUsage } from './store.js';

function getConfig() {
  const apiVersion = process.env.WHATSAPP_API_VERSION || 'v22.0';
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID || '';
  const accessToken = process.env.WHATSAPP_ACCESS_TOKEN || '';
  const freeLimit = Number(process.env.FREE_MONTHLY_SERVICE_LIMIT || 1000);
  const dryRun = process.env.DRY_RUN !== 'false' || !phoneNumberId || !accessToken;

  return { apiVersion, phoneNumberId, accessToken, freeLimit, dryRun };
}

function getEndpoint(config) {
  return `https://graph.facebook.com/${config.apiVersion}/${config.phoneNumberId}/messages`;
}

async function dispatchServiceMessage(payload) {
  const config = getConfig();
  const monthKey = getCurrentMonthKey();
  const used = getMonthlyUsage(monthKey);

  if (used >= config.freeLimit) {
    console.warn(
      `[Free-Tier Guard] Monthly limit (${used}/${config.freeLimit}) reached for ${monthKey}. ` +
        'Skipping API reply so Hannabel can reply manually in the WhatsApp Business App (Coexistence) at $0.'
    );
    return {
      ok: false,
      skipped: true,
      reason: 'FREE_LIMIT_REACHED',
      used,
      limit: config.freeLimit
    };
  }

  if (config.dryRun) {
    const newUsed = incrementMonthlyUsage(monthKey);
    console.log(`[WhatsApp Dry-Run] (${newUsed}/${config.freeLimit})`, JSON.stringify(payload));
    return { ok: true, dryRun: true, used: newUsed, limit: config.freeLimit, payload };
  }

  const response = await fetch(getEndpoint(config), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    console.error('[WhatsApp API Error]', response.status, data);
    return { ok: false, status: response.status, error: data };
  }

  const newUsed = incrementMonthlyUsage(monthKey);
  return { ok: true, dryRun: false, used: newUsed, limit: config.freeLimit, data };
}

export async function markAsRead(messageId) {
  if (!messageId) return { ok: false, skipped: true };
  const config = getConfig();
  const payload = { messaging_product: 'whatsapp', status: 'read', message_id: messageId };
  if (config.dryRun) return { ok: true, dryRun: true, payload };

  const response = await fetch(getEndpoint(config), {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${config.accessToken}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify(payload)
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}

export async function sendText(to, body) {
  return dispatchServiceMessage({
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'text',
    text: { preview_url: false, body: String(body || '') }
  });
}

export async function sendReplyButtons(to, bodyText, buttons) {
  const safeButtons = (buttons || []).slice(0, 3).map((btn) => ({
    type: 'reply',
    reply: { id: String(btn.id), title: String(btn.title || '').slice(0, 20) }
  }));

  return dispatchServiceMessage({
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'interactive',
    interactive: {
      type: 'button',
      body: { text: String(bodyText || '') },
      action: { buttons: safeButtons }
    }
  });
}

export async function sendCtaUrlButton(to, { header, body, footer, buttonText, url }) {
  const interactive = {
    type: 'cta_url',
    body: { text: String(body || '') },
    action: {
      name: 'cta_url',
      parameters: {
        display_text: String(buttonText || 'Open Link').slice(0, 20),
        url: String(url || '')
      }
    }
  };
  if (header) interactive.header = { type: 'text', text: String(header).slice(0, 60) };
  if (footer) interactive.footer = { text: String(footer).slice(0, 60) };

  return dispatchServiceMessage({
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'interactive',
    interactive
  });
}

export async function sendListMenu(to, { header, body, buttonText, sections }) {
  const interactive = {
    type: 'list',
    body: { text: String(body || '') },
    action: { button: String(buttonText || 'Options').slice(0, 20), sections: sections || [] }
  };
  if (header) interactive.header = { type: 'text', text: String(header).slice(0, 60) };

  return dispatchServiceMessage({
    messaging_product: 'whatsapp',
    recipient_type: 'individual',
    to,
    type: 'interactive',
    interactive
  });
}
