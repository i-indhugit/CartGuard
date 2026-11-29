# CartGuard AI 🛡️

> **Prevent wrong purchases before they happen.**

CartGuard AI is an intelligent e-commerce pre-purchase verification platform that analyzes customer requirements, detects product incompatibilities, identifies missing accessories, and recommends verified alternatives before checkout.

Built for a two-day AI e-commerce buildathon.

---

## 1. Executive Summary & Problem Statement

In consumer electronics e-commerce, **20% to 25% of all orders are returned**. Over 50% of these returns are caused not by defective products, but by customer technical misunderstandings:
- Ordering a 65W charger for a 135W/150W gaming laptop.
- Purchasing desktop DDR4 memory for a laptop that requires DDR5 SO-DIMM.
- Buying a 4K HDMI monitor for a modern USB-C/Thunderbolt-only ultrabook without the required video adapter cable.

Each avoidable return costs retailers approximately **₹850 ($10–$15)** in shipping, inspection, repackaging, and inventory depreciation—while frustrating consumers and increasing carbon emissions.

**The CartGuard Solution:**
CartGuard AI intercepts errors before checkout by combining **Google Gemini natural-language reasoning** with a **deterministic hardware rule engine** and **verified MongoDB Atlas persistence**.

---

## 2. Mandatory Tech Stack & Architecture

- **Frontend & App Framework:** Next.js 14 App Router (React 18, TypeScript, Tailwind CSS, Lucide React, Sonner Toasts)
- **AI Intelligence:** Google Gemini API using the official `@google/genai` SDK (`gemini-2.5-flash` configurable)
- **Database:** MongoDB Atlas with Mongoose ODM (Serverless cached connection pool)
- **Validation:** Zod schemas for all client inputs & LLM structured responses
- **Visualization:** Recharts for Merchant Telemetry & ROI Simulator
- **Testing:** Vitest automated test suite (17 comprehensive test cases)
- **Deployment Target:** Vercel (Single repository, zero docker/python dependency)

### Architecture Diagram

```
Customer Browser
      │
      ▼
Next.js 14 Frontend (App Router, Responsive UI, Light/Dark Modes)
      │
      ▼
Next.js Server-Side API Routes (/api/cart, /api/analyze-cart, etc.)
      │
      ▼
CartGuard Intelligence Engine
 ├── 1. Gemini AI (@google/genai): Natural Language Intent & Requirement Extraction
 ├── 2. MongoDB Atlas Catalog: Authoritative Product Specs & Verified Prices
 ├── 3. Deterministic Compatibility Validator: Pin, Wattage, Generation & Protocol Rules
 ├── 4. Recommendation Engine: Database-Only Verified Alternative Ranking
 └── 5. Gemini Explanation Engine: Authoritative Technical Rationale
      │
      ▼
MongoDB Atlas Collections (Sessions, Products, Devices, CartAnalyses, AnalyticsEvents, Orders)
```

---

## 3. Key Capabilities

### Capability 1: Natural-Language Requirement Extraction
Converts free-form prompts (e.g. *"I need a charger for my Lenovo Legion 5 Pro that needs 135W. My budget is ₹3,500."*) into validated structured hardware specifications:
- `deviceBrand`: "Lenovo"
- `deviceModel`: "Legion 5 Pro"
- `requiredWattage`: 135
- `connectorType`: "Slim Tip"
- `budget`: 3500

### Capability 2: Deterministic Hardware Rule Engine
Guarantees zero-hallucination validation across critical technical parameters:
- **Chargers:** Wattage deficit verification, voltage tolerance check (±1.5V), connector geometry (USB-C, Slim Tip, 4.5mm/6.0mm Barrel).
- **RAM:** Physical notch generation check (DDR4 vs DDR5), form factor check (SO-DIMM for laptops vs UDIMM for desktops).
- **Storage:** Protocol check (NVMe PCIe 4.0 vs SATA III).
- **Display:** Video output port bridging (USB-C Alt Mode vs standard HDMI/DisplayPort).
- **Cross-Item:** Detects missing bridge cables or adapters.

### Capability 3: Verified Alternative Recommendations & Instant Swap
- Recommends alternatives **strictly queried from MongoDB**.
- 1-Click "Replace with Verified Alternative" instantly updates the cart and re-analyzes compatibility, dropping heuristic risk scores from ~85 down to ~10.

---

## 4. Application Pages

- `/` — **Landing Page:** Hero with value proposition, 3 live demonstration scenario cards, and engine explanation.
- `/shop` — **Product Catalog:** Real-time search, category filters, price range sliders, hardware specifications drawer, and Add-to-Cart controls.
- `/product/[id]` — **Product Details:** Complete technical specification tables, certified compatible models, and instant pre-purchase verification assurance.
- `/cart` — **AI Smart Cart (Showcase):** Natural language input with Gemini extraction, editable device profile, cart items with quantity controls, heuristic risk score (0-100), detailed issue breakdown, 1-click alternative swap, and simulated checkout modal.
- `/dashboard` — **Merchant Analytics:** Live telemetry on cart analyses, detected errors by category, common mistakes table, and interactive ROI savings simulator.
- `/about` — **Architecture & Documentation:** Detailed explanation of the hybrid deterministic + LLM philosophy, database schema, and economic impact.

---

## 5. Live Demonstration Scenarios (90-Second Demo)

Accessible via 1-click tabs at the top of `/cart` or from `/`:

