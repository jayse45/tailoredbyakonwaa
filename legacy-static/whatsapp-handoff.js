/**
 * WhatsAppHandoff — Tailored by Akonwaa (Option 1 Zero-API + Option 2 Order Ref Helper)
 * Default Business: Tailored by Akonwaa (+233 24 199 7591 / 233241997591)
 */
(function (globalScope) {
  'use strict';

  var DEFAULT_BUSINESS = 'Tailored by Akonwaa';
  var DEFAULT_PHONE = '233241997591';
  var MAX_MESSAGE_CHARS = 1800;

  var CURRENCIES = {
    GHS: { code: 'GHS', symbol: '₵', rate: 1, isEstimate: false },
    USD: { code: 'USD', symbol: '$', rate: 0.065, isEstimate: true },
    GBP: { code: 'GBP', symbol: '£', rate: 0.052, isEstimate: true }
  };

  function sanitizePhone(phone) {
    return String(phone || DEFAULT_PHONE).replace(/\D+/g, '');
  }

  function getCurrencyConfig(code) {
    return CURRENCIES[String(code || 'GHS').toUpperCase()] || CURRENCIES.GHS;
  }

  function formatCurrency(amountGhs, currencyCode) {
    var cfg = getCurrencyConfig(currencyCode);
    var value = Number(amountGhs || 0) * cfg.rate;
    var formatted = cfg.symbol + value.toLocaleString('en-US', {
      minimumFractionDigits: cfg.code === 'GHS' ? 0 : 2,
      maximumFractionDigits: cfg.code === 'GHS' ? 0 : 2
    });
    return cfg.isEstimate ? formatted + ' (est.)' : formatted;
  }

  function formatBagOrderMessage(options) {
    var opts = options || {};
    var businessName = opts.businessName || DEFAULT_BUSINESS;
    var items = Array.isArray(opts.items) ? opts.items : [];
    var currency = opts.currency || 'GHS';
    var orderRef = String(opts.orderRef || '').trim();

    var tailoringItems = items.filter(function (i) { return i.category !== 'fabric'; });
    var fabricItems = items.filter(function (i) { return i.category === 'fabric'; });

    var lines = [];
    lines.push('Hello *' + businessName + '*, I would like to place an order:');
    if (orderRef) {
      lines.push('*Order Ref:* #' + orderRef.replace(/^#/, ''));
    }
    lines.push('');

    var totalGhs = 0;

    if (tailoringItems.length > 0) {
      lines.push('*TAILORING PIECES*');
      tailoringItems.forEach(function (item, idx) {
        var qty = Math.max(1, Number(item.qty || 1));
        var lineGhs = qty * Number(item.priceGhs || item.price || 0);
        totalGhs += lineGhs;
        var detail = item.meta ? ' (' + item.meta + ')' : '';
        lines.push((idx + 1) + '. ' + qty + 'x *' + item.name + '*' + detail + ' — ' + formatCurrency(lineGhs, currency));
      });
      lines.push('');
    }

    if (fabricItems.length > 0) {
      lines.push('*FABRICS (BY THE YARD)*');
      fabricItems.forEach(function (item, idx) {
        var yards = Math.max(1, Number(item.yards || item.qty || 2));
        var lineGhs = yards * Number(item.priceGhs || item.price || 0);
        totalGhs += lineGhs;
        lines.push((idx + 1) + '. *' + item.name + '* — ' + yards + ' yards (' + formatCurrency(lineGhs, currency) + ')');
      });
      lines.push('');
    }

    lines.push('*Estimated Total:* ' + formatCurrency(totalGhs, currency));
    if (opts.customerName) lines.push('*Client Name:* ' + opts.customerName.trim());
    if (opts.deliveryLocation) lines.push('*Delivery / Pickup:* ' + opts.deliveryLocation.trim());
    if (opts.eventDate) lines.push('*Needed By:* ' + opts.eventDate.trim());
    if (opts.note) lines.push('*Notes:* ' + opts.note.trim());
    lines.push('');
    lines.push('Please confirm availability, timeline, and payment details.');

    return lines.join('\n');
  }

  function formatBespokeRequestMessage(options) {
    var opts = options || {};
    var businessName = opts.businessName || DEFAULT_BUSINESS;
    var lines = [];

    lines.push('Hello *' + businessName + '*, I would like to book custom tailoring:');
    if (opts.orderRef) {
      lines.push('*Booking Ref:* #' + String(opts.orderRef).replace(/^#/, ''));
    }
    lines.push('');
    if (opts.serviceType) lines.push('*Service:* ' + opts.serviceType);
    if (opts.styleName) lines.push('*Style Inspiration:* ' + opts.styleName);
    if (opts.fabricName) lines.push('*Selected Fabric:* ' + opts.fabricName);

    if (opts.sizingMode === 'custom' && opts.measurements) {
      var m = opts.measurements;
      var parts = [];
      if (m.bust) parts.push('Bust ' + m.bust + '"');
      if (m.waist) parts.push('Waist ' + m.waist + '"');
      if (m.hips) parts.push('Hips ' + m.hips + '"');
      if (m.length) parts.push('Length ' + m.length + '"');
      lines.push('*Custom Measurements:* ' + (parts.length ? parts.join(' · ') : 'To be shared in chat / Sowutuom fitting'));
    } else if (opts.standardSize) {
      lines.push('*Standard Size:* ' + opts.standardSize);
    }

    if (opts.eventDate) lines.push('*Event / Target Date:* ' + opts.eventDate);
    if (opts.customerName) lines.push('*Client Name:* ' + opts.customerName);
    if (opts.deliveryLocation) lines.push('*Delivery / Fitting:* ' + opts.deliveryLocation);
    if (opts.note) lines.push('*Design Notes:* ' + opts.note);
    lines.push('');
    lines.push('Looking forward to confirming my fitting & deposit!');

    return lines.join('\n');
  }

  function formatHisHersMessage(options) {
    var opts = options || {};
    var businessName = opts.businessName || DEFAULT_BUSINESS;
    var lines = [];

    lines.push('Hello *' + businessName + '*, we would like to book a *His & Hers* bespoke set:');
    if (opts.orderRef) {
      lines.push('*Set Ref:* #' + String(opts.orderRef).replace(/^#/, ''));
    }
    lines.push('');
    lines.push('*Shared Fabric:* ' + (opts.fabricName || 'To be selected'));
    lines.push('*Her Style:* ' + (opts.herStyle || 'Bespoke Occasion Dress'));
    lines.push('*His Style:* ' + (opts.hisStyle || 'Tailored Long-Sleeve Shirt & Trousers'));
    if (opts.eventDate) lines.push('*Occasion Date:* ' + opts.eventDate);
    if (opts.customerName) lines.push('*Client Name:* ' + opts.customerName);
    if (opts.note) lines.push('*Notes:* ' + opts.note);
    lines.push('');
    lines.push('Please share fabric yardage & couple tailoring timeline.');

    return lines.join('\n');
  }

  function formatQuickEnquiryMessage(options) {
    var opts = options || {};
    var businessName = opts.businessName || DEFAULT_BUSINESS;
    var lines = [];
    lines.push('Hello *' + businessName + '*, I have an enquiry from your website:');
    if (opts.itemName) {
      lines.push('*' + (opts.itemType || 'Item') + ':* ' + opts.itemName + (opts.priceLabel ? ' (' + opts.priceLabel + ')' : ''));
    }
    lines.push('*Question:* ' + (opts.question || 'Could you share availability and tailoring turnaround?'));
    return lines.join('\n');
  }

  function buildWaLink(phoneNumber, message) {
    var digits = sanitizePhone(phoneNumber || DEFAULT_PHONE);
    var text = String(message || '');
    if (text.length > MAX_MESSAGE_CHARS) {
      text = text.slice(0, MAX_MESSAGE_CHARS - 26) + '\n... (message truncated)';
    }
    return 'https://wa.me/' + digits + '?text=' + encodeURIComponent(text);
  }

  var api = {
    DEFAULT_BUSINESS: DEFAULT_BUSINESS,
    DEFAULT_PHONE: DEFAULT_PHONE,
    sanitizePhone: sanitizePhone,
    formatCurrency: formatCurrency,
    formatBagOrderMessage: formatBagOrderMessage,
    formatBespokeRequestMessage: formatBespokeRequestMessage,
    formatHisHersMessage: formatHisHersMessage,
    formatQuickEnquiryMessage: formatQuickEnquiryMessage,
    buildWaLink: buildWaLink
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  globalScope.WhatsAppHandoff = api;
})(typeof window !== 'undefined' ? window : globalThis);
