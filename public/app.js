(function () {
  'use strict';

  var TAILORING_LOOKS = [
    {
      id: 'TBA-LOOK-01',
      name: 'Royal Cobalt Beaded Corset Gown',
      category: 'corsets',
      categoryLabel: 'Corsets & Sets',
      priceGhs: 950,
      turnaround: '10–14 days',
      defaultFabric: 'FAB-COBALT-WAX',
      image: './assets/images/look-ankara-gown.png',
      description: 'Sculpted royal cobalt corset bodice with hand-beaded trim paired with geometric rust-and-blue wax-print mermaid skirt.'
    },
    {
      id: 'TBA-LOOK-02',
      name: 'Burnt Orange & Teal Print Couture Gown',
      category: 'corsets',
      categoryLabel: 'Corsets & Sets',
      priceGhs: 920,
      turnaround: '10–14 days',
      defaultFabric: 'FAB-SUNBURST',
      image: './assets/images/look-burnt-orange-gown.png',
      description: 'Structured burnt-orange corset bodice with beaded basque waist and fitted teal-and-copper geometric wax-print long sleeves.'
    },
    {
      id: 'TBA-LOOK-03',
      name: 'Olive Crystal-Capelet Midi Dress',
      category: 'occasion',
      categoryLabel: 'Occasionwear',
      priceGhs: 860,
      turnaround: '7–10 days',
      defaultFabric: 'FAB-BRONZE-SATIN',
      image: './assets/images/look-olive-couture.png',
      description: 'Sweetheart tailored olive pencil midi with gold-button hip tabs and detachable crystal-trimmed structured bolero.'
    },
    {
      id: 'TBA-LOOK-04',
      name: 'Navy Pinstripe Executive Power Suit',
      category: 'suiting',
      categoryLabel: 'Executive Suiting',
      priceGhs: 1180,
      turnaround: '10–14 days',
      defaultFabric: 'FAB-NAVY-SUIT',
      image: './assets/images/look-navy-suit.png',
      description: 'Razor-sharp bespoke navy pinstripe blazer, matching tie, and tailored flared trousers cut for commanding posture.'
    },
    {
      id: 'TBA-LOOK-05',
      name: 'Blush Crystal-Lapel Tailored Suit',
      category: 'suiting',
      categoryLabel: 'Executive Suiting',
      priceGhs: 1220,
      turnaround: '10–14 days',
      defaultFabric: 'FAB-NAVY-SUIT',
      image: './assets/images/look-pink-suit.png',
      description: 'Bespoke blush-pink single-breasted blazer featuring crystal-embellished peak lapels and pocket flaps with slim trousers.'
    },
    {
      id: 'TBA-LOOK-06',
      name: 'Amber & Espresso Abstract Tailored Shirt',
      category: 'menswear',
      categoryLabel: 'Menswear',
      priceGhs: 480,
      turnaround: '5–7 days',
      defaultFabric: 'FAB-SUNBURST',
      image: './assets/images/look-mens-shirt.png',
      description: 'Crisp menswear long-sleeve print shirt elevated with solid espresso collar, buttoned chest flap pocket, and French-finish cuffs.'
    },
    {
      id: 'TBA-LOOK-07',
      name: 'Medallion Wax His & Hers Couple Set',
      category: 'hishers',
      categoryLabel: 'His & Hers',
      priceGhs: 1450,
      turnaround: '10–14 days',
      defaultFabric: 'FAB-COBALT-WAX',
      image: './assets/images/look-his-hers.png',
      description: 'Coordinated half-black/half-print tailored shirt with black trousers paired with a sweetheart flared midi dress.'
    },
    {
      id: 'TBA-LOOK-08',
      name: 'Contrasting-Sleeve Ankara Midi Duo',
      category: 'occasion',
      categoryLabel: 'Occasionwear',
      priceGhs: 740,
      turnaround: '7–10 days',
      defaultFabric: 'FAB-SUNBURST',
      image: './assets/images/look-duo-midi.png',
      description: 'Signature A-line African wax-print midi dresses finished with sculpted solid-crepe puff and draped shoulder sleeves.'
    }
  ];

  var FABRICS = [
    {
      id: 'FAB-SUNBURST',
      name: 'Sunburst Terracotta Wax Print',
      type: 'wax',
      typeLabel: 'Wax Print / Ankara',
      color: 'terracotta',
      pricePerYardGhs: 95,
      image: './assets/images/fabric-sunburst-wax.png',
      description: '100% crisp combed cotton wax print in warm terracotta, burnt orange, and bronze-gold geometric motifs.'
    },
    {
      id: 'FAB-COBALT-WAX',
      name: 'Royal Cobalt & Obsidian Wax Print',
      type: 'wax',
      typeLabel: 'Wax Print / Ankara',
      color: 'cobalt',
      pricePerYardGhs: 95,
      image: './assets/images/fabric-cobalt-wax.png',
      description: 'Bold royal blue and obsidian architectural repeat—ideal for His & Hers sets, shirts, and structured skirts.'
    },
    {
      id: 'FAB-BRONZE-SATIN',
      name: 'Espresso Duchess Satin & Woven Trim',
      type: 'satin',
      typeLabel: 'Satin & Silk',
      color: 'bronze',
      pricePerYardGhs: 110,
      image: './assets/images/fabric-bronze-satin.png',
      description: 'Heavyweight bridal-grade duchess satin with rich matte-glow drape and coordinating woven accent trim.'
    },
    {
      id: 'FAB-KENTE-ACCENT',
      name: 'Handwoven Gold & Espresso Kente Trim',
      type: 'kente',
      typeLabel: 'Kente & Woven',
      color: 'terracotta',
      pricePerYardGhs: 145,
      image: './assets/images/fabric-sunburst-wax.png',
      description: 'Vibrant woven celebratory strips suited for graduation stoles, corset panels, and traditional engagement accents.'
    },
    {
      id: 'FAB-NAVY-SUIT',
      name: 'Midnight Twill Tailoring Suiting',
      type: 'suiting',
      typeLabel: 'Suiting & Mesh',
      color: 'cobalt',
      pricePerYardGhs: 120,
      image: './assets/images/fabric-cobalt-wax.png',
      description: 'Breathable structured suiting weave engineered to hold crisp lapels and trousers in warm climates.'
    },
    {
      id: 'FAB-MESH-BRONZE',
      name: 'Cocoa Bridal Illusion Mesh & Satin Duo',
      type: 'suiting',
      typeLabel: 'Suiting & Mesh',
      color: 'bronze',
      pricePerYardGhs: 105,
      image: './assets/images/fabric-bronze-satin.png',
      description: 'Skin-tone stretch illusion mesh paired with bronze satin backing for sculpted necklines and sheer sleeves.'
    }
  ];

  var BAG_STORAGE_KEY = 'tba_atelier_bag_v1';

  var state = {
    currency: 'GHS',
    styleFilter: 'all',
    fabricType: 'all',
    fabricColor: 'all',
    selectedYards: {},
    bag: loadBag(),
    sizingMode: 'standard',
    serverOnline: false,
    businessName: WhatsAppHandoff.DEFAULT_BUSINESS,
    businessPhone: WhatsAppHandoff.DEFAULT_PHONE,
    zoomFabricId: null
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

  function updateBagBadge() {
    var count = state.bag.reduce(function (sum, item) { return sum + (item.category === 'fabric' ? 1 : (item.qty || 1)); }, 0);
    document.getElementById('bagCount').textContent = String(count);
  }

  function fmt(amountGhs) {
    return WhatsAppHandoff.formatCurrency(amountGhs, state.currency);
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

  function renderTailoringGrid() {
    var grid = document.getElementById('tailoringGrid');
    grid.textContent = '';

    var filtered = TAILORING_LOOKS.filter(function (look) {
      return state.styleFilter === 'all' || look.category === state.styleFilter;
    });

    filtered.forEach(function (look) {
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
      tailorBtn.textContent = 'Tailor This Style';
      tailorBtn.addEventListener('click', function () {
        openBespokeModal({ serviceType: 'Signature Style Made-to-Order', styleName: look.name, fabricId: look.defaultFabric });
      });

      var askLink = document.createElement('a');
      askLink.className = 'btn btn-outline btn-sm';
      askLink.target = '_blank';
      askLink.rel = 'noopener noreferrer';
      askLink.textContent = 'Ask on WhatsApp';
      askLink.addEventListener('click', function () {
        var msg = WhatsAppHandoff.formatQuickEnquiryMessage({
          businessName: state.businessName,
          itemName: look.name,
          itemType: 'Tailored Style',
          priceLabel: 'From ' + fmt(look.priceGhs)
        });
        askLink.href = WhatsAppHandoff.buildWaLink(state.businessPhone, msg);
      });

      var bagBtn = document.createElement('button');
      bagBtn.type = 'button';
      bagBtn.className = 'btn btn-outline btn-sm full';
      bagBtn.textContent = 'Add Tailoring Piece to Bag';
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
      grid.appendChild(card);
    });
  }

  function renderFabricGrid() {
    var grid = document.getElementById('fabricGrid');
    grid.textContent = '';

    var filtered = FABRICS.filter(function (fab) {
      var typeOk = state.fabricType === 'all' || fab.type === state.fabricType;
      var colorOk = state.fabricColor === 'all' || fab.color === state.fabricColor;
      return typeOk && colorOk;
    });

    if (filtered.length === 0) {
      var empty = document.createElement('p');
      empty.className = 'section-desc';
      empty.textContent = 'No fabrics match that exact combination—try switching tone or fabric filters above.';
      grid.appendChild(empty);
      return;
    }

    filtered.forEach(function (fab) {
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
      tag.textContent = fmt(fab.pricePerYardGhs) + ' / yard';

      var zoomBtn = document.createElement('button');
      zoomBtn.type = 'button';
      zoomBtn.className = 'zoom-trigger';
      zoomBtn.textContent = 'Zoom Texture';
      zoomBtn.addEventListener('click', function () {
        openZoomModal(fab.id);
      });

      media.appendChild(img);
      media.appendChild(tag);
      media.appendChild(zoomBtn);

      var body = document.createElement('div');
      body.className = 'card-body';

      var meta = document.createElement('div');
      meta.className = 'card-meta';
      meta.textContent = fab.typeLabel;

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
          renderFabricGrid();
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
        addToBag({
          id: fab.id,
          name: fab.name,
          category: 'fabric',
          yards: yards,
          qty: yards,
          priceGhs: fab.pricePerYardGhs
        });
        openBagDrawer();
      });

      var tailorFabBtn = document.createElement('button');
      tailorFabBtn.type = 'button';
      tailorFabBtn.className = 'btn btn-dark btn-sm';
      tailorFabBtn.textContent = 'Tailor This Fabric';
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
      grid.appendChild(card);
    });
  }

  function populateFabricSelects() {
    ['hhFabric', 'bFabric'].forEach(function (selectId) {
      var sel = document.getElementById(selectId);
      sel.textContent = '';
      if (selectId === 'bFabric') {
        var optAny = document.createElement('option');
        optAny.value = "Hannabel's Atelier Recommendation";
        optAny.textContent = "Let Hannabel Recommend a Fabric";
        sel.appendChild(optAny);
      }
      FABRICS.forEach(function (fab) {
        var opt = document.createElement('option');
        opt.value = fab.name;
        opt.dataset.fabricId = fab.id;
        opt.textContent = fab.name + ' (' + fmt(fab.pricePerYardGhs) + '/yd)';
        sel.appendChild(opt);
      });
    });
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

  function renderBagDrawer() {
    var list = document.getElementById('bagItemsList');
    list.textContent = '';
    document.getElementById('bagSendWrap').classList.add('hidden');

    if (state.bag.length === 0) {
      var p = document.createElement('p');
      p.className = 'card-desc';
      p.textContent = 'Your atelier bag is empty. Add a tailored look or fabric yardage to begin.';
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

  function openBespokeModal(opts) {
    var o = opts || {};
    document.getElementById('bespokePreviewWrap').classList.add('hidden');
    if (o.serviceType) document.getElementById('bServiceType').value = o.serviceType;
    document.getElementById('bStyle').value = o.styleName || '';

    var fabSel = document.getElementById('bFabric');
    if (o.fabricId) {
      var found = FABRICS.find(function (f) { return f.id === o.fabricId; });
      if (found) fabSel.value = found.name;
    }
    document.getElementById('bespokeModal').classList.add('open');
  }

  function openZoomModal(fabricId) {
    var fab = FABRICS.find(function (f) { return f.id === fabricId; });
    if (!fab) return;
    state.zoomFabricId = fab.id;
    document.getElementById('zoomMeta').textContent = fab.typeLabel + ' · ' + fmt(fab.pricePerYardGhs) + ' / yard';
    document.getElementById('zoomTitle').textContent = fab.name;
    var zImg = document.getElementById('zoomImg');
    zImg.src = fab.image;
    zImg.alt = fab.name;
    document.getElementById('zoomDesc').textContent = fab.description;
    document.getElementById('zoomModal').classList.add('open');
  }

  function setSizingMode(mode) {
    state.sizingMode = mode;
    document.getElementById('sizeModeStandard').classList.toggle('active', mode === 'standard');
    document.getElementById('sizeModeCustom').classList.toggle('active', mode === 'custom');
    document.getElementById('standardSizeWrap').classList.toggle('hidden', mode !== 'standard');
    document.getElementById('customMeasureWrap').classList.toggle('hidden', mode !== 'custom');
  }

  async function init() {
    try {
      if (location.protocol !== 'file:') {
        var res = await fetch('/api/config');
        if (res.ok) {
          var cfg = await res.json();
          state.serverOnline = true;
          state.businessName = cfg.businessName || state.businessName;
          state.businessPhone = cfg.businessWhatsAppNumber || state.businessPhone;
          document.getElementById('integrationStatusLine').textContent =
            'Mode: Option 2 Cloud API Webhook Connected (' + (cfg.dryRun ? 'Dry-Run' : 'Live') + ')';
        }
      }
    } catch (e) {}

    // Mobile nav toggle
    var menuBtn = document.getElementById('mobileMenuBtn');
    var nav = document.getElementById('primaryNav');
    menuBtn.addEventListener('click', function () {
      var open = nav.classList.toggle('mobile-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });

    // Currency switcher
    document.querySelectorAll('.currency-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.currency = btn.dataset.currency;
        document.querySelectorAll('.currency-btn').forEach(function (b) { b.classList.toggle('active', b === btn); });
        populateFabricSelects();
        renderTailoringGrid();
        renderFabricGrid();
        renderBagDrawer();
      });
    });

    // Style filters
    document.querySelectorAll('[data-style-filter]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.styleFilter = btn.dataset.styleFilter;
        document.querySelectorAll('[data-style-filter]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderTailoringGrid();
      });
    });

    // Fabric type & color filters
    document.querySelectorAll('[data-fabric-type]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.fabricType = btn.dataset.fabricType;
        document.querySelectorAll('[data-fabric-type]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderFabricGrid();
      });
    });
    document.querySelectorAll('[data-fabric-color]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        state.fabricColor = btn.dataset.fabricColor;
        document.querySelectorAll('[data-fabric-color]').forEach(function (b) { b.classList.toggle('active', b === btn); });
        renderFabricGrid();
      });
    });

    // Modal & drawer triggers
    document.getElementById('openBookModalBtn').addEventListener('click', function () { openBespokeModal(); });
    document.getElementById('heroBookBtn').addEventListener('click', function () { openBespokeModal(); });
    document.getElementById('customIdeaBtn').addEventListener('click', function () {
      openBespokeModal({ serviceType: 'Bring My Own Inspo / Fabric' });
    });
    document.getElementById('openBagBtn').addEventListener('click', openBagDrawer);
    document.getElementById('closeBagBtn').addEventListener('click', function () {
      document.getElementById('bagDrawer').classList.remove('open');
    });

    document.querySelectorAll('[data-close-modal]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        document.getElementById(btn.dataset.closeModal).classList.remove('open');
      });
    });

    // Size mode tabs
    document.getElementById('sizeModeStandard').addEventListener('click', function () { setSizingMode('standard'); });
    document.getElementById('sizeModeCustom').addEventListener('click', function () { setSizingMode('custom'); });

    // Bespoke form submit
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

      var previewMsg = WhatsAppHandoff.formatBespokeRequestMessage(payload);
      var backendRes = await submitOrderToBackendIfOnline(
        [{ id: 'BESPOKE-BOOKING', name: payload.styleName || payload.serviceType, category: 'tailoring', qty: 1, priceGhs: 400, meta: payload.fabricName }],
        previewMsg,
        payload.customerName,
        payload.deliveryLocation,
        'website_bespoke'
      );

      if (backendRes && backendRes.order) {
        payload.orderRef = backendRes.order.ref;
        previewMsg = WhatsAppHandoff.formatBespokeRequestMessage(payload);
      }

      document.getElementById('bespokePreviewBox').textContent = previewMsg;
      document.getElementById('bespokePreviewWrap').classList.remove('hidden');
      window.open(WhatsAppHandoff.buildWaLink(state.businessPhone, previewMsg), '_blank', 'noopener,noreferrer');
    });

    document.getElementById('bespokeAddBagBtn').addEventListener('click', function () {
      var style = document.getElementById('bStyle').value.trim() || 'Custom Tailoring Deposit';
      var fabric = document.getElementById('bFabric').value;
      addToBag({
        id: 'BESPOKE-' + Date.now(),
        name: style,
        category: 'tailoring',
        qty: 1,
        priceGhs: 400,
        meta: '50% Tailoring Deposit · ' + fabric
      });
      document.getElementById('bespokeModal').classList.remove('open');
      openBagDrawer();
    });

    // His & Hers Studio actions
    document.getElementById('hhSendWaBtn').addEventListener('click', async function () {
      var msg = WhatsAppHandoff.formatHisHersMessage({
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
      window.open(WhatsAppHandoff.buildWaLink(state.businessPhone, msg), '_blank', 'noopener,noreferrer');
    });

    document.getElementById('hhAddBagBtn').addEventListener('click', function () {
      var fab = document.getElementById('hhFabric').value;
      addToBag({
        id: 'TBA-HISHERS-SET',
        name: 'His & Hers Bespoke Couple Set',
        category: 'tailoring',
        qty: 1,
        priceGhs: 1450,
        meta: fab
      });
      openBagDrawer();
    });

    // Zoom modal actions
    document.getElementById('zoomTailorBtn').addEventListener('click', function () {
      document.getElementById('zoomModal').classList.remove('open');
      openBespokeModal({ serviceType: 'Tailor Selected Atelier Fabric', fabricId: state.zoomFabricId });
    });
    document.getElementById('zoomAddFabricBtn').addEventListener('click', function () {
      var fab = FABRICS.find(function (f) { return f.id === state.zoomFabricId; });
      if (!fab) return;
      addToBag({ id: fab.id, name: fab.name, category: 'fabric', yards: 4, qty: 4, priceGhs: fab.pricePerYardGhs });
      document.getElementById('zoomModal').classList.remove('open');
      openBagDrawer();
    });

    // Bag checkout
    document.getElementById('bagGenerateBtn').addEventListener('click', async function () {
      if (state.bag.length === 0) return;
      var customerName = document.getElementById('bagName').value.trim();
      var deliveryLocation = document.getElementById('bagLocation').value.trim();
      var eventDate = document.getElementById('bagDate').value;

      var msg = WhatsAppHandoff.formatBagOrderMessage({
        businessName: state.businessName,
        items: state.bag,
        currency: state.currency,
        customerName: customerName,
        deliveryLocation: deliveryLocation,
        eventDate: eventDate
      });

      var backendRes = await submitOrderToBackendIfOnline(state.bag, msg, customerName, deliveryLocation, 'website_bag');
      if (backendRes && backendRes.order) {
        msg = WhatsAppHandoff.formatBagOrderMessage({
          businessName: state.businessName,
          items: state.bag,
          currency: state.currency,
          customerName: customerName,
          deliveryLocation: deliveryLocation,
          eventDate: eventDate,
          orderRef: backendRes.order.ref
        });
      }

      document.getElementById('bagPreviewBox').textContent = msg;
      document.getElementById('bagWaLink').href = WhatsAppHandoff.buildWaLink(state.businessPhone, msg);
      document.getElementById('bagSendWrap').classList.remove('hidden');
    });

    document.getElementById('bagCopyBtn').addEventListener('click', function () {
      var text = document.getElementById('bagPreviewBox').textContent;
      if (navigator.clipboard) navigator.clipboard.writeText(text);
      document.getElementById('bagCopyBtn').textContent = 'Copied!';
      setTimeout(function () { document.getElementById('bagCopyBtn').textContent = 'Copy Order Text'; }, 1500);
    });

    // Floating WhatsApp Atelier button
    document.getElementById('floatingWaBtn').addEventListener('click', function () {
      var msg = WhatsAppHandoff.formatQuickEnquiryMessage({
        businessName: state.businessName,
        itemName: 'General Tailoring & Fabric Enquiry',
        question: 'Hello Akonwaa! I am browsing your website and would love help with a tailored outfit or fabric order.'
      });
      window.open(WhatsAppHandoff.buildWaLink(state.businessPhone, msg), '_blank', 'noopener,noreferrer');
    });

    populateFabricSelects();
    renderTailoringGrid();
    renderFabricGrid();
    updateBagBadge();
  }

  init();
})();
