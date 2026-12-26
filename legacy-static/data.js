(function (globalScope) {
  'use strict';

  var BUSINESS = {
    name: 'Tailored by Akonwaa',
    shortName: 'TBA',
    founder: 'Hannabel Akonwaa Mensah',
    phone: '233241997591',
    displayPhone: '+233 24 199 7591 (0241997591)',
    address: 'Roman Hills, Sowutuom — Accra, Ghana',
    instagram: 'https://www.instagram.com/tailoredbyakonwaa/'
  };

  var HERO_SLIDES = [
    {
      id: 'slide-1',
      image: './assets/images/hero-tailoring.png',
      eyebrow: 'BESPOKE TAILORING COLLECTION',
      title: 'TAILORED BY AKONWAA',
      copy: 'Structured occasionwear, executive suiting, and couture fits cut to your exact silhouette in Accra.',
      ctaLabel: 'EXPLORE TAILORING →',
      ctaHref: './tailoring.html'
    },
    {
      id: 'slide-2',
      image: './assets/images/look-his-hers.png',
      eyebrow: 'HIS & HERS BESPOKE STUDIO',
      title: 'HERITAGE FOR TWO',
      copy: 'Coordinated African-print ensembles crafted from one shared textile for weddings, engagements, and celebrations.',
      ctaLabel: 'BUILD YOUR SET →',
      ctaHref: './his-and-hers.html'
    },
    {
      id: 'slide-3',
      image: './assets/images/fabric-sunburst-wax.png',
      eyebrow: 'CURATED LUXURY TEXTILES',
      title: 'THE FABRIC GALLERY',
      copy: 'Shop authentic wax prints, duchess satin, and woven trims by the yard—or have Akonwaa tailor them for you.',
      ctaLabel: 'SHOP FABRICS →',
      ctaHref: './fabrics.html'
    }
  ];

  var TAILORING_LOOKS = [
    {
      id: 'TBA-LOOK-01',
      name: 'Terracotta Architectural Statement Gown',
      category: 'occasion',
      categoryLabel: 'Occasionwear',
      priceGhs: 890,
      turnaround: '10–14 days',
      defaultFabric: 'FAB-SUNBURST',
      image: './assets/images/hero-tailoring.png',
      description: 'Architectural waist shaping in burnt-orange and warm-bronze print, lined for breathable all-day elegance.'
    },
    {
      id: 'TBA-LOOK-02',
      name: 'Berry Puff-Sleeve Corset & Flare Set',
      category: 'corsets',
      categoryLabel: 'Corsets & Sets',
      priceGhs: 780,
      turnaround: '7–10 days',
      defaultFabric: 'FAB-SUNBURST-ALT',
      image: './assets/images/look-berry-corset.png',
      description: 'Internal-boned berry bodice with contrasting orange-gold wax-print center panel and flared tailored trousers.'
    },
    {
      id: 'TBA-LOOK-03',
      name: 'Executive Double-Breasted Navy Suit',
      category: 'suiting',
      categoryLabel: 'Executive Suiting',
      priceGhs: 1150,
      turnaround: '10–14 days',
      defaultFabric: 'FAB-NAVY-SUIT',
      image: './assets/images/look-navy-suit.png',
      description: 'Razor-sharp bespoke navy blazer with crisp peak lapels and high-waisted tailored trousers.'
    },
    {
      id: 'TBA-LOOK-04',
      name: 'Chocolate Duchess Satin & Print Midi',
      category: 'occasion',
      categoryLabel: 'Occasionwear',
      priceGhs: 720,
      turnaround: '7–10 days',
      defaultFabric: 'FAB-BRONZE-SATIN',
      image: './assets/images/look-satin-midi.png',
      description: 'Lustrous chocolate duchess satin A-line midi skirt anchored by a custom African print fitted bodice.'
    },
    {
      id: 'TBA-LOOK-05',
      name: 'Cobalt Heritage His & Hers Couple Set',
      category: 'hishers',
      categoryLabel: 'His & Hers',
      priceGhs: 1450,
      turnaround: '10–14 days',
      defaultFabric: 'FAB-COBALT-WAX',
      image: './assets/images/look-his-hers.png',
      description: 'Coordinated ladies structured dress and gents long-sleeve patterned shirt with tailored black trousers.'
    },
    {
      id: 'TBA-LOOK-06',
      name: 'Accra Sculpted Occasion Ensemble',
      category: 'occasion',
      categoryLabel: 'Occasionwear',
      priceGhs: 850,
      turnaround: '10–14 days',
      defaultFabric: 'FAB-SUNBURST',
      image: './assets/images/look-berry-corset.png',
      description: 'Signature corset-waisted occasion silhouette customized in your choice of neckline, sleeve, and wax print.'
    }
  ];

  var FABRICS = [
    {
      id: 'FAB-SUNBURST',
      sku: 'TBA-8301',
      name: 'Sunburst Terracotta Wax Print',
      type: 'wax',
      typeLabel: 'Wax Print / Ankara',
      color: 'terracotta',
      pricePerYardGhs: 95,
      composition: '100% Combed Cotton · 45" Width',
      image: './assets/images/fabric-sunburst-wax.png',
      description: 'Crisp combed cotton wax print in warm terracotta, burnt orange, and bronze-gold geometric motifs.'
    },
    {
      id: 'FAB-COBALT-WAX',
      sku: 'TBA-8302',
      name: 'Royal Cobalt & Obsidian Wax Print',
      type: 'wax',
      typeLabel: 'Wax Print / Ankara',
      color: 'cobalt',
      pricePerYardGhs: 95,
      composition: '100% Combed Cotton · 45" Width',
      image: './assets/images/fabric-cobalt-wax.png',
      description: 'Bold royal blue and obsidian architectural repeat—ideal for His & Hers sets, shirts, and structured skirts.'
    },
    {
      id: 'FAB-BRONZE-SATIN',
      sku: 'TBA-8303',
      name: 'Espresso Duchess Satin & Woven Trim',
      type: 'satin',
      typeLabel: 'Satin & Silk',
      color: 'bronze',
      pricePerYardGhs: 110,
      composition: 'Heavyweight Bridal Satin · 60" Width',
      image: './assets/images/fabric-bronze-satin.png',
      description: 'Heavyweight bridal-grade duchess satin with rich matte-glow drape and coordinating woven accent trim.'
    },
    {
      id: 'FAB-SUNBURST-ALT',
      sku: 'TBA-8304',
      name: 'Ochre & Espresso Medallion Wax',
      type: 'wax',
      typeLabel: 'Wax Print / Ankara',
      color: 'terracotta',
      pricePerYardGhs: 100,
      composition: '100% Fine Wax Cotton · 45" Width',
      image: './assets/images/fabric-sunburst-alt.png',
      description: 'Rich golden-ochre and dark espresso circular geometry designed for statement gowns and corset panels.'
    },
    {
      id: 'FAB-NAVY-SUIT',
      sku: 'TBA-8305',
      name: 'Midnight Twill Tailoring Suiting',
      type: 'suiting',
      typeLabel: 'Suiting & Lace',
      color: 'cobalt',
      pricePerYardGhs: 120,
      composition: 'Breathable Wool-Blend Twill · 60" Width',
      image: './assets/images/fabric-cobalt-wax.png',
      description: 'Breathable structured suiting weave engineered to hold crisp lapels and trousers in warm climates.'
    },
    {
      id: 'FAB-KENTE-TRIM',
      sku: 'TBA-8306',
      name: 'Ivory & Bronze Woven Kente Accent',
      type: 'kente',
      typeLabel: 'Kente & Woven',
      color: 'bronze',
      pricePerYardGhs: 145,
      composition: 'Handwoven Cotton-Rayon Strip',
      image: './assets/images/fabric-bronze-satin.png',
      description: 'Ceremonial woven trim suited for graduation stoles, corset bodices, and traditional engagement pairings.'
    }
  ];

  var JOURNAL_POSTS = [
    {
      title: 'How to Choose the Right Yardage for Bespoke & His & Hers Sets',
      date: 'November 24, 2026',
      image: './assets/images/fabric-sunburst-wax.png',
      excerpt: 'From 2-yard fitted bodices to 6-yard full-length gowns and coordinated couple ensembles—our quick Sowutuom atelier yardage chart ensures you never run short.',
      ctaLabel: 'READ MORE »',
      href: './fabrics.html'
    },
    {
      title: 'Inside Our 7–14 Day Made-to-Order Fitting Flow in Accra & Worldwide',
      date: 'November 12, 2026',
      image: './assets/images/look-berry-corset.png',
      excerpt: 'Whether you visit Roman Hills, Sowutuom in person or order from London or New York via WhatsApp, here is how we guarantee a zero-alteration fit.',
      ctaLabel: 'READ MORE »',
      href: './about.html'
    },
    {
      title: 'Executive Tailoring: Dressing Boldly in Tropical Climate Suiting',
      date: 'October 29, 2026',
      image: './assets/images/look-navy-suit.png',
      excerpt: 'Discover how breathable linings, structured canvas shoulders, and crisp waist darts make bespoke suiting effortless from morning boardrooms to evening events.',
      ctaLabel: 'READ MORE »',
      href: './tailoring.html'
    }
  ];

  var CLIENT_REVIEWS = [
    {
      quote: '"The corset boning and flare on my berry set sat like a glove without a single alteration needed. Everyone asked who tailored it."',
      author: 'Abena K. · East Legon (Corset & Trousers)'
    },
    {
      quote: '"Booked our His & Hers thanksgiving outfits completely on WhatsApp from the UK. Measurements were spot on and DHL arrived 4 days early."',
      author: 'Kwame & Efua · London (His & Hers Set)'
    },
    {
      quote: '"Ordered 6 yards of the Sunburst Wax and had Akonwaa sew a satin-lined midi dress. The finishing inside is couture-level neat."',
      author: 'Nana Ama D. · Cantonments (Fabric + Tailoring)'
    },
    {
      quote: '"My navy executive pantsuit gives me so much confidence for board presentations. Sharp shoulders and breathable lining for Accra weather."',
      author: 'Akosua M. · Airport Residential (Navy Suit)'
    }
  ];

  globalScope.TBAData = {
    BUSINESS: BUSINESS,
    HERO_SLIDES: HERO_SLIDES,
    TAILORING_LOOKS: TAILORING_LOOKS,
    FABRICS: FABRICS,
    JOURNAL_POSTS: JOURNAL_POSTS,
    CLIENT_REVIEWS: CLIENT_REVIEWS
  };
})(typeof window !== 'undefined' ? window : globalThis);
