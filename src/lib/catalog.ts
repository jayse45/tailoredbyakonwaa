export type LookCategory = 'occasion' | 'corsets' | 'suiting' | 'hishers' | 'menswear';

export interface EditorialLook {
  id: string;
  code: string;
  name: string;
  category: LookCategory;
  categoryLabel: string;
  priceGhs: number;
  turnaround: string;
  defaultFabricId: string;
  image: string;
  alt: string;
  description: string;
  objectPosition: string;
  darkSurface?: boolean;
}

export interface FabricItem {
  id: string;
  sku: string;
  name: string;
  type: 'wax' | 'satin' | 'suiting' | 'kente';
  typeLabel: string;
  color: 'terracotta' | 'cobalt' | 'bronze';
  pricePerYardGhs: number;
  composition: string;
  image: string;
  description: string;
}

export interface JournalPost {
  title: string;
  date: string;
  image: string;
  excerpt: string;
  ctaLabel: string;
  href: string;
  objectPosition: string;
}

export interface CampaignBanner {
  id: string;
  image: string;
  eyebrow: string;
  titleLines: [string, string];
  copy: string;
  ctaLabel: string;
  action: 'bespoke' | 'hishers';
  mode: 'light' | 'dark';
  desktopPos: string;
  mobilePos: string;
  alt: string;
}

export interface ClientReview {
  quote: string;
  author: string;
  meta: string;
}

export const BUSINESS = {
  name: 'Tailored by Akonwaa',
  shortName: 'TBA',
  founder: 'Hannabel Akonwaa Mensah',
  phone: '233241997591',
  displayPhone: '+233 24 199 7591',
  address: 'Roman Hills, Sowutuom — Accra, Ghana',
  instagram: 'https://www.instagram.com/tailoredbyakonwaa/'
} as const;

export const HERO_CAMPAIGNS: CampaignBanner[] = [
  {
    id: 'campaign-occasion',
    image: '/assets/editorial/hero-atelier-duo.jpg',
    eyebrow: 'Made to Order',
    titleLines: ['The Signature', 'Occasion Edit'],
    copy: 'Hand-finished puff sleeves, sculpted bodices, and breathable linings cut precisely for weddings, thanksgiving, and standout evenings.',
    ctaLabel: 'Book Custom Tailoring →',
    action: 'bespoke',
    mode: 'light',
    desktopPos: '62% 18%',
    mobilePos: '68% 15%',
    alt: 'Two women wearing Tailored by Akonwaa bespoke puff-sleeve wax-print dresses in a sunlit cream gallery'
  },
  {
    id: 'campaign-hishers',
    image: '/assets/editorial/hero-his-hers.jpg',
    eyebrow: 'Heritage for Two',
    titleLines: ['His & Hers', 'Bespoke Sets'],
    copy: 'Coordinated ensembles cut from a single shared textile. Choose both silhouettes, share your event date, and we handle the rest.',
    ctaLabel: 'Build Your Couple Set →',
    action: 'hishers',
    mode: 'dark',
    desktopPos: '60% 18%',
    mobilePos: '66% 14%',
    alt: 'Couple wearing coordinated blue, gold, and red African-print His & Hers tailoring in a dark taupe gallery'
  }
];

