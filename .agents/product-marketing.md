# Product Marketing Context — Tailored by Akonwaa (TBA)

> Canonical brand, audience, offer, psychology, and constraint context for Tailored by Akonwaa. Referenced by marketing, copywriting, CRO, and campaign workflows.
> Last updated: December 28, 2026

## 1. Brand Identity & Contact
- **Brand Name:** Tailored by Akonwaa (`TBA`)
- **Founder:** Hannabel Akonwaa Mensah
- **Studio Location:** Roman Hills, Sowutuom — Accra, Ghana (Mon–Sat, by appointment)
- **WhatsApp Concierge:** `+233 24 199 7591` (`0241997591` / `https://wa.me/233241997591`)
- **Website:** `https://tailoredbyakonwaa.vercel.app` (Next.js App Router storefront with Meta Pixel + UTM-to-WhatsApp `[Ref: ...]` attribution wired in)
- **Instagram:** `@tailoredbyakonwaa`
- **Mission:** To craft architectural, made-to-measure garments and curate fine African textiles for style-conscious clients in Accra and the diaspora—combining couture construction with personal, effortless service.
- **Vision:** To become West Africa's most trusted contemporary bespoke tailoring house, celebrated globally for precision fit, heritage prints, and timeless modern silhouettes.
- **Core Values:** Precision Fit · Heritage Craft · Quiet Luxury · Personal Care

### Brand Style Guide v1.0 Guardrails
- **Palette & Ratio:**
  - `60%` Atelier Canvas `#F5F5F5` (clean open breathing room)
  - `25%` Obsidian Ink `#1A1A1A` (primary text & headlines)
  - `10%` Atelier Charcoal `#2A2A2A` (dark surfaces, logos, spotlight sections)
  - `5%` Warm Bronze `#8B7355` (accents, dividers, highlights)
  - Neutral border: Warm Stone `#E2DFDA`
- **Typography:** `DM Serif Display` (headings, editorial hooks) · `Plus Jakarta Sans` (body, UI, pricing, labels)
- **Logo Rule:** Never place primary tagline-heavy circular crops on tiny avatars; use clean needle-and-thread icon or stacked/horizontal lockups on solid surfaces.
- **Brand Voice:** **Refined. Warm. Assured.**
  - *We say:* "Let's cut this piece to your exact silhouette." / "Your piece is pressed and ready in 10 days—shall we arrange dispatch?" / "Send your measurements on WhatsApp and Hannabel will guide you."
  - *We never say:* Corporate apparel jargon, "Dear valued customer, kindly note...", ticket-portal phrasing, or loud discount-store urgency ("SLASHED!", "CHEAPEST!", "BUY NOW OR MISS OUT!").

---

