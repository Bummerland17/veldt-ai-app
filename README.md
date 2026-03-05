# 🌿 Veldt AI

**Personal AI assistant with persistent memory — Android app (iOS-ready)**

> Chat with an AI that remembers you. Manage Gmail, Google Calendar, and Stripe MRR from one clean, dark interface.

---

## What It Does

| Feature | Status |
|---------|--------|
| 🧠 Persistent memory across sessions | ✅ Built |
| 💬 Chat with GPT-4o-mini | ✅ Built |
| 📧 Gmail unread summary + draft replies | ✅ Built |
| 📅 Google Calendar events (today / week) | ✅ Built |
| 📊 Stripe MRR dashboard | ✅ Built |
| ☀️ Daily briefing (AI-generated morning summary) | ✅ Built |
| 🔔 Push notifications (briefing + reminders) | ✅ Built |
| 🤖 Android APK | ✅ Ready to build |
| 🍎 iOS | ⏳ Pending Apple Developer account ($99/yr at $1k MRR) |

---

## Tech Stack

- **Frontend:** React 18 + TypeScript + Vite
- **Mobile:** Capacitor 6 (Android target, iOS-ready)
- **Styling:** Tailwind CSS (custom Veldt brand palette)
- **State:** Zustand (persisted)
- **AI:** OpenAI GPT-4o-mini via backend proxy
- **Memory:** localStorage (dev) → SQLite via Capacitor (native)
- **Auth:** Google OAuth 2.0 (covers Gmail + Calendar)
- **Backend:** Express.js proxy server
- **Revenue:** Stripe API (restricted read-only key)

---

## Project Structure

```
veldt-ai-app/
├── src/
│   ├── components/
│   │   ├── Chat.tsx          — streaming chat interface
│   │   ├── Briefing.tsx      — daily AI briefing card
│   │   ├── GmailCard.tsx     — inbox summary + draft replies
│   │   ├── CalendarCard.tsx  — today/week events
│   │   ├── StripeWidget.tsx  — MRR + growth metrics
│   │   ├── Memory.tsx        — view/edit AI memory
│   │   ├── TabBar.tsx        — bottom navigation
│   │   ├── Header.tsx        — top bar
│   │   └── Settings.tsx      — auth + preferences
│   ├── services/
│   │   ├── memory.ts         — localStorage/SQLite memory system
│   │   ├── openai.ts         — GPT-4o-mini + briefing generation
│   │   ├── gmail.ts          — Gmail API calls
│   │   ├── calendar.ts       — Google Calendar API
│   │   ├── stripe.ts         — Stripe MRR fetch
│   │   ├── auth.ts           — Google OAuth
│   │   └── notifications.ts  — Capacitor local notifications
│   ├── store.ts              — Zustand global state
│   ├── types/index.ts        — TypeScript types
│   ├── App.tsx               — root component + tab routing
│   └── main.tsx              — entry point
├── backend/
│   ├── server.cjs            — Express API proxy
│   └── package.json
├── capacitor.config.ts       — Capacitor config (Android target)
├── tailwind.config.js        — Veldt brand colors
├── PLAY_STORE.md             — Google Play Store listing copy
└── README.md
```

---

## Setup

### Prerequisites
- Node.js 18+
- Android Studio (for building APK)
- Java 17 (for Gradle)

### 1. Install dependencies

```bash
# Frontend
npm install

# Backend
cd backend && npm install && cd ..
```

### 2. Configure environment

```bash
cp .env.example .env
# Edit .env — add your OpenAI key, Stripe key, etc.
```

### 3. Run in development (web browser)

```bash
# Terminal 1: backend
cd backend && npm run dev

# Terminal 2: frontend
npm run dev
```

Open http://localhost:3000

### 4. Build Android APK

```bash
# Build web assets + sync to Android
npm run cap:build:debug

# Option A: Build debug APK via Gradle
cd android && ./gradlew assembleDebug
# → android/app/build/outputs/apk/debug/app-debug.apk

# Option B: Open Android Studio for signed release
npx cap open android
# Build → Generate Signed Bundle/APK
```

### 5. Run on Android device/emulator

```bash
# With device connected (USB debugging on)
npx cap run android
```

---

## Google OAuth Setup

The app uses Google OAuth for Gmail + Calendar access.

**Current credentials** (from PantryMate project — may need Veldt-specific app):
- Client ID: `546994535441-...`
- Project: `pantrymate-489119`

**For production**, create a new OAuth app at [console.cloud.google.com](https://console.cloud.google.com):
1. Create project "Veldt AI"
2. Enable Gmail API + Google Calendar API
3. Create OAuth 2.0 credentials (Web application)
4. Add redirect URI: `https://api.veldt.ai/api/auth/callback`
5. Update `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `.env`

---

## Memory System

Veldt AI stores facts about you in `localStorage` (web/dev) or SQLite (Android native).

Facts are structured as:
```json
{
  "category": "work",
  "key": "company",
  "value": "Acme Corp",
  "confidence": 0.9,
  "source": "ai_inferred"
}
```

The AI extracts facts during conversations using hidden `<remember>` tags. Users can view, edit, or delete all memories in the Memory tab.

---

## iOS Roadmap

iOS support is deliberately deferred until $1,000 MRR (Apple Developer account = $99/yr).

When ready:
```bash
npx cap add ios
npx cap sync ios
npx cap open ios
# → Xcode → Archive → Upload to App Store Connect
```

Zero restructuring needed — Capacitor handles everything.

---

## Brand

**Colors:**
- Background: `#0f1a0e` (deep forest night)
- Gold accent: `#c9a84c` (primary CTA)
- Olive: `#6b8c4f` (secondary)
- Text: `#e8e4d8` (warm off-white)

**Vibe:** Open savanna. Clear visibility. Everything in view.

---

## Deployment

Backend can deploy to:
- **Railway** (recommended for simplicity)
- **Render**
- **VPS** (same server as other projects)

Frontend (when using Capacitor): bundled into APK — no hosting needed.

---

*Built with OpenClaw · March 2026*