export const LOOKS: EditorialLook[] = [
  {
    id: 'TBA-01',
    code: '01',
    name: 'Olive Pearl-Capelet Midi',
    category: 'occasion',
    categoryLabel: 'Occasionwear',
    priceGhs: 890,
    turnaround: '10–14 days',
    defaultFabricId: 'FAB-BRONZE-SATIN',
    image: '/assets/editorial/look-olive-capelet.jpg',
    alt: 'Olive-green tailored midi sheath dress with pearl-and-crystal embellished shoulder capelet and gold waist buttons',
    description:
      'Sculpted olive-green tailored midi sheath crowned with a structured short-sleeve capelet, pearl-and-crystal vertical shoulder trim, and signature gold waist buttons.',
    objectPosition: '50% 10%'
  },
  {
    id: 'TBA-02',
    code: '02',
    name: 'Apricot Pinstripe Executive Suit',
    category: 'suiting',
    categoryLabel: 'Executive Suiting',
    priceGhs: 1150,
    turnaround: '10–14 days',
    defaultFabricId: 'FAB-NAVY-SUIT',
    image: '/assets/editorial/look-apricot-suit.jpg',
    alt: 'Single-button apricot pinstripe tailored blazer, high-waisted trousers, black shirt, and matching bespoke tie',
    description:
      'Razor-sharp single-button apricot pinstripe blazer with curved shawl lapels, high-waisted wide-leg tailored trousers, and a coordinated pinstripe tie built for breathable confidence.',
    objectPosition: '50% 10%'
  },
  {
    id: 'TBA-03',
    code: '03',
    name: 'Teal Pearl-Beaded Lace Corset Set',
    category: 'corsets',
    categoryLabel: 'Corsets & Sets',
    priceGhs: 780,
    turnaround: '7–10 days',
    defaultFabricId: 'FAB-COBALT-WAX',
    image: '/assets/editorial/look-teal-corset.jpg',
    alt: 'Teal puff-sleeve lace corset top with hand-beaded pearl sweetheart neckline and matching flared tailored trousers',
    description:
      'Internal-boned teal floral lace corset top framed with puff sleeves and hand-beaded pearl trim along the sweetheart neckline and scalloped hem, paired with flared tailored trousers.',
    objectPosition: '50% 10%'
  },
  {
    id: 'TBA-04',
    code: '04',
    name: 'Chocolate Duchess Satin & Print Midi',
    category: 'occasion',
    categoryLabel: 'Occasionwear',
    priceGhs: 720,
    turnaround: '7–10 days',
    defaultFabricId: 'FAB-BRONZE-SATIN',
    image: '/assets/editorial/look-chocolate-satin.jpg',
    alt: 'Chocolate-brown duchess satin A-line midi dress with lilac-and-gold woven print bodice and pleated skirt insets',
    description:
      'Lustrous chocolate duchess satin A-line midi dress anchored by a sculpted lilac, gold, and espresso geometric woven-print bodice with crisp pleated skirt inset panels.',
    objectPosition: '50% 10%'
  },
  {
    id: 'TBA-05',
    code: '05',
    name: 'Royal Floral Wax Corset-Peplum Set',
    category: 'corsets',
    categoryLabel: 'Corsets & Sets',
    priceGhs: 760,
    turnaround: '7–10 days',
    defaultFabricId: 'FAB-SUNBURST',
    image: '/assets/editorial/look-floral-corset.jpg',
    alt: 'Blue, crimson, and yellow floral wax-print corset-peplum bodice with black puff sleeves and tailored pencil skirt',
    description:
      'Crisp blue, crimson, and gold floral wax-print corset-peplum top framed with jet-black puff sleeves and paired with a sleek high-waisted black tailored pencil skirt.',
    objectPosition: '50% 10%'
  },
  {
    id: 'TBA-06',
    code: '06',
    name: 'Golden Botanical & Lace Midi',
    category: 'occasion',
    categoryLabel: 'Occasionwear',
    priceGhs: 920,
    turnaround: '10–14 days',
    defaultFabricId: 'FAB-KENTE-TRIM',
    image: '/assets/editorial/look-ninth-couture.jpg',
    alt: 'Golden-yellow and magenta botanical wax-print bodice with sheer black Chantilly lace long sleeves and lace pencil skirt',
    description:
      'Refined botanical wax-print bodice in warm gold, amber, and magenta contrasted against sheer black floral Chantilly lace long sleeves and a scalloped knee-length lace skirt.',
    objectPosition: '50% 10%'
  },
  {
    id: 'TBA-07',
    code: '07',
    name: 'Fuchsia & Cobalt His & Hers Set',
    category: 'hishers',
    categoryLabel: 'His & Hers',
    priceGhs: 1450,
    turnaround: '10–14 days',
    defaultFabricId: 'FAB-COBALT-WAX',
    image: '/assets/editorial/look-his-hers-charcoal.jpg',
    alt: 'Couple wearing coordinated hot-pink jacquard square-neck midi dress and matching geometric-print short-sleeve shirt',
    description:
      'Coordinated celebration ensemble pairing her hot-pink floral jacquard square-neck puff-sleeve midi dress with his tailored pink, cobalt, and obsidian geometric-print shirt.',
    objectPosition: '50% 10%',
    darkSurface: true
  },
  {
    id: 'TBA-08',
    code: '08',
    name: 'Crimson & Espresso Batik Gents Shirt',
    category: 'menswear',
    categoryLabel: 'Menswear',
    priceGhs: 480,
    turnaround: '5–7 days',
    defaultFabricId: 'FAB-SUNBURST-ALT',
    image: '/assets/editorial/look-batik-menswear.jpg',
    alt: 'Tailored long-sleeve menswear shirt in crimson, amber, and espresso abstract batik print with solid espresso collar and cuffs',
    description:
      'Structured long-sleeve bespoke menswear shirt cut in rich crimson, ochre, and espresso abstract batik print, sharply finished with solid dark-brown contrast collar and cuffs.',
    objectPosition: '50% 10%',
    darkSurface: true
  },
  {
    id: 'TBA-09',
    code: '09',
    name: 'Royal Blue Geometric Panel Gents Shirt',
    category: 'menswear',
    categoryLabel: 'Menswear',
    priceGhs: 460,
    turnaround: '5–7 days',
    defaultFabricId: 'FAB-COBALT-WAX',
    image: '/assets/editorial/look-royal-menswear.jpg',
    alt: 'Tailored royal-blue long-sleeve shirt with solid blue sleeves, collar, and chest flaps framing a geometric African print panel',
    description:
      'Architectural royal-blue tailored shirt combining crisp solid collar, sleeves, and buttoned chest pocket flaps around an intricate cobalt-and-black African geometric front panel.',
    objectPosition: '50% 8%'
  }
];

