(function () {
  'use strict';

  var DATA = window.TBAData;
  var WA = window.WhatsAppHandoff;
  var BAG_STORAGE_KEY = 'tba_atelier_bag_v2';
  var CURRENCY_STORAGE_KEY = 'tba_currency_v1';

  var state = {
    page: document.body.dataset.page || 'home',
    currency: loadCurrency(),
    styleFilter: 'all',
    styleSort: 'featured',
    fabricType: 'all',
    fabricColor: 'all',
    homeTab: 'tailoring',
    selectedYards: {},
    bag: loadBag(),
    sizingMode: 'standard',
    bookPageSizingMode: 'standard',
    serverOnline: false,
    businessName: DATA.BUSINESS.name,
    businessPhone: DATA.BUSINESS.phone,
    zoomFabricId: null,
    heroIndex: 0,
    heroTimer: null,
    selectedHisHersFabric: DATA.FABRICS[1].name
  };

  function loadBag() {
    try {
      var raw = localStorage.getItem(BAG_STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return [];
  }

  function saveBag() {
    try {
      localStorage.setItem(BAG_STORAGE_KEY, JSON.stringify(state.bag));
    } catch (e) {}
    updateBagBadge();
  }

  function loadCurrency() {
    try {
      var c = localStorage.getItem(CURRENCY_STORAGE_KEY);
      if (c === 'GHS' || c === 'USD' || c === 'GBP') return c;
    } catch (e) {}
    return 'GHS';
  }

  function saveCurrency(code) {
    state.currency = code;
    try { localStorage.setItem(CURRENCY_STORAGE_KEY, code); } catch (e) {}
  }

  function fmt(amountGhs) {
    return WA.formatCurrency(amountGhs, state.currency);
  }

  function updateBagBadge() {
    var el = document.getElementById('bagCount');
    if (!el) return;
    var count = state.bag.reduce(function (sum, item) {
      return sum + (item.category === 'fabric' ? 1 : (item.qty || 1));
    }, 0);
    el.textContent = String(count);
  }

  function addToBag(newItem) {
    if (newItem.category === 'fabric') {
      var existingFab = state.bag.find(function (i) { return i.id === newItem.id && i.category === 'fabric'; });
      if (existingFab) {
        existingFab.yards += newItem.yards;
        existingFab.qty = existingFab.yards;
      } else {
        state.bag.push(newItem);
      }
    } else {
      var existingPiece = state.bag.find(function (i) { return i.id === newItem.id && i.meta === newItem.meta; });
      if (existingPiece) existingPiece.qty += 1;
      else state.bag.push(newItem);
    }
    saveBag();
  }

  async function submitOrderToBackendIfOnline(items, formattedMessage, customerName, deliveryLocation, source) {
    if (!state.serverOnline) return null;
    try {
      var res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items,
          currency: state.currency,
          customerName: customerName,
          deliveryLocation: deliveryLocation,
          formattedMessage: formattedMessage,
          source: source || 'website'
        })
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return null;
  }

  /* =========================================================
     SHARED CHROME (WOODIN-STYLE HEADER, FOOTER, OVERLAYS)
     ========================================================= */
  function injectSharedHeader() {
    var mount = document.getElementById('siteHeaderMount');
    if (!mount) return;

    var navItems = [
      { id: 'home', label: 'HOME', href: './index.html' },
      { id: 'tailoring', label: 'TAILORING', href: './tailoring.html' },
      { id: 'his-and-hers', label: 'HIS & HERS', href: './his-and-hers.html' },
      { id: 'fabrics', label: 'FABRICS', href: './fabrics.html' },
      { id: 'lookbook', label: 'LOOKBOOK', href: './lookbook.html' },
      { id: 'about', label: 'ABOUT US', href: './about.html' },
      { id: 'book', label: 'BOOKING', href: './book.html' }
    ];

    var navHtml = navItems.map(function (item) {
      var activeClass = state.page === item.id ? ' class="active"' : '';
      return '<a href="' + item.href + '"' + activeClass + '>' + item.label + '</a>';
    }).join('');

    mount.innerHTML = [
      '<header id="siteHeader" class="site-header">',
      '  <div class="container">',
      '    <div class="header-utility">',
      '      <div class="header-left">',
      '        <button type="button" id="mobileMenuBtn" class="mobile-menu-btn" aria-expanded="false">Menu</button>',
      '        <button type="button" id="openSearchBtn" class="icon-btn" aria-label="Search collections">Search</button>',
      '      </div>',
      '      <a href="./index.html" class="brand-lockup" aria-label="Tailored by Akonwaa Home">',
      '        <svg class="brand-svg" viewBox="0 0 220 92" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Tailored by Akonwaa Logo">',
      '          <path d="M110 6 L111.8 84 L110 90 L108.2 84 Z" fill="#F5F5F5" />',
      '          <ellipse cx="110" cy="14" rx="1.2" ry="4" fill="#1A1A1A" />',
      '          <path d="M110 14 C82 10, 72 34, 96 42 C126 51, 148 34, 134 18 C124 8, 96 18, 92 44 C88 68, 74 78, 62 72" fill="none" stroke="#8B7355" stroke-width="1.6" stroke-linecap="round" />',
      '          <path d="M62 72 C92 64, 130 62, 162 74" fill="none" stroke="#F5F5F5" stroke-width="1.3" stroke-linecap="round" />',
      '          <text x="110" y="49" text-anchor="middle" font-family="\'Great Vibes\', Georgia, serif" font-size="31" fill="#F5F5F5">Tailored</text>',
      '          <text x="114" y="64" text-anchor="middle" font-family="\'Great Vibes\', Georgia, serif" font-size="18" fill="#E5E5E5">by Akonwaa</text>',
      '        </svg>',
      '      </a>',
      '      <div class="header-right">',
      '        <div class="currency-switcher" aria-label="Currency Selector">',
      '          <button type="button" class="currency-btn" data-currency="GHS">GHS ₵</button>',
      '          <button type="button" class="currency-btn" data-currency="USD">USD $</button>',
      '          <button type="button" class="currency-btn" data-currency="GBP">GBP £</button>',
      '        </div>',
      '        <button type="button" id="openBagBtn" class="icon-btn">Bag (<span id="bagCount">0</span>)</button>',
      '      </div>',
      '    </div>',
      '    <div class="header-nav-row">',
      '      <nav id="primaryNav" class="nav-links" aria-label="Primary Navigation">' + navHtml + '</nav>',
      '    </div>',
      '  </div>',
      '</header>'
    ].join('');

    if (state.page === 'home') {
      var headerEl = document.getElementById('siteHeader');
      var onScroll = function () {
        headerEl.classList.toggle('scrolled', window.scrollY > 40);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
  }

  function injectSharedFooter() {
    var mount = document.getElementById('siteFooterMount');
    if (!mount) return;

    mount.innerHTML = [
      '<section class="vip-band">',
      '  <div class="container">',
      '    <h2>WhatsApp Atelier VIP</h2>',
      '    <p>Get first access to new wax-print fabric drops, bespoke slots, and seasonal His &amp; Hers edits directly on WhatsApp.</p>',
      '    <button type="button" id="vipJoinBtn" class="btn btn-dark">Join Atelier Updates on WhatsApp</button>',
      '  </div>',
      '</section>',
      '<footer class="site-footer">',
      '  <div class="container">',
      '    <div class="footer-5col">',
      '      <div>',
      '        <h3 class="footer-heading">Tailored by Akonwaa</h3>',
      '        <p style="font-size:0.85rem; color:var(--text-muted); margin:0 0 10px;">A fashion designer\'s tailoring label by Hannabel Akonwaa Mensah. Made-to-order couture, executive suiting, and curated fabrics.</p>',
      '        <p style="font-size:0.8rem; color:var(--text-muted); margin:0;">Roman Hills, Sowutuom — Accra, Ghana</p>',
      '      </div>',
      '      <div>',
      '        <h3 class="footer-heading">Collections</h3>',
      '        <ul class="footer-links">',
      '          <li><a href="./tailoring.html">Bespoke Tailoring</a></li>',
      '          <li><a href="./his-and-hers.html">His &amp; Hers Sets</a></li>',
      '          <li><a href="./fabrics.html">Luxury Fabrics</a></li>',
      '          <li><a href="./lookbook.html">Editorial Lookbook</a></li>',
      '        </ul>',
      '      </div>',
      '      <div>',
      '        <h3 class="footer-heading">Services</h3>',
      '        <ul class="footer-links">',
      '          <li><a href="./book.html">Book Custom Fitting</a></li>',
      '          <li><a href="./about.html#measurements">Measurement Guide</a></li>',
      '          <li><a href="./fabrics.html#yardage-guide">Yardage Calculator</a></li>',
      '          <li><a href="./about.html#process">7–14 Day Turnaround</a></li>',
      '        </ul>',
      '      </div>',
      '      <div>',
      '        <h3 class="footer-heading">Atelier</h3>',
      '        <ul class="footer-links">',
      '          <li><a href="./about.html">About Akonwaa</a></li>',
      '          <li><a href="./about.html#studio">Sowutuom Studio</a></li>',
      '          <li><a href="./lookbook.html#reviews">Client Reviews</a></li>',
      '          <li><a href="./about.html#delivery">Accra &amp; Global DHL</a></li>',
      '        </ul>',
      '      </div>',
      '      <div>',
      '        <h3 class="footer-heading">Connect</h3>',
      '        <ul class="footer-links">',
      '          <li>WhatsApp: +233 24 199 7591</li>',
      '          <li><a href="https://www.instagram.com/tailoredbyakonwaa/" target="_blank" rel="noopener noreferrer">Instagram @tailoredbyakonwaa</a></li>',
      '          <li id="integrationStatusLine">Direct WhatsApp Handoff ($0/mo)</li>',
      '        </ul>',
      '      </div>',
      '    </div>',
      '  </div>',
      '  <div class="footer-bottom-bar">',
      '    <div class="container footer-bottom-inner">',
      '      <span>Copyright &copy; 2026 Tailored by Akonwaa. All rights reserved.</span>',
      '      <span>Brand Palette: #F5F5F5 · #1A1A1A · #2A2A2A · #8B7355</span>',
      '    </div>',
      '  </div>',
      '</footer>'
    ].join('');
  }

  function injectSharedOverlays() {
    var mount = document.getElementById('sharedOverlaysMount');
    if (!mount) return;

    mount.innerHTML = [
      '<!-- Search Modal -->',
      '<div id="searchModal" class="backdrop" role="dialog" aria-modal="true" aria-label="Search Collections">',
      '  <div class="modal-panel" style="max-width:560px;">',
      '    <div class="panel-head">',
      '      <div><p class="eyebrow" style="margin-bottom:2px;">Search Atelier</p><h2 class="card-title">Tailoring &amp; Fabrics</h2></div>',
      '      <button type="button" class="close-btn" data-close-modal="searchModal" aria-label="Close">&times;</button>',
      '    </div>',
      '    <div class="field" style="margin-bottom:14px;">',
      '      <input id="searchInput" type="search" placeholder="Search gown, suit, corset, wax print, satin..." />',
      '    </div>',
      '    <div id="searchResults"></div>',
      '  </div>',
      '</div>',

      '<!-- Bespoke Tailoring Modal -->',
      '<div id="bespokeModal" class="backdrop" role="dialog" aria-modal="true" aria-labelledby="bespokeModalTitle">',
      '  <div class="modal-panel">',
      '    <div class="panel-head">',
      '      <div><p class="eyebrow" style="margin-bottom:2px;">Bespoke Tailoring Brief</p><h2 id="bespokeModalTitle" class="card-title" style="font-size:1.5rem;">Book Custom Tailoring</h2></div>',
      '      <button type="button" class="close-btn" data-close-modal="bespokeModal" aria-label="Close">&times;</button>',
      '    </div>',
      '    <form id="bespokeForm">',
      '      <div class="form-grid" style="margin-bottom:12px;">',
      '        <div class="field"><label for="bServiceType">Tailoring Request Type</label><select id="bServiceType"><option value="Signature Style Made-to-Order">Signature Style Made-to-Order</option><option value="Tailor Selected Atelier Fabric">Tailor Selected Atelier Fabric</option><option value="Custom Design / Own Inspo">Custom Design / Own Inspo</option></select></div>',
      '        <div class="field"><label for="bStyle">Style / Silhouette</label><input id="bStyle" type="text" placeholder="e.g. Berry Corset &amp; Flared Trousers" /></div>',
      '        <div class="field"><label for="bFabric">Fabric Choice</label><select id="bFabric"></select></div>',
      '        <div class="field"><label for="bEventDate">Event / Needed By Date</label><input id="bEventDate" type="date" /></div>',
      '      </div>',
      '      <div class="segmented"><button type="button" id="sizeModeStandard" class="active">Standard UK Size</button><button type="button" id="sizeModeCustom">Custom Measurements (Inches)</button></div>',
      '      <div id="standardSizeWrap" class="field" style="margin-bottom:12px;"><label for="bStandardSize">Select UK Size</label><select id="bStandardSize"><option value="UK 6">UK 6</option><option value="UK 8">UK 8</option><option value="UK 10" selected>UK 10</option><option value="UK 12">UK 12</option><option value="UK 14">UK 14</option><option value="UK 16">UK 16</option><option value="UK 18">UK 18</option><option value="UK 20">UK 20</option></select></div>',
      '      <div id="customMeasureWrap" class="form-grid hidden" style="margin-bottom:12px;"><div class="field"><label for="mBust">Bust (in)</label><input id="mBust" type="text" placeholder="36" /></div><div class="field"><label for="mWaist">Waist (in)</label><input id="mWaist" type="text" placeholder="29" /></div><div class="field"><label for="mHips">Hips (in)</label><input id="mHips" type="text" placeholder="41" /></div><div class="field"><label for="mLength">Full Length (in)</label><input id="mLength" type="text" placeholder="58" /></div></div>',
      '      <div class="form-grid" style="margin-bottom:12px;"><div class="field"><label for="bCustName">Your Name</label><input id="bCustName" type="text" required placeholder="Akua Mensah" /></div><div class="field"><label for="bDelivery">Delivery / Fitting Location</label><input id="bDelivery" type="text" placeholder="Sowutuom Studio / East Legon" /></div></div>',
      '      <div class="field" style="margin-bottom:14px;"><label for="bNotes">Design &amp; Fitting Notes</label><textarea id="bNotes" rows="2" placeholder="Sleeve preference, lining, or event details..."></textarea></div>',
      '      <div id="bespokePreviewWrap" class="hidden" style="margin-bottom:14px;"><div id="bespokePreviewBox" class="msg-preview"></div></div>',
      '      <div style="display:flex; flex-wrap:wrap; gap:10px;"><button type="submit" class="btn btn-wa">Send Tailoring Brief on WhatsApp</button><button type="button" id="bespokeAddBagBtn" class="btn btn-outline">Add 50% Deposit to Bag</button></div>',
      '    </form>',
      '  </div>',
      '</div>',

      '<!-- Fabric Texture Zoom Modal -->',
      '<div id="zoomModal" class="backdrop" role="dialog" aria-modal="true" aria-labelledby="zoomTitle">',
      '  <div class="modal-panel" style="max-width:560px;">',
      '    <div class="panel-head"><div><p id="zoomMeta" class="eyebrow" style="margin-bottom:2px;"></p><h2 id="zoomTitle" class="card-title" style="font-size:1.5rem;"></h2></div><button type="button" class="close-btn" data-close-modal="zoomModal" aria-label="Close">&times;</button></div>',
      '    <img id="zoomImg" src="" alt="" style="width:100%; aspect-ratio:1/1; object-fit:cover; border:1px solid var(--border); margin-bottom:14px;" />',
      '    <p id="zoomDesc" class="card-desc" style="margin-bottom:14px;"></p>',
      '    <div style="display:flex; flex-wrap:wrap; gap:10px;"><button type="button" id="zoomTailorBtn" class="btn btn-dark">Tailor This Fabric</button><button type="button" id="zoomAddFabricBtn" class="btn btn-outline">Add 4 Yards to Bag</button></div>',
      '  </div>',
      '</div>',

      '<!-- Slide-Over Atelier Bag Drawer -->',
      '<div id="bagDrawer" class="drawer-backdrop" role="dialog" aria-modal="true" aria-label="Your Atelier Bag">',
      '  <div class="drawer-panel">',
      '    <div class="panel-head" style="margin-bottom:0;"><div><p class="eyebrow" style="margin-bottom:2px;">Tailored by Akonwaa</p><h2 class="card-title" style="font-size:1.5rem;">Your Atelier Bag</h2></div><button type="button" class="close-btn" id="closeBagBtn" aria-label="Close">&times;</button></div>',
      '    <div id="bagItemsList"></div>',
      '    <div id="bagTotalRow" style="font-weight:700; font-size:1rem; padding-top:8px; border-top:1px solid var(--border);"></div>',
      '    <div class="field"><label for="bagName">Your Name</label><input id="bagName" type="text" placeholder="Efua Boateng" /></div>',
      '    <div class="field"><label for="bagLocation">Delivery Address / Studio Pickup</label><input id="bagLocation" type="text" placeholder="Osu, Accra / UK DHL" /></div>',
      '    <div class="field"><label for="bagDate">Event / Needed By Date (Optional)</label><input id="bagDate" type="date" /></div>',
      '    <button type="button" id="bagGenerateBtn" class="btn btn-dark">Prepare WhatsApp Order</button>',
      '    <div id="bagSendWrap" class="hidden" style="display:flex; flex-direction:column; gap:10px;"><div id="bagPreviewBox" class="msg-preview"></div><a id="bagWaLink" href="#" target="_blank" rel="noopener noreferrer" class="btn btn-wa">Open &amp; Send in WhatsApp</a><button type="button" id="bagCopyBtn" class="btn btn-outline btn-sm">Copy Order Text</button></div>',
      '  </div>',
      '</div>',

      '<button type="button" id="floatingWaBtn" class="wa-float" aria-label="Chat with Tailored by Akonwaa on WhatsApp">WhatsApp Atelier</button>'
    ].join('');
  }

  /* =========================================================
     CARD BUILDERS (SAFE DOM CREATION)
     ========================================================= */
  function buildTailoringCard(look) {
    var card = document.createElement('article');
    card.className = 'atelier-card';

    var media = document.createElement('div');
    media.className = 'card-media portrait';
    var img = document.createElement('img');
    img.src = look.image;
    img.alt = look.name;
    var tag = document.createElement('span');
    tag.className = 'card-tag';
    tag.textContent = 'Made to Order · ' + look.turnaround;
    media.appendChild(img);
    media.appendChild(tag);

    var body = document.createElement('div');
    body.className = 'card-body';

    var meta = document.createElement('div');
    meta.className = 'card-meta';
    meta.textContent = look.categoryLabel;

    var title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = look.name;

    var desc = document.createElement('p');
    desc.className = 'card-desc';
    desc.textContent = look.description;

    var price = document.createElement('div');
    price.className = 'card-price';
    price.textContent = 'From ' + fmt(look.priceGhs);

    var actions = document.createElement('div');
    actions.className = 'card-actions';

    var tailorBtn = document.createElement('button');
    tailorBtn.type = 'button';
    tailorBtn.className = 'btn btn-dark btn-sm';
    tailorBtn.textContent = 'Tailor Style';
    tailorBtn.addEventListener('click', function () {
      openBespokeModal({ serviceType: 'Signature Style Made-to-Order', styleName: look.name, fabricId: look.defaultFabric });
    });

    var askLink = document.createElement('a');
    askLink.className = 'btn btn-outline btn-sm';
    askLink.target = '_blank';
    askLink.rel = 'noopener noreferrer';
    askLink.textContent = 'Ask WhatsApp';
    askLink.addEventListener('click', function () {
      var msg = WA.formatQuickEnquiryMessage({
        businessName: state.businessName,
        itemName: look.name,
        itemType: 'Tailored Style',
        priceLabel: 'From ' + fmt(look.priceGhs)
      });
      askLink.href = WA.buildWaLink(state.businessPhone, msg);
    });

    var bagBtn = document.createElement('button');
    bagBtn.type = 'button';
    bagBtn.className = 'btn btn-outline btn-sm full';
    bagBtn.textContent = 'Add Piece to Bag';
    bagBtn.addEventListener('click', function () {
      addToBag({
        id: look.id,
        name: look.name,
        category: 'tailoring',
        qty: 1,
        priceGhs: look.priceGhs,
        meta: 'Made-to-Order'
      });
      openBagDrawer();
    });

    actions.appendChild(tailorBtn);
    actions.appendChild(askLink);
    actions.appendChild(bagBtn);
    body.appendChild(meta);
    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(price);
    body.appendChild(actions);
    card.appendChild(media);
    card.appendChild(body);
    return card;
  }

  function buildFabricCard(fab, rerenderFn) {
    var yards = state.selectedYards[fab.id] || 4;
    var card = document.createElement('article');
    card.className = 'atelier-card';

    var media = document.createElement('div');
    media.className = 'card-media square';
    var img = document.createElement('img');
    img.src = fab.image;
    img.alt = fab.name;

    var tag = document.createElement('span');
    tag.className = 'card-tag';
    tag.textContent = fab.sku + ' · ' + fmt(fab.pricePerYardGhs) + '/yd';

    var zoomBtn = document.createElement('button');
    zoomBtn.type = 'button';
    zoomBtn.className = 'zoom-trigger';
    zoomBtn.textContent = 'Zoom Texture';
    zoomBtn.addEventListener('click', function () { openZoomModal(fab.id); });

    media.appendChild(img);
    media.appendChild(tag);
    media.appendChild(zoomBtn);

    var body = document.createElement('div');
    body.className = 'card-body';

    var meta = document.createElement('div');
    meta.className = 'card-meta';
    meta.textContent = fab.typeLabel + ' · ' + fab.composition;

    var title = document.createElement('h3');
    title.className = 'card-title';
    title.textContent = fab.name;

    var desc = document.createElement('p');
    desc.className = 'card-desc';
    desc.textContent = fab.description;

    var yardSelector = document.createElement('div');
    yardSelector.className = 'yard-selector';
    [2, 4, 6].forEach(function (y) {
      var yb = document.createElement('button');
      yb.type = 'button';
      yb.className = 'yard-btn' + (yards === y ? ' active' : '');
      yb.textContent = y + ' Yards';
      yb.addEventListener('click', function () {
        state.selectedYards[fab.id] = y;
        rerenderFn();
      });
      yardSelector.appendChild(yb);
    });

    var price = document.createElement('div');
    price.className = 'card-price';
    price.textContent = yards + ' Yards Total: ' + fmt(fab.pricePerYardGhs * yards);

    var actions = document.createElement('div');
    actions.className = 'card-actions';

    var addFabBtn = document.createElement('button');
    addFabBtn.type = 'button';
    addFabBtn.className = 'btn btn-outline btn-sm';
    addFabBtn.textContent = 'Add Fabric';
    addFabBtn.addEventListener('click', function () {
      addToBag({ id: fab.id, name: fab.name, category: 'fabric', yards: yards, qty: yards, priceGhs: fab.pricePerYardGhs });
      openBagDrawer();
    });

    var tailorFabBtn = document.createElement('button');
    tailorFabBtn.type = 'button';
    tailorFabBtn.className = 'btn btn-dark btn-sm';
    tailorFabBtn.textContent = 'Tailor Fabric';
    tailorFabBtn.addEventListener('click', function () {
      openBespokeModal({ serviceType: 'Tailor Selected Atelier Fabric', styleName: '', fabricId: fab.id });
    });

    actions.appendChild(addFabBtn);
    actions.appendChild(tailorFabBtn);
    body.appendChild(meta);
    body.appendChild(title);
    body.appendChild(desc);
    body.appendChild(yardSelector);
    body.appendChild(price);
    body.appendChild(actions);
    card.appendChild(media);
    card.appendChild(body);
    return card;
  }

  /* =========================================================
     SHARED MODAL & DRAWER HANDLERS
     ========================================================= */
  function populateModalFabricSelect() {
    var sel = document.getElementById('bFabric');
    if (!sel) return;
    sel.textContent = '';
    var optAny = document.createElement('option');
    optAny.value = "Hannabel's Atelier Recommendation";
    optAny.textContent = 'Let Hannabel Recommend a Fabric';
    sel.appendChild(optAny);
    DATA.FABRICS.forEach(function (fab) {
      var opt = document.createElement('option');
      opt.value = fab.name;
      opt.textContent = fab.name + ' (' + fmt(fab.pricePerYardGhs) + '/yd)';
      sel.appendChild(opt);
    });
  }

  function openBespokeModal(opts) {
    var o = opts || {};
    var modal = document.getElementById('bespokeModal');
    if (!modal) return;
    document.getElementById('bespokePreviewWrap').classList.add('hidden');
    if (o.serviceType) document.getElementById('bServiceType').value = o.serviceType;
    document.getElementById('bStyle').value = o.styleName || '';
    if (o.fabricId) {
      var found = DATA.FABRICS.find(function (f) { return f.id === o.fabricId; });
      if (found) document.getElementById('bFabric').value = found.name;
    }
    modal.classList.add('open');
  }

  function openZoomModal(fabricId) {
    var fab = DATA.FABRICS.find(function (f) { return f.id === fabricId; });
    if (!fab) return;
    state.zoomFabricId = fab.id;
    document.getElementById('zoomMeta').textContent = fab.sku + ' · ' + fab.typeLabel + ' · ' + fmt(fab.pricePerYardGhs) + '/yd';
    document.getElementById('zoomTitle').textContent = fab.name;
    var zImg = document.getElementById('zoomImg');
    zImg.src = fab.image;
    zImg.alt = fab.name;
    document.getElementById('zoomDesc').textContent = fab.description + ' (' + fab.composition + ')';
    document.getElementById('zoomModal').classList.add('open');
  }

  function renderBagDrawer() {
    var list = document.getElementById('bagItemsList');
    if (!list) return;
    list.textContent = '';
    document.getElementById('bagSendWrap').classList.add('hidden');

    if (state.bag.length === 0) {
      var p = document.createElement('p');
      p.className = 'card-desc';
      p.textContent = 'Your atelier bag is empty. Add a tailored piece or fabric yardage to start.';
      list.appendChild(p);
      document.getElementById('bagTotalRow').textContent = 'Estimated Total: ' + fmt(0);
      return;
    }

    var totalGhs = 0;
    state.bag.forEach(function (item, idx) {
      var units = item.category === 'fabric' ? (item.yards || 2) : (item.qty || 1);
      var lineGhs = units * Number(item.priceGhs || 0);
      totalGhs += lineGhs;

      var row = document.createElement('div');
      row.className = 'bag-row';
      var left = document.createElement('div');
      var title = document.createElement('strong');
      title.textContent = item.name;
      var sub = document.createElement('div');
      sub.className = 'card-desc';
      sub.textContent = (item.category === 'fabric' ? units + ' yards' : units + 'x ' + (item.meta || 'Made-to-Order')) + ' · ' + fmt(lineGhs);
      left.appendChild(title);
      left.appendChild(sub);

      var removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'btn btn-outline btn-sm';
      removeBtn.textContent = 'Remove';
      removeBtn.addEventListener('click', function () {
        state.bag.splice(idx, 1);
        saveBag();
        renderBagDrawer();
      });
      row.appendChild(left);
      row.appendChild(removeBtn);
      list.appendChild(row);
    });

    document.getElementById('bagTotalRow').textContent = 'Estimated Total: ' + fmt(totalGhs);
  }

  function openBagDrawer() {
    renderBagDrawer();
    document.getElementById('bagDrawer').classList.add('open');
  }

  function renderSearchResults(query) {
    var box = document.getElementById('searchResults');
    if (!box) return;
    box.textContent = '';
    var q = String(query || '').trim().toLowerCase();

    var matches = [];
    DATA.TAILORING_LOOKS.forEach(function (l) {
      if (!q || l.name.toLowerCase().indexOf(q) !== -1 || l.categoryLabel.toLowerCase().indexOf(q) !== -1) {
        matches.push({ title: l.name, sub: 'Tailoring · From ' + fmt(l.priceGhs), href: './tailoring.html' });
      }
    });
    DATA.FABRICS.forEach(function (f) {
      if (!q || f.name.toLowerCase().indexOf(q) !== -1 || f.typeLabel.toLowerCase().indexOf(q) !== -1 || f.sku.toLowerCase().indexOf(q) !== -1) {
        matches.push({ title: f.name, sub: f.sku + ' · ' + fmt(f.pricePerYardGhs) + '/yd', href: './fabrics.html' });
      }
    });

    if (matches.length === 0) {
      var empty = document.createElement('p');
      empty.className = 'card-desc';
      empty.textContent = 'No matching styles or fabrics found.';
      box.appendChild(empty);
      return;
    }

    matches.slice(0, 6).forEach(function (m) {
      var row = document.createElement('a');
      row.href = m.href;
      row.className = 'bag-row';
      var left = document.createElement('div');
      var t = document.createElement('strong');
      t.textContent = m.title;
      var s = document.createElement('div');
      s.className = 'card-desc';
      s.textContent = m.sub;
      left.appendChild(t);
      left.appendChild(s);
      var arrow = document.createElement('span');
      arrow.className = 'card-meta';
      arrow.textContent = 'View →';
      row.appendChild(left);
      row.appendChild(arrow);
      box.appendChild(row);
    });
  }

  /* =========================================================
     PAGE-SPECIFIC HYDRATION
     ========================================================= */
  function initHomePage() {
    var slider = document.getElementById('heroSlider');
    var dotsWrap = document.getElementById('heroDots');
    if (slider && dotsWrap) {
      slider.textContent = '';
      dotsWrap.textContent = '';

      DATA.HERO_SLIDES.forEach(function (slide, idx) {
        var el = document.createElement('div');
        el.className = 'hero-slide' + (idx === 0 ? ' active' : '');

        var img = document.createElement('img');
        img.src = slide.image;
        img.alt = slide.title;
        var scrim = document.createElement('div');
        scrim.className = 'hero-scrim';

        var overlay = document.createElement('div');
        overlay.className = 'hero-overlay-content';
        var container = document.createElement('div');
        container.className = 'container hero-overlay-grid';

        var copyBlock = document.createElement('div');
        copyBlock.className = 'hero-copy-block';
        var eb = document.createElement('p');
        eb.className = 'hero-eyebrow';
        eb.textContent = slide.eyebrow;
        var h1 = document.createElement('h1');
        h1.className = 'hero-headline';
        h1.textContent = slide.title;
        var p = document.createElement('p');
        p.className = 'hero-subcopy';
        p.textContent = slide.copy;
        copyBlock.appendChild(eb);
        copyBlock.appendChild(h1);
        copyBlock.appendChild(p);

        var cta = document.createElement('a');
        cta.href = slide.ctaHref;
        cta.className = 'btn btn-bronze-dark';
        cta.textContent = slide.ctaLabel;

        container.appendChild(copyBlock);
        container.appendChild(cta);
        overlay.appendChild(container);
        el.appendChild(img);
        el.appendChild(scrim);
        el.appendChild(overlay);
        slider.appendChild(el);

        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'slide-dot' + (idx === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Slide ' + (idx + 1));
        dot.addEventListener('click', function () { goToHeroSlide(idx); });
        dotsWrap.appendChild(dot);
      });

      state.heroTimer = setInterval(function () {
        goToHeroSlide((state.heroIndex + 1) % DATA.HERO_SLIDES.length);
      }, 6000);
    }

    renderHomeLatestTab();
    renderJournalGrid('homeJournalGrid');
    document.querySelectorAll('[data-home-tab]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.homeTab = btn.dataset.homeTab;
        document.querySelectorAll('[data-home-tab]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderHomeLatestTab();
      });
    });
  }

  function goToHeroSlide(idx) {
    state.heroIndex = idx;
    document.querySelectorAll('.hero-slide').forEach(function (el, i) { el.classList.toggle('active', i === idx); });
    document.querySelectorAll('.slide-dot').forEach(function (el, i) { el.classList.toggle('active', i === idx); });
  }

  function renderHomeLatestTab() {
    var grid = document.getElementById('homeLatestGrid');
    if (!grid) return;
    grid.textContent = '';
    if (state.homeTab === 'tailoring') {
      DATA.TAILORING_LOOKS.slice(0, 6).forEach(function (look) {
        grid.appendChild(buildTailoringCard(look));
      });
    } else {
      DATA.FABRICS.slice(0, 6).forEach(function (fab) {
        grid.appendChild(buildFabricCard(fab, renderHomeLatestTab));
      });
    }
  }

  function initTailoringPage() {
    renderTailoringCatalog();
    document.querySelectorAll('[data-style-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.styleFilter = btn.dataset.styleFilter;
        document.querySelectorAll('[data-style-filter]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderTailoringCatalog();
      });
    });
    var sortEl = document.getElementById('styleSort');
    if (sortEl) {
      sortEl.addEventListener('change', function () {
        state.styleSort = sortEl.value;
        renderTailoringCatalog();
      });
    }
    var inspoBtn = document.getElementById('customIdeaBtn');
    if (inspoBtn) {
      inspoBtn.addEventListener('click', function () {
        openBespokeModal({ serviceType: 'Custom Design / Own Inspo' });
      });
    }
  }

  function renderTailoringCatalog() {
    var grid = document.getElementById('tailoringGrid');
    if (!grid) return;
    grid.textContent = '';
    var items = DATA.TAILORING_LOOKS.filter(function (look) {
      return state.styleFilter === 'all' || look.category === state.styleFilter;
    });
    if (state.styleSort === 'price-asc') items.sort(function (a, b) { return a.priceGhs - b.priceGhs; });
    else if (state.styleSort === 'price-desc') items.sort(function (a, b) { return b.priceGhs - a.priceGhs; });
    items.forEach(function (look) { grid.appendChild(buildTailoringCard(look)); });
  }

  function initFabricsPage() {
    renderFabricsCatalog();
    document.querySelectorAll('[data-fabric-type]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.fabricType = btn.dataset.fabricType;
        document.querySelectorAll('[data-fabric-type]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderFabricsCatalog();
      });
    });
    document.querySelectorAll('[data-fabric-color]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.fabricColor = btn.dataset.fabricColor;
        document.querySelectorAll('[data-fabric-color]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderFabricsCatalog();
      });
    });
  }

  function renderFabricsCatalog() {
    var grid = document.getElementById('fabricGrid');
    if (!grid) return;
    grid.textContent = '';
    var filtered = DATA.FABRICS.filter(function (fab) {
      return (state.fabricType === 'all' || fab.type === state.fabricType) &&
        (state.fabricColor === 'all' || fab.color === state.fabricColor);
    });
    if (filtered.length === 0) {
      var p = document.createElement('p');
      p.className = 'card-desc';
      p.textContent = 'No fabrics match that combination—clear a filter above to view all curated textiles.';
      grid.appendChild(p);
      return;
    }
    filtered.forEach(function (fab) { grid.appendChild(buildFabricCard(fab, renderFabricsCatalog)); });
  }

  function initHisHersPage() {
    var sel = document.getElementById('hhFabric');
    var swatches = document.getElementById('hhSwatchStrip');
    if (sel) {
      sel.textContent = '';
      DATA.FABRICS.forEach(function (fab) {
        var opt = document.createElement('option');
        opt.value = fab.name;
        opt.textContent = fab.name + ' (' + fmt(fab.pricePerYardGhs) + '/yd)';
        sel.appendChild(opt);
      });
      sel.value = state.selectedHisHersFabric;
      sel.addEventListener('change', function () { state.selectedHisHersFabric = sel.value; });
    }
    if (swatches) {
      swatches.textContent = '';
      DATA.FABRICS.slice(0, 4).forEach(function (fab) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'filter-pill';
        btn.textContent = fab.sku + ' · ' + fab.name.split(' ')[0];
        btn.addEventListener('click', function () {
          state.selectedHisHersFabric = fab.name;
          if (sel) sel.value = fab.name;
        });
        swatches.appendChild(btn);
      });
    }

    var sendBtn = document.getElementById('hhSendWaBtn');
    if (sendBtn) {
      sendBtn.addEventListener('click', async function () {
        var msg = WA.formatHisHersMessage({
          businessName: state.businessName,
          fabricName: document.getElementById('hhFabric').value,
          herStyle: document.getElementById('hhHerStyle').value,
          hisStyle: document.getElementById('hhHisStyle').value,
          eventDate: document.getElementById('hhDate').value,
          customerName: document.getElementById('hhName').value.trim(),
          note: document.getElementById('hhNote').value.trim()
        });
        await submitOrderToBackendIfOnline(
          [{ id: 'TBA-HISHERS', name: 'His & Hers Bespoke Set', category: 'tailoring', qty: 1, priceGhs: 1450, meta: document.getElementById('hhFabric').value }],
          msg,
          document.getElementById('hhName').value.trim(),
          '',
          'website_hishers'
        );
        window.open(WA.buildWaLink(state.businessPhone, msg), '_blank', 'noopener,noreferrer');
      });
    }

    var addBtn = document.getElementById('hhAddBagBtn');
    if (addBtn) {
      addBtn.addEventListener('click', function () {
        addToBag({
          id: 'TBA-HISHERS-SET',
          name: 'His & Hers Bespoke Couple Set',
          category: 'tailoring',
          qty: 1,
          priceGhs: 1450,
          meta: document.getElementById('hhFabric').value
        });
        openBagDrawer();
      });
    }
  }

  function renderJournalGrid(targetId) {
    var grid = document.getElementById(targetId);
    if (!grid) return;
    grid.textContent = '';
    DATA.JOURNAL_POSTS.forEach(function (post) {
      var card = document.createElement('article');
      card.className = 'journal-card';
      var img = document.createElement('img');
      img.src = post.image;
      img.alt = post.title;
      var body = document.createElement('div');
      body.className = 'journal-body';
      var h3 = document.createElement('h3');
      h3.textContent = post.title;
      var p = document.createElement('p');
      p.className = 'card-desc';
      p.textContent = post.excerpt;
      var a = document.createElement('a');
      a.href = post.href;
      a.className = 'journal-readmore';
      a.textContent = post.ctaLabel;
      var date = document.createElement('div');
      date.className = 'journal-date';
      date.textContent = post.date;
      body.appendChild(h3);
      body.appendChild(p);
      body.appendChild(a);
      body.appendChild(date);
      card.appendChild(img);
      card.appendChild(body);
      grid.appendChild(card);
    });
  }

  function initLookbookPage() {
    renderJournalGrid('lookbookJournalGrid');
    var revGrid = document.getElementById('reviewsGrid');
    if (revGrid) {
      revGrid.textContent = '';
      DATA.CLIENT_REVIEWS.forEach(function (rev) {
        var card = document.createElement('article');
        card.className = 'review-card';
        var q = document.createElement('p');
        q.className = 'review-quote';
        q.textContent = rev.quote;
        var a = document.createElement('div');
        a.className = 'review-author';
        a.textContent = rev.author;
        card.appendChild(q);
        card.appendChild(a);
        revGrid.appendChild(card);
      });
    }
  }

  function initBookPage() {
    var fabSel = document.getElementById('bpFabric');
    if (fabSel) {
      fabSel.textContent = '';
      var optAny = document.createElement('option');
      optAny.value = "Hannabel's Atelier Recommendation";
      optAny.textContent = 'Let Hannabel Recommend a Fabric';
      fabSel.appendChild(optAny);
      DATA.FABRICS.forEach(function (fab) {
        var opt = document.createElement('option');
        opt.value = fab.name;
        opt.textContent = fab.name + ' (' + fmt(fab.pricePerYardGhs) + '/yd)';
        fabSel.appendChild(opt);
      });
    }

    var stdBtn = document.getElementById('bpSizeStandard');
    var custBtn = document.getElementById('bpSizeCustom');
    if (stdBtn && custBtn) {
      stdBtn.addEventListener('click', function () {
        state.bookPageSizingMode = 'standard';
        stdBtn.classList.add('active');
        custBtn.classList.remove('active');
        document.getElementById('bpStandardWrap').classList.remove('hidden');
        document.getElementById('bpCustomWrap').classList.add('hidden');
      });
      custBtn.addEventListener('click', function () {
        state.bookPageSizingMode = 'custom';
        custBtn.classList.add('active');
        stdBtn.classList.remove('active');
        document.getElementById('bpStandardWrap').classList.add('hidden');
        document.getElementById('bpCustomWrap').classList.remove('hidden');
      });
    }

    var form = document.getElementById('bookPageForm');
    if (form) {
      form.addEventListener('submit', async function (e) {
        e.preventDefault();
        var payload = {
          businessName: state.businessName,
          serviceType: document.getElementById('bpService').value,
          styleName: document.getElementById('bpStyle').value.trim(),
          fabricName: document.getElementById('bpFabric').value,
          sizingMode: state.bookPageSizingMode,
          standardSize: document.getElementById('bpStandardSize').value,
          measurements: {
            bust: document.getElementById('bpBust').value.trim(),
            waist: document.getElementById('bpWaist').value.trim(),
            hips: document.getElementById('bpHips').value.trim(),
            length: document.getElementById('bpLength').value.trim()
          },
          eventDate: document.getElementById('bpDate').value,
          customerName: document.getElementById('bpName').value.trim(),
          deliveryLocation: document.getElementById('bpLocation').value.trim(),
          note: document.getElementById('bpNotes').value.trim()
        };

        var msg = WA.formatBespokeRequestMessage(payload);
        var res = await submitOrderToBackendIfOnline(
          [{ id: 'BESPOKE-BOOK', name: payload.styleName || payload.serviceType, category: 'tailoring', qty: 1, priceGhs: 400, meta: payload.fabricName }],
          msg,
          payload.customerName,
          payload.deliveryLocation,
          'website_bespoke'
        );
        if (res && res.order) {
          payload.orderRef = res.order.ref;
          msg = WA.formatBespokeRequestMessage(payload);
        }

        document.getElementById('bpPreviewBox').textContent = msg;
        document.getElementById('bpPreviewWrap').classList.remove('hidden');
        window.open(WA.buildWaLink(state.businessPhone, msg), '_blank', 'noopener,noreferrer');
      });
    }
  }

  /* =========================================================
     SHARED EVENT WIRING & INIT
     ========================================================= */
  function wireSharedEvents() {
    var menuBtn = document.getElementById('mobileMenuBtn');
    var nav = document.getElementById('primaryNav');
    if (menuBtn && nav) {
      menuBtn.addEventListener('click', function () {
        var open = nav.classList.toggle('mobile-open');
        menuBtn.setAttribute('aria-expanded', String(open));
      });
    }

    document.querySelectorAll('.currency-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.currency === state.currency);
      btn.addEventListener('click', function () {
        saveCurrency(btn.dataset.currency);
        document.querySelectorAll('.currency-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
        populateModalFabricSelect();
        renderHomeLatestTab();
        renderTailoringCatalog();
        renderFabricsCatalog();
        renderBagDrawer();
      });
    });

    var openSearchBtn = document.getElementById('openSearchBtn');
    if (openSearchBtn) {
      openSearchBtn.addEventListener('click', function () {
        renderSearchResults('');
        document.getElementById('searchModal').classList.add('open');
        document.getElementById('searchInput').focus();
      });
    }
    var searchInput = document.getElementById('searchInput');
    if (searchInput) {
      searchInput.addEventListener('input', function () { renderSearchResults(searchInput.value); });
    }

    document.getElementById('openBagBtn').addEventListener('click', openBagDrawer);
    document.getElementById('closeBagBtn').addEventListener('click', function () {
      document.getElementById('bagDrawer').classList.remove('open');
    });

    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.getElementById(btn.dataset.closeModal).classList.remove('open');
      });
    });

    document.getElementById('sizeModeStandard').addEventListener('click', function () {
      state.sizingMode = 'standard';
      document.getElementById('sizeModeStandard').classList.add('active');
      document.getElementById('sizeModeCustom').classList.remove('active');
      document.getElementById('standardSizeWrap').classList.remove('hidden');
      document.getElementById('customMeasureWrap').classList.add('hidden');
    });
    document.getElementById('sizeModeCustom').addEventListener('click', function () {
      state.sizingMode = 'custom';
      document.getElementById('sizeModeCustom').classList.add('active');
      document.getElementById('sizeModeStandard').classList.remove('active');
      document.getElementById('standardSizeWrap').classList.add('hidden');
      document.getElementById('customMeasureWrap').classList.remove('hidden');
    });

    document.getElementById('bespokeForm').addEventListener('submit', async function (e) {
      e.preventDefault();
      var payload = {
        businessName: state.businessName,
        serviceType: document.getElementById('bServiceType').value,
        styleName: document.getElementById('bStyle').value.trim(),
        fabricName: document.getElementById('bFabric').value,
        sizingMode: state.sizingMode,
        standardSize: document.getElementById('bStandardSize').value,
        measurements: {
          bust: document.getElementById('mBust').value.trim(),
          waist: document.getElementById('mWaist').value.trim(),
          hips: document.getElementById('mHips').value.trim(),
          length: document.getElementById('mLength').value.trim()
        },
        eventDate: document.getElementById('bEventDate').value,
        customerName: document.getElementById('bCustName').value.trim(),
        deliveryLocation: document.getElementById('bDelivery').value.trim(),
        note: document.getElementById('bNotes').value.trim()
      };
      var msg = WA.formatBespokeRequestMessage(payload);
      var res = await submitOrderToBackendIfOnline(
        [{ id: 'BESPOKE-MODAL', name: payload.styleName || payload.serviceType, category: 'tailoring', qty: 1, priceGhs: 400, meta: payload.fabricName }],
        msg,
        payload.customerName,
        payload.deliveryLocation,
        'website_bespoke'
      );
      if (res && res.order) {
        payload.orderRef = res.order.ref;
        msg = WA.formatBespokeRequestMessage(payload);
      }
      document.getElementById('bespokePreviewBox').textContent = msg;
      document.getElementById('bespokePreviewWrap').classList.remove('hidden');
      window.open(WA.buildWaLink(state.businessPhone, msg), '_blank', 'noopener,noreferrer');
    });

    document.getElementById('bespokeAddBagBtn').addEventListener('click', function () {
      addToBag({
        id: 'BESPOKE-' + Date.now(),
        name: document.getElementById('bStyle').value.trim() || 'Custom Tailoring Deposit',
        category: 'tailoring',
        qty: 1,
        priceGhs: 400,
        meta: '50% Tailoring Deposit · ' + document.getElementById('bFabric').value
      });
      document.getElementById('bespokeModal').classList.remove('open');
      openBagDrawer();
    });

    document.getElementById('zoomTailorBtn').addEventListener('click', function () {
      document.getElementById('zoomModal').classList.remove('open');
      openBespokeModal({ serviceType: 'Tailor Selected Atelier Fabric', fabricId: state.zoomFabricId });
    });
    document.getElementById('zoomAddFabricBtn').addEventListener('click', function () {
      var fab = DATA.FABRICS.find(function (f) { return f.id === state.zoomFabricId; });
      if (!fab) return;
      addToBag({ id: fab.id, name: fab.name, category: 'fabric', yards: 4, qty: 4, priceGhs: fab.pricePerYardGhs });
      document.getElementById('zoomModal').classList.remove('open');
      openBagDrawer();
    });

    document.getElementById('bagGenerateBtn').addEventListener('click', async function () {
      if (state.bag.length === 0) return;
      var customerName = document.getElementById('bagName').value.trim();
      var deliveryLocation = document.getElementById('bagLocation').value.trim();
      var eventDate = document.getElementById('bagDate').value;
      var msg = WA.formatBagOrderMessage({
        businessName: state.businessName,
        items: state.bag,
        currency: state.currency,
        customerName: customerName,
        deliveryLocation: deliveryLocation,
        eventDate: eventDate
      });
      var res = await submitOrderToBackendIfOnline(state.bag, msg, customerName, deliveryLocation, 'website_bag');
      if (res && res.order) {
        msg = WA.formatBagOrderMessage({
          businessName: state.businessName,
          items: state.bag,
          currency: state.currency,
          customerName: customerName,
          deliveryLocation: deliveryLocation,
          eventDate: eventDate,
          orderRef: res.order.ref
        });
      }
      document.getElementById('bagPreviewBox').textContent = msg;
      document.getElementById('bagWaLink').href = WA.buildWaLink(state.businessPhone, msg);
      document.getElementById('bagSendWrap').classList.remove('hidden');
    });

    document.getElementById('bagCopyBtn').addEventListener('click', function () {
      var text = document.getElementById('bagPreviewBox').textContent;
      if (navigator.clipboard) navigator.clipboard.writeText(text);
      document.getElementById('bagCopyBtn').textContent = 'Copied!';
      setTimeout(function () { document.getElementById('bagCopyBtn').textContent = 'Copy Order Text'; }, 1500);
    });

    var floatingBtn = document.getElementById('floatingWaBtn');
    floatingBtn.addEventListener('click', function () {
      var msg = WA.formatQuickEnquiryMessage({
        businessName: state.businessName,
        itemName: 'General Tailoring & Fabric Enquiry',
        question: 'Hello Akonwaa! I am browsing your website and would love help with a tailored outfit or fabric order.'
      });
      window.open(WA.buildWaLink(state.businessPhone, msg), '_blank', 'noopener,noreferrer');
    });

    var vipBtn = document.getElementById('vipJoinBtn');
    if (vipBtn) {
      vipBtn.addEventListener('click', function () {
        var msg = WA.formatQuickEnquiryMessage({
          businessName: state.businessName,
          itemName: 'WhatsApp Atelier VIP Updates',
          question: 'Hello Akonwaa! Please add me to your WhatsApp broadcast updates for new fabric drops and tailoring slots.'
        });
        window.open(WA.buildWaLink(state.businessPhone, msg), '_blank', 'noopener,noreferrer');
      });
    }
  }

  async function init() {
    injectSharedHeader();
    injectSharedFooter();
    injectSharedOverlays();

    try {
      if (location.protocol !== 'file:') {
        var res = await fetch('/api/config');
        if (res.ok) {
          var cfg = await res.json();
          state.serverOnline = true;
          state.businessName = cfg.businessName || state.businessName;
          state.businessPhone = cfg.businessWhatsAppNumber || state.businessPhone;
          var line = document.getElementById('integrationStatusLine');
          if (line) line.textContent = 'Option 2 Cloud API Connected (' + (cfg.dryRun ? 'Dry-Run' : 'Live') + ')';
        }
      }
    } catch (e) {}

    populateModalFabricSelect();
    wireSharedEvents();
    updateBagBadge();

    if (state.page === 'home') initHomePage();
    else if (state.page === 'tailoring') initTailoringPage();
    else if (state.page === 'fabrics') initFabricsPage();
    else if (state.page === 'his-and-hers') initHisHersPage();
    else if (state.page === 'lookbook') initLookbookPage();
    else if (state.page === 'book') initBookPage();
  }

  init();
})();