## 2. Current State & Verified Audit Baseline
- **Stage / Capacity:** **Brand & Demand Building First (<8 bespoke orders/month)**. Limited monthly boutique slots preserve couture finishing quality.
- **Root Bottleneck (Theory of Constraints):** Familiarity and trust—not website conversion optimization. At 176 Instagram followers, cold prospects face high **Regret Aversion** ("what I ordered vs. what I got" / late delivery before an event).
- **Instagram Baseline (`@tailoredbyakonwaa`):** 176 followers · 130 following · 227 posts · 40–75 likes on recent posts with 0 comments · top Reels 57–640 views (top two were suits: 640 and 480 views; #3 was blue/orange Ankara dress at 348 views). Prior audit flagged missing bio links, only 1 Highlight (`Clients review🤏`), unspaced bio keywords, duplicate navy-suit cover (#6), and no text hooks on Reel covers.
- **Creative Library (Google Drive):**
  - **Strong static/editorial advantage:** `Website Styled (Original Faces)` (27 studio/editorial JPEGs matching brand palette), `Studio Edited` (49 JPGs), `Retaken Editorial Poses` (19 JPGs). Standout assets: `IMG_4236_hero_champagne_16x9.jpg`, `IMG_4588_hero_travertine_16x9.jpg`, `IMG_1384_collections_ivory_3x4.jpg`, `IMG_6525_spotlight_accra_3x4.jpg` (retouch lanyard before paid use).
  - **Active site editorial looks:** `TBA-01` through `TBA-09` in `src/lib/catalog.ts`.
  - **Video gap:** Existing `IMG_0425.mp4` is a 2s mannequin pan (not ad/Reel grade). Needs short hands-only craft clips (5–12s) and seeded/client on-body Collab Reels.
- **Storefront Technical Status:** Next.js App Router storefront (`src/`) is live with AVIF/WebP optimization, multi-currency (`GHS ₵` / `USD $` / `GBP £`), `1200×630` OG share card, `MetaPixel` component (activates once `NEXT_PUBLIC_META_PIXEL_ID` is set in Vercel), and `captureAttributionFromUrl()` appending `[Ref: source / campaign / content]` into prefilled `wa.me` briefs.

---

## 3. Target Audience & Q1 Hero Wedge
- **Primary Core Audience (First 90 Days):** Style-conscious women, men, and couples in **Greater Accra** (East Legon, Airport Residential, Cantonments, Osu, Labone, Spintex, Achimota, Sowutuom), ages **24–48**, preparing for weddings, traditional engagements, church thanksgivings, Valentine's dinners, and Easter gatherings.
- **Q1 Hero Wedge (Critical Mass Focus):**
  1. **Accra Occasionwear** — **From GHS 720** (7–14 days made-to-order)
  2. **His & Hers Bespoke Sets** — **From GHS 1,450** per couple (shared textile, dual silhouettes, 10–14 days)
- **Secondary Catalog / Upsell Lanes** (stay live on site for inbound & upsells; do not dilute primary organic focus in Q1):
  - Corsets & Sets — From GHS 760–780 (7–10 days)
  - Executive Suiting — From GHS 1,150 (10–14 days)
  - Menswear Tailored Shirts — From GHS 460–480 (5–7 days)
  - Curated Fabrics by the Yard — From GHS 95–145/yd
  - Diaspora Orders (UK, US, Canada, Europe via tracked DHL Express)

---

## 4. Pricing, Deposit & Risk-Reversal Policy
- **Price Visibility:** Transparent **"From GHS ___"** starting anchors across Instagram captions/highlights, WhatsApp quotes, and the website (filters low-intent inquiries and anchors quiet-luxury value).
- **Booking Deposit:** **50% deposit locks your custom monthly slot**, fabric cut, and 7–14 day sewing window. Balance is settled upon completion / prior to dispatch.
- **Fit Risk-Reversal:** **1 complimentary in-studio fitting & adjustment before pickup** at Roman Hills, Sowutuom (for diaspora clients: guided 4-measurement WhatsApp verification before cutting).
- **Scarcity Framing:** Honest boutique cap (**limited monthly bespoke slots**, <8/month right now)—never fabricated countdown timers or fake stock pressure.
- **Referral & UGC Incentives (No Cash Discounts):** Use **value-add perks** that reinforce quiet luxury and preserve margin:
  - Complimentary matching wax/silk **pocket square** (for His & Hers / Menswear)
  - Complimentary matching **headwrap / scarf** (for Occasionwear)
  - **Priority fitting slot** on the next commission
  *(Never run percentage-off cash discounts for referrals/UGC to avoid training clients to wait for sales—Second-Order Thinking / Cobra Effect guardrail.)*

---

## 5. Budget, Channels & Production Constraints
- **Monthly Cash Budget (First 90 Days):** **$0–$50/mo (GHS 0–750/mo)** — **Proof-First Split**:
  1. **1–2 seeded Accra wedding-guest / couple outfits** (gifted labor/fabric in exchange for IG Collab Reel + TikTok + 3 Stories + raw vertical clips)
  2. **Printed Care & Referral Cards** (~GHS 100–200 for 50–100 cards matching Brand Style Guide v1.0 with WhatsApp QR code)
  3. **Micro-Boost Reserve** ($10–$15 *only* on organic posts/Reels that already cross >500 organic views OR >15 saves/shares)
- **Content Production Mode:** **Mostly Faceless / Editorial Assets First** — rely on the 27 existing editorial photos, client-submitted/seeded Collab Reels, and 5–12s hands-only craft clips (cutting, chalking, boning, beadwork, pressing, packaging). Zero weekly on-camera talking required.
- **Channel Roles:**
  - **Instagram (`@tailoredbyakonwaa`):** Editorial storefront, Collab reach multiplier, Highlights & pinned trust proofs.
  - **TikTok (Ghana):** Zero-cost vertical discovery — direct cross-post of IG Reels.
  - **WhatsApp Business (`0241997591`) + Status:** Warm nurturing (3×/week Status) and primary booking/deposit closer (<15 min daytime response target).
  - **Website (`tailoredbyakonwaa.vercel.app`):** Luxury lookbook, 3D Atelier credibility piece, and structured WhatsApp brief builder with UTM `[Ref: ...]` tags.

---

## 6. Ghana Market & Competitive Context
- **Digital Reach (DataReportal 2025–2026):** 26.3M–28.8M internet users · 8.6M–10.4M social identities · **2.1M–2.3M Instagram ad reach (~55.8% male / 41.8% female reported segments)** — confirming men & partner buyers of His & Hers sets are a meaningful IG audience.
- **Long-Running Competitor Patterns (Meta Ad Library Ghana, 71–447 days active):**
  - 5 of 7 long-running tailoring winners use **Video/Reels** showing silhouette motion, weave, or beadwork.
  - Local buyers overwhelmingly convert via **Click-to-WhatsApp** or **Visit Instagram profile** rather than cold website checkouts.
  - Winning hooks name **specific occasions** (wedding guest, engagement, Sunday church-to-brunch, boardroom) and put **trust cues upfront** (in-house craft, sizing, starting GHS price, turnaround days).
- **Phase 2 Paid-Ads Gate:** Do *not* launch ongoing cold paid ads until organic proof validates messaging and the foundation hits: 500+ IG followers, 5+ on-body/Collab Reels, >75% monthly slot fill rate, and `NEXT_PUBLIC_META_PIXEL_ID` live in Vercel.
