# Gemini Gem Setup Guide & Reusable Prompt Templates — TBA

## 2-Minute Gemini Gem Setup (Do Once)

1. Open **Gemini → Gems → New Gem** and name it **`TBA Brand & Marketing Director`**.
2. Open [GEMINI-GEM-INSTRUCTIONS.md](./GEMINI-GEM-INSTRUCTIONS.md), copy everything inside the fenced code block, and paste it into the Gem's **Instructions** field.
3. Click **Knowledge → Upload files** and attach:
   - [TBA-KNOWLEDGE-PACK.md](./TBA-KNOWLEDGE-PACK.md)
   - Brand logo PNGs from `public/assets/logos/`:
     - `logo-horizontal-dark.png`
     - `logo-stacked-dark.png`
     - `logo-stacked-light.png`
     - `logo-icon-bronze.png`
   - Real editorial photos from `public/assets/editorial/` (upload the specific looks you want to use, e.g., `look-olive-capelet.jpg`, `look-chocolate-satin.jpg`, `look-teal-corset.jpg`, `look-floral-corset.jpg`, `look-his-hers-charcoal.jpg`, `hero-his-hers.jpg`, `look-royal-menswear.jpg`).
4. Save the Gem. From now on, every TBA asset request automatically inherits your exact spelling, Style Guide v1.0, real catalog, and Q1 marketing psychology.

> **Pro tip for image generation:** Image models sometimes still misspell script logos even with strict rules. If a generated image bends any letter of `Tailored by Akonwaa`, ask Gemini to leave that corner blank and drop `logo-horizontal-dark.png` on top in Canva or CapCut in 5 seconds.

---

## Template 1 — Editorial Static / Carousel Slide (4:5 Feed)

Attach **1 real photo** from `public/assets/editorial/` (e.g., `look-olive-capelet.jpg` or `look-chocolate-satin.jpg`) + `logo-horizontal-dark.png`, then paste:

```text
Create a 4:5 (1080×1350) editorial Instagram static using the EXACT garment and model in the attached real TBA photo—do NOT generate a new dress or alter the neckline, print, beadwork, or fit.

Layout & Brand Style:
- Background / top blend: Atelier Canvas #F5F5F5 with generous clean negative space for typography
- Headline (DM Serif Display, Obsidian Ink #1A1A1A, italic emphasis in Warm Bronze #8B7355 or ink):
  "[INSERT HOOK, e.g. Tailored for the aisle, cut for your frame.]"
- Subheadline (Plus Jakarta Sans, muted #1A1A1A):
  "[INSERT 1-LINE PROOF, e.g. Breathable lining, sculpted structure, and 1 complimentary Sowutuom fitting before pickup.]"
- Subtle micro-anchor line (Plus Jakarta Sans, 11–12pt feel, uppercase tracked, #6B573F/#8B7355):
  "FROM GHS [720 / 890 / 1,450] · 50% DEPOSIT LOCKS YOUR SLOT · ACCRA & DHL"
- Bottom-left logo: Place the exact uploaded logo-horizontal-dark.png untouched—DO NOT redraw or spell the logo yourself (never write "Akanwaa"). If you cannot preserve it pixel-perfectly, leave the bottom-left corner completely blank.

Also give me a ready-to-paste Instagram & TikTok caption following our TBA voice (Refined. Warm. Assured.), 1 engagement question, 1 WhatsApp CTA, and 5–8 Accra/Ghana hashtags.
```

---

## Template 2 — Quiet Luxury Reel (9:16) Rebuild / Edit Blueprint

Attach `look-floral-corset.jpg`, `look-teal-corset.jpg`, `look-his-hers-charcoal.jpg` (or `hero-his-hers.jpg`), `look-royal-menswear.jpg`, and `logo-stacked-dark.png`, then paste:

```text
Create a 10–12 second 9:16 (1080×1920) vertical Reel blueprint/cut for Instagram Reels & TikTok using ONLY the attached clean editorial photos—never raw street/parking-lot photos with cars or license plates, and never AI-invented outfits.

Fix every issue from our earlier Reel draft:
1. NO 2-second blank white text opener. Frame 00:00 opens IMMEDIATELY on our strongest attached garment with the spaced label "TAILORED BY AKONWAA" (keep the spaces!) and serif hook overlaid cleanly:
   "Some outfits get noticed. Tailored ones get remembered."
2. Crisp 1.5–2.0s HARD CUTS (NO slow ghosting cross-fades that double-expose faces):
   - 00:00–00:02.0: look-floral-corset.jpg (hook overlay + subtle micro-label "STRUCTURED TO YOUR SILHOUETTE")
   - 00:02.0–00:04.0: look-teal-corset.jpg ("HAND-FINISHED OCCASIONWEAR · FROM GHS 780")
   - 00:04.0–00:06.5: look-his-hers-charcoal.jpg (or hero-his-hers.jpg) ("HIS & HERS SETS · FROM GHS 1,450")
   - 00:06.5–00:08.5: look-royal-menswear.jpg ("TAILORED GENTS SHIRTS · FROM GHS 460")
   - 00:08.5–00:11.5: Clean #F5F5F5 end card with:
     • Exact uploaded logo-stacked-dark.png (untouched—no freehand redrawing)
     • Headline: "Made to your *measure*." (DM Serif Display, italic bronze)
     • Anchor line: "From GHS 720 · 50% deposit · 1 free Sowutuom fitting"
     • Pill button (#1A1A1A fill, #F5F5F5 text): "Book on WhatsApp · 024 199 7591"
     • Sub-text: "tailoredbyakonwaa.vercel.app"
3. Audio: Silent / clean ambient instrumental only—zero stray mic noise or talking.
4. Provide the matching IG + TikTok caption (with 1 engagement question + 5–8 Accra hashtags).
```

---

## Template 3 — Instagram & TikTok Caption Writer

```text
Write 1 Instagram caption and a slightly tighter TikTok version for Tailored by Akonwaa featuring [INSERT LOOK ID / NAME, e.g. TBA-07 Fuchsia & Cobalt His & Hers Set].

Requirements:
- Voice: Refined. Warm. Assured. (no corporate jargon, no exclamation-mark hype)
- Occasion/feeling hook first (Jobs to Be Done)
- Mention real offer anchor: From GHS [PRICE], [TURNAROUND], 50% deposit locks your custom slot, 1 complimentary Sowutuom pre-pickup fitting
- End with 1 easy comment question (A/B vote, tag, or event month) to break the 0-comment pattern
- 1 clear WhatsApp CTA ("tap the WhatsApp link in bio" or "message [KEYWORD] on WhatsApp")
- 5–8 targeted Accra/Ghana hashtags (include #TailoredByAkonwaa)
- Confirm in 1 line at the end that you passed the TBA Self-Check.
```

---

## Template 4 — WhatsApp Reply / Micro-Creator Seeding Copy

```text
Draft a [WhatsApp reply / Accra micro-creator seeding DM / post-event client review request] for Tailored by Akonwaa about: [DESCRIBE SITUATION].

Constraints:
- Refined. Warm. Assured. tone—signed from Hannabel in Roman Hills, Sowutuom
- Transparent booking terms: "From GHS ___", 50% deposit locks the slot, 1 complimentary Sowutuom fitting before pickup (never say "zero-alteration guarantee")
- If offering a referral or UGC thank-you perk, ONLY offer a value-add perk (matching wax/silk pocket square, matching headwrap/scarf, or priority fitting slot)—NEVER cash discounts or % off
- Keep under 90 words so it reads comfortably on mobile WhatsApp.
```
