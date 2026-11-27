# VYAPARI AI – Bharat Ke Vyapariyon Ki Awaaz 🇮🇳
> **Speak Your Business. Understand Your Profits.**  
> A multilingual, voice-first AI business assistant designed for India's 63+ million Kirana stores, grocery shops, vegetable vendors, and small retailers.

---

## 🌟 Overview & Hackathon Round 2 Submission

Vyapari AI replaces traditional paper bahi-khata and complex typing-heavy software with an intelligent, conversational voice interface. Shopkeepers manage sales, purchases, inventory, expenses, and real-time profits simply by speaking in their native language (**Hindi, Hinglish, Marathi, Telugu, Kannada, English**).

### 🏆 Build Requirements Compliance Checklist
| Hackathon Requirement | Status | Verification Detail |
| :--- | :---: | :--- |
| **Docker Setup** | ✅ PASS | `docker-compose.yml` and `Dockerfile` configured to launch on port `3000:3000` with a single command. |
| **Port Accessibility** | ✅ PASS | App opens directly on `http://localhost:3000` showing the live functional interface (not a default placeholder). |
| **Zero Secret Keys Needed** | ✅ PASS | Starts and operates 100% out of the box without requiring OpenAI, Google, or external API keys. |
| **Starts without .env** | ✅ PASS | Starts immediately without requiring any `.env` file; `.env.example` provided for reference. |
| **300+ Lines of Custom Code** | ✅ PASS | Contains **2,200+ lines** of original, custom-written frontend, voice engine, NLP parser, and financial database logic. |
| **Verified Workflows** | ✅ PASS | Voice recognition, editable preview confirmation, stock deduction, COGS calculation, and voice queries. |

---

## 🚀 Quick Start Guide

### Option 1: Run with Docker (Recommended for Evaluators)
```bash
# Clone the repository and navigate into it
git clone <your-github-repo-url>
cd vyapari-ai

# Start container with one command
docker-compose up --build
```
Open **[http://localhost:3000](http://localhost:3000)** in your browser (Chrome or Edge recommended for native microphone access).

### Option 2: Run with Python 3 (Direct / No Docker Needed)
```bash
python3 server.py
# Or: python3 -m http.server 3000
```
Open **[http://localhost:3000](http://localhost:3000)**.

---

## 🎙️ Core Voice Workflows & Testing Guide

Vyapari AI includes **1-Click Voice Command Chips** directly on the Voice Hub so evaluators can test instant voice-to-data parsing even without microphone permissions!

| Workflow | Example Voice Input | What Vyapari AI Does |
| :--- | :--- | :--- |
| **1. Sales (बिक्री)** | *"Aaj 5 kilo chawal 60 rupaye kilo becha"* | Extracts product (Chawal), qty (5 kg), rate (₹60), total (₹300). Opens **Editable Confirmation Card**. On confirmation: commits sale, deducts 5kg from stock, calculates ₹75 profit. |
| **2. Purchases (खरीद)** | *"Supplier se 50 kilo toor dal 110 me kharidi"* | Identifies supplier, toor dal, 50kg, ₹110 cost (₹5500 total). Asks confirmation, increases stock, updates purchase history. |
| **3. Expenses (खर्च)** | *"Electricity bill 1500 rupaye pay kiya"* | Automatically categorizes under "Electricity", logs ₹1500, updates Net Profit calculation. |
| **4. Stock Query (स्टॉक)** | *"Mere paas kitna chawal bacha hai?"* | Queries database in real-time, displays stock card and speaks: *"Aapke paas Basmati Rice ka kul 40 kg bacha hai."* |
| **5. Profit Query (मुनाफा)** | *"Aaj kitna profit hua?"* | Calculates Revenue − COGS − Expenses = Net Profit. Speaks out the exact gross and net earnings. |
| **6. Add Product** | *"Naya item add karo: Fortune Oil 15 litre cost 1800"* | Parses product specifications, sets selling price, adds to catalog. |
| **7. Reports (रिपोर्ट)** | *"Pichhle hafte ki report dikhao"* | Navigates to the report view with exportable CSV and printable PDF sheet. |

---

## 🛡️ Critical Safety & Verification Architecture
* **Never Silently Guesses Financial Data:** Financial transactions (Sales, Purchases, Expenses) are never committed blindly. An **Editable Confirmation Preview Modal** displays extracted values and lets the merchant edit or cancel before database updates.
* **Spoken & Visual Feedback:** Every operation provides both visual badge updates and clear regional voice readouts.
* **Zero Typing Barrier:** Full functionality accessible hands-free, with text input fallback for noisy environments.

---

## 📁 Repository Structure
```
vyapari-ai/
├── Dockerfile                  # Container setup (alpine/python 3000)
├── docker-compose.yml          # One-command execution (ports: 3000:3000)
├── .env.example                # Sample environment variables (optional)
├── server.py                   # Python server with CORS and clean headers
├── index.html                  # Fintech dashboard UI, voice hub, confirmation modals
├── styles.css                  # Custom styling, pulsing mic animation, print CSS
├── js/
│   ├── db.js                   # LocalStorage database, realistic Kirana seed data, financial math
│   ├── voiceEngine.js          # Web Speech API, Audio Visualizer, SpeechSynthesis TTS
│   ├── nlpEngine.js            # Multilingual intent parser & entity/slot extraction
│   └── app.js                  # Main controller, Chart.js trends, modals, CSV exporter
├── PITCH_DECK.md               # Text-first Pitch Deck for PDF submission
├── DEMO_VIDEO_SCRIPT.md        # Scene-by-scene 3-minute YouTube recording script
└── README.md                   # Project documentation
```

---

## 📊 Impact & Future Roadmap
* **Target Audience:** 63+ Million Indian MSMEs (Kiranas, vegetable stalls, general stores).
* **Phase 1 Target:** 10,000–50,000 merchants across Tier-2/3 cities.
* **Future Scope:** WhatsApp audio note integration, Bhashini/Sarvam on-device models, ONDC buyer-side catalog sync, and micro-lending credit score generation.