export const FABRICS: FabricItem[] = [
  {
    id: 'FAB-SUNBURST',
    sku: 'TBA-8301',
    name: 'Sunburst Terracotta Wax Print',
    type: 'wax',
    typeLabel: 'Wax Print / Ankara',
    color: 'terracotta',
    pricePerYardGhs: 95,
    composition: '100% Combed Cotton · 45" Width',
    image: '/assets/images/fabric-sunburst-wax.png',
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
    image: '/assets/images/fabric-cobalt-wax.png',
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
    image: '/assets/images/fabric-bronze-satin.png',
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
    image: '/assets/images/fabric-sunburst-alt.png',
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
    image: '/assets/images/fabric-cobalt-wax.png',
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
    image: '/assets/images/fabric-bronze-satin.png',
    description: 'Ceremonial woven trim suited for graduation stoles, corset bodices, and traditional engagement pairings.'
  }
];

export const JOURNAL_POSTS: JournalPost[] = [
  {
    title: 'How to Choose the Right Yardage for Bespoke & His & Hers Sets',
    date: 'November 24, 2026',
    image: '/assets/images/fabric-sunburst-wax.png',
    excerpt:
      'From 2-yard fitted bodices to 6-yard full-length gowns and coordinated couple ensembles—our Sowutuom atelier yardage chart ensures you never run short.',
    ctaLabel: 'Explore Yardage Guide →',
    href: '/fabrics#yardage-guide',
    objectPosition: '50% 50%'
  },
  {
    title: 'Inside Our 7–14 Day Made-to-Order Fitting Flow in Accra & Worldwide',
    date: 'November 12, 2026',
    image: '/assets/editorial/look-teal-corset.jpg',
    excerpt:
      'Whether you visit Roman Hills, Sowutuom in person or order from London or New York via WhatsApp, here is how we deliver a complimentary pre-pickup fitting in Accra or guided WhatsApp fit verification abroad.',
    ctaLabel: 'Read the Process →',
    href: '/about#process',
    objectPosition: '50% 10%'
  },
  {
    title: 'Executive Tailoring: Dressing Boldly in Tropical Climate Suiting',
    date: 'October 29, 2026',
    image: '/assets/editorial/look-apricot-suit.jpg',
    excerpt:
      'Discover how breathable linings, structured canvas shoulders, and crisp waist darts make bespoke suiting effortless from morning boardrooms to evening events.',
    ctaLabel: 'Shop Tailoring →',
    href: '/tailoring',
    objectPosition: '50% 10%'
  }
];

export const REVIEWS: ClientReview[] = [
  {
    quote: 'The corset boning and flare sat like a glove without a single alteration needed. Everyone asked who tailored it.',
    author: 'Abena K.',
    meta: 'East Legon · Corset & Trousers'
  },
  {
    quote: 'Booked our His & Hers thanksgiving outfits completely on WhatsApp from the UK. Measurements were spot on and DHL arrived 4 days early.',
    author: 'Kwame & Efua',
    meta: 'London · His & Hers Set'
  },
  {
    quote: 'Ordered 6 yards of the Sunburst Wax and had Akonwaa sew a satin-lined midi dress. The finishing inside is couture-level neat.',
    author: 'Nana Ama D.',
    meta: 'Cantonments · Fabric + Tailoring'
  },
  {
    quote: 'My tailored pantsuit gives me so much confidence for board presentations. Sharp shoulders and breathable lining for Accra weather.',
    author: 'Akosua M.',
    meta: 'Airport Residential · Executive Suit'
  }
];

export function getFabricById(id: string): FabricItem {
  return FABRICS.find((f) => f.id === id) ?? FABRICS[0];
}