### Scenario 1: Wrong Laptop Charger
- **Customer Hardware:** Lenovo Legion 5 Pro (Requires 135W Slim Tip, 20V)
- **User Cart:** Universal 65W USB-C Travel Charger
- **Diagnosis:** Critical underpower warning (65W vs 135W) and physical connector mismatch (USB-C vs Slim Tip).
- **Verified Fix:** Lenovo Original 135W Slim-Tip AC Adapter (₹3,299).

### Scenario 2: Wrong Laptop RAM
- **Customer Hardware:** ASUS ROG Zephyrus G14 (Requires DDR5 SO-DIMM)
- **User Cart:** Corsair Vengeance 16GB DDR4 SO-DIMM
- **Diagnosis:** Physical architecture notch and pin incompatibility (DDR4 vs DDR5).
- **Verified Fix:** Crucial 16GB DDR5 4800MHz SO-DIMM (₹3,899).

### Scenario 3: Missing Display Accessory
- **Customer Hardware:** Apple MacBook Air M2 (USB-C / Thunderbolt only, no HDMI port)
- **User Cart:** Dell UltraSharp 27-inch 4K UHD Monitor (HDMI/DP inputs only)
- **Diagnosis:** Missing essential video bridge cable.
- **Verified Fix:** Anker USB-C to 4K HDMI 60Hz Braided Cable (₹1,499).

---

## 6. Installation & Local Setup

### Prerequisites
- Node.js >= 18.x (tested on v24.18.0)
- npm >= 9.x
- MongoDB Atlas cluster connection string
- Google Gemini API key

### Steps

```bash
# 1. Clone repository
git clone <repository-url>
cd CartGuard

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env.local
```

Edit `.env.local`:
```env
MONGODB_URI=mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/cartguard_ai?retryWrites=true&w=majority
MONGODB_DB=cartguard_ai
GEMINI_API_KEY=your_gemini_api_key_here
GEMINI_MODEL=gemini-2.5-flash
SESSION_SECRET=cartguard_secure_session_secret_32_characters_long
```

### 4. Seed Database

Populate MongoDB with 30+ products and 10+ device hardware profiles:
```bash
npm run seed
```

### 5. Run Automated Tests

```bash
npm run test
```

### 6. Start Development Server

```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 7. Testing Results

All 17 automated unit and integration tests execute and pass cleanly:

```bash
 ✓ tests/compatibility.test.ts (9 tests)
   - Compatible charger validation (low risk score <= 15)
   - Insufficient wattage (< required wattage, critical failure)
   - Dangerous voltage mismatch
   - Connector type geometry mismatch (USB-C vs Slim Tip vs Barrel)
   - Missing technical specifications (Needs Verification)
   - RAM generation mismatch (DDR4 in DDR5 slot)
   - RAM form factor mismatch (Desktop UDIMM for Laptop)
   - Storage interface protocol mismatch (SATA vs NVMe PCIe)
   - Missing accessory bridge for monitor connection
 ✓ tests/gemini-fallback.test.ts (4 tests)
   - Natural language extraction fallback
   - RAM generation requirement extraction
   - Informative deterministic explanations
   - Safe purchase confirmation
 ✓ tests/api-validation.test.ts (4 tests)
   - AddToCart Zod schema validation
   - ReplaceProduct Zod schema validation
   - Prompt length validation
   - Cryptographic session ID generation & format validation

Test Files  3 passed (3)
     Tests  17 passed (17)
```

---

## 8. Vercel Deployment

CartGuard AI is packaged for standard Vercel serverless deployment:

1. Push your repository to GitHub:
   ```bash
   git add .
   git commit -m "feat: complete CartGuard AI pre-purchase verification platform"
   git remote add origin <your-github-repo-url>
   git push -u origin main
   ```
2. Import repository in [Vercel Dashboard](https://vercel.com/new).
3. Add Environment Variables in Vercel Project Settings:
   - `MONGODB_URI`
   - `MONGODB_DB`
   - `GEMINI_API_KEY`
   - `GEMINI_MODEL` (e.g. `gemini-2.5-flash`)
   - `SESSION_SECRET`
4. Click **Deploy**.

---

## 9. 90-Second Pitch & Demonstration Script

1. **The Hook (0:00 - 0:15):**
   *"Online electronics returns average 22%, costing retailers ₹850 per package. Why? Because customers routinely buy the wrong charger or RAM. Meet CartGuard AI: preventing wrong purchases before they happen."*
2. **The Problem in Action (0:15 - 0:35):**
   *Navigate to `/cart`. Click **Demo 1: Wrong Laptop Charger**. Explain: 'Our customer owns a 135W Lenovo Legion laptop, but accidentally added a 65W USB-C charger. CartGuard AI extracts the device requirements, executes mathematical rule validation, flags the 70W deficit, and warns that the battery will drain under load.'*
3. **The AI Fix (0:35 - 0:55):**
   *Show the heuristic risk meter (85/100) and Gemini's technical explanation. Point out the verified replacement card queried directly from MongoDB. Click **Replace with Verified Alternative**. Show the risk meter plummet to 10/100 (Safe).*
4. **The Merchant Value (0:55 - 1:15):**
   *Navigate to `/dashboard`. Show the real-time telemetry, compatibility error breakdown, and the interactive ROI calculator. Demonstrate how intercepting 35% of avoidable returns saves an e-commerce retailer over ₹10 Lakhs monthly.*
5. **The Close (1:15 - 1:30):**
   *Highlight the architecture: Google Gemini reasoning, deterministic hardware rule guardrails, and production-ready Next.js + MongoDB deployment.*

---

## Attribution

**Built by Indhu Priya Yanamala | CartGuard AI**
*Next.js App Router • Google Gemini AI • MongoDB Atlas • TypeScript*
