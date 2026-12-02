# Tailored by Akonwaa — Official Atelier & Fabric Storefront

Built strictly to the **Tailored by Akonwaa Brand Book** (`#F5F5F5` 60% background, `#1A1A1A` 25% primary text, `#2A2A2A` 10% dark charcoal surfaces, `#8B7355` 5% warm bronze accent), blending **Woodin's** tailoring-first editorial & *His & Hers* layout with **Vlisco's** interactive *Fabrics by the Yard* gallery.

All tailoring bookings, His & Hers couple briefs, fabric orders, and quick questions flow straight to Hannabel's WhatsApp (`+233 24 199 7591` / `0241997591`).

---

## 1. Open & Preview Right Now (No Install Required)

Double-click **`public/index.html`** in File Explorer to launch the full website immediately in your browser.
- Every button, filter, currency switcher (`GHS ₵` / `USD $` / `GBP £`), measurement modal, fabric zoom, and WhatsApp `wa.me` handoff works out of the box at **\$0/month**.

---

## 2. Adding More Photos & Swapping Assets

Drop any bulk raw photos into **`raw-photos/`** inside this project folder (`C:\Users\HP Z600 workstation\.gemini\antigravity\scratch\tailored-by-akonwaa\raw-photos`)—or share a local folder path or Google Drive link—so we can retouch and add them cleanly.

The live storefront reads from `public/assets/images/`:

| File Path | Used For | Recommended Aspect Ratio |
| :--- | :--- | :--- |
| `public/assets/images/hero-tailoring.png` | Combined 3-model Woodin-style hero banner | Landscape `16:9` |
| `public/assets/images/look-ankara-gown.png` | Royal Cobalt Beaded Corset Gown | Portrait `3:4` |
| `public/assets/images/look-burnt-orange-gown.png` | Burnt Orange & Teal Print Couture Gown | Portrait `3:4` |
| `public/assets/images/look-olive-couture.png` | Olive Crystal-Capelet Midi Dress | Portrait `3:4` |
| `public/assets/images/look-navy-suit.png` | Navy Pinstripe Executive Power Suit | Portrait `3:4` |
| `public/assets/images/look-pink-suit.png` | Blush Crystal-Lapel Tailored Suit | Portrait `3:4` |
| `public/assets/images/look-mens-shirt.png` | Amber & Espresso Abstract Tailored Shirt | Portrait `3:4` |
| `public/assets/images/look-his-hers.png` | Medallion Wax His & Hers Couple Set | Portrait `3:4` |
| `public/assets/images/look-duo-midi.png` | Contrasting-Sleeve Ankara Midi Duo | Portrait `3:4` |
| `public/assets/images/fabric-sunburst-wax.png` | Terracotta/gold wax print macro flat-lay | Square `1:1` |
| `public/assets/images/fabric-cobalt-wax.png` | Cobalt/black wax print macro flat-lay | Square `1:1` |
| `public/assets/images/fabric-bronze-satin.png` | Bronze duchess satin & woven trim | Square `1:1` |

*(Optional: If you export the exact vector/PNG logo from her Brand Book, place it in `public/assets/images/logo-dark.png` and swap out the `<svg class="brand-svg">` tag in `public/index.html`.)*

---

## 3. Deploying Online for \$0/Month

### Option 1 — Static Website + Direct WhatsApp (`wa.me`, \$0 Forever)
Upload the `public/` folder to **Cloudflare Pages**, **Netlify**, or **Vercel** (drag-and-drop deploy takes under 2 minutes). Customers select styles, measurements, or fabric yards and tap **Send on WhatsApp**—messages land directly in Hannabel's free **WhatsApp Business App** (`0241997591`).

### Option 2 — Add Automated `#ORD-XXXX` Tracking via Meta Cloud API + Coexistence (\$0/Month under 1,000 replies)
1. Paste **`cloudflare-worker/worker.js`** into a free **Cloudflare Worker** (gives you a free HTTPS URL like `https://tba-whatsapp.<name>.workers.dev/webhook/whatsapp`).
2. Add your Meta Cloud API variables in Worker Settings (`BUSINESS_NAME`, `WHATSAPP_PHONE_NUMBER_ID`, `WHATSAPP_ACCESS_TOKEN`, `WHATSAPP_VERIFY_TOKEN`, `WHATSAPP_APP_SECRET`, `PAYMENT_BASE_URL`, `FREE_MONTHLY_SERVICE_LIMIT=1000`) and bind a free `WHATSAPP_KV` namespace.
3. Connect Hannabel's existing WhatsApp Business App (`v2.24.17+`) via Meta **Embedded Signup (Coexistence)**—remember to open the mobile app at least once every **10–14 days** to keep the link active.
4. Or, if self-hosting with Node.js 18+, copy `.env.example` to `.env` and run `npm start`.
