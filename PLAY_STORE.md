# Veldt AI — Google Play Store Listing

## App Details

**App name:** Veldt AI — Personal Assistant
**Package name:** ai.veldt.app
**Category:** Productivity
**Content rating:** Everyone

---

## Short Description (80 chars max)
Your AI assistant that remembers you — email, calendar, revenue in one place.

## Full Description (4000 chars max)

**Veldt AI is the personal assistant that actually knows you.**

Unlike generic AI chatbots, Veldt AI remembers important facts across every conversation — your work, your schedule, your preferences. Ask it something today, and it still knows next week.

### What Veldt AI does:

**🧠 Persistent Memory**
Veldt AI learns from your conversations and stores key facts about you. Your job, your timezone, your preferences — it remembers, so you don't have to repeat yourself.

**📧 Gmail Integration**
See your unread emails at a glance. Ask Veldt AI to summarize what's in your inbox, or draft a reply with one tap.

**📅 Google Calendar**
Your day, organized. See what's coming up, ask "what's on my calendar this week?", and add reminders through natural conversation.

**📊 Revenue Dashboard**
Entrepreneurs: see your Stripe MRR right in the app. Know your numbers without logging in anywhere.

**☀️ Daily Briefing**
Every morning, Veldt AI delivers a 3-sentence summary: your unread emails, today's meetings, and current revenue. Delivered as a push notification or on-screen briefing.

**💬 Natural Chat**
Ask anything. Veldt AI handles it conversationally — no commands to learn, no menus to navigate.

---

### Why "Veldt"?
A veldt is an open savanna — wide visibility, everything in view. That's the goal: total clarity over your day, your inbox, and your business.

---

*Veldt AI requires Google sign-in for Gmail and Calendar access. Stripe integration is optional.*

---

## Keywords
AI assistant, personal assistant, Gmail, calendar, memory, productivity, Stripe, MRR, daily briefing, smart inbox

## Screenshots needed (2026-03-05 — TODO)
1. Chat interface — dark UI with olive/gold colors
2. Daily briefing card
3. Gmail summary view
4. Calendar view
5. Revenue / MRR dashboard

## Privacy Policy URL
https://veldt.ai/privacy

## Support Email
support@veldt.ai

---

## Release Notes — v0.1.0 (MVP)
- Initial release
- Chat with persistent memory
- Gmail inbox summary
- Google Calendar events
- Stripe MRR dashboard
- Daily briefing

---

## Build for Play Store (AAB)

```bash
# 1. Build web assets
npm run build

# 2. Sync to Android
npx cap sync android

# 3. Open in Android Studio
npx cap open android

# 4. In Android Studio:
#    Build → Generate Signed Bundle/APK
#    Choose Android App Bundle (AAB)
#    Sign with your keystore
#    Upload to Play Console
```

## Generate debug APK (for testing without Android Studio)

```bash
cd android
./gradlew assembleDebug
# Output: android/app/build/outputs/apk/debug/app-debug.apk
```
