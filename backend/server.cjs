/**
 * Veldt AI Backend
 * Express.js proxy server — keeps API keys server-side, handles Google OAuth.
 * Run: node backend/server.cjs
 */

const express = require('express');
const cors = require('cors');
const session = require('express-session');
const axios = require('axios');
const { google } = require('googleapis');
const Stripe = require('stripe');

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Config ───────────────────────────────────────────────────────────────────

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const STRIPE_KEY     = process.env.STRIPE_KEY;
const CLIENT_ID      = process.env.GOOGLE_CLIENT_ID;
const CLIENT_SECRET  = process.env.GOOGLE_CLIENT_SECRET;

if (!OPENAI_API_KEY) console.warn('[veldt] OPENAI_API_KEY not set — chat will fail');
if (!STRIPE_KEY)     console.warn('[veldt] STRIPE_KEY not set — revenue will show zeros');
if (!CLIENT_ID)      console.warn('[veldt] GOOGLE_CLIENT_ID not set — OAuth disabled');
const SESSION_SECRET = process.env.SESSION_SECRET || 'veldt-dev-secret-change-in-prod';
const BASE_URL       = process.env.BASE_URL || `http://localhost:${PORT}`;

const stripe = new Stripe(STRIPE_KEY);

const oauth2Client = new google.auth.OAuth2(
  CLIENT_ID,
  CLIENT_SECRET,
  `${BASE_URL}/api/auth/callback`
);

// ─── Middleware ───────────────────────────────────────────────────────────────

app.use(express.json());
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));
app.use(session({
  secret: SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { secure: process.env.NODE_ENV === 'production', httpOnly: true, maxAge: 7 * 24 * 60 * 60 * 1000 },
}));

// Auth middleware
function requireAuth(req, res, next) {
  if (!req.session?.tokens) return res.status(401).json({ error: 'Not authenticated' });
  oauth2Client.setCredentials(req.session.tokens);
  next();
}

// ─── Auth routes ─────────────────────────────────────────────────────────────

app.get('/api/auth/google', (req, res) => {
  const url = oauth2Client.generateAuthUrl({
    access_type: 'offline',
    prompt: 'consent',
    scope: [
      'https://www.googleapis.com/auth/userinfo.email',
      'https://www.googleapis.com/auth/userinfo.profile',
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/gmail.send',
      'https://www.googleapis.com/auth/calendar.readonly',
      'https://www.googleapis.com/auth/calendar.events',
    ],
  });
  res.redirect(url);
});

app.get('/api/auth/callback', async (req, res) => {
  try {
    const { code } = req.query;
    const { tokens } = await oauth2Client.getToken(code);
    req.session.tokens = tokens;

    // Fetch user info
    oauth2Client.setCredentials(tokens);
    const oauth2 = google.oauth2({ version: 'v2', auth: oauth2Client });
    const { data } = await oauth2.userinfo.get();
    req.session.user = { email: data.email, name: data.name, picture: data.picture };

    // Redirect back to app
    res.redirect(process.env.FRONTEND_URL || 'http://localhost:3000');
  } catch (err) {
    console.error('OAuth callback error:', err);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

app.get('/api/auth/me', (req, res) => {
  if (!req.session?.user) return res.status(401).json({ error: 'Not authenticated' });
  res.json({ ...req.session.user, expiresAt: req.session.tokens?.expiry_date });
});

app.post('/api/auth/logout', (req, res) => {
  req.session.destroy();
  res.json({ ok: true });
});

// ─── Chat / OpenAI ────────────────────────────────────────────────────────────

app.post('/api/chat', async (req, res) => {
  try {
    const { stream, ...payload } = req.body;

    if (stream) {
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');

      const response = await axios.post('https://api.openai.com/v1/chat/completions', {
        ...payload,
        stream: true,
      }, {
        headers: {
          Authorization: `Bearer ${OPENAI_API_KEY}`,
          'Content-Type': 'application/json',
        },
        responseType: 'stream',
      });

      response.data.pipe(res);
    } else {
      const { data } = await axios.post('https://api.openai.com/v1/chat/completions', payload, {
        headers: { Authorization: `Bearer ${OPENAI_API_KEY}`, 'Content-Type': 'application/json' },
      });
      res.json(data);
    }
  } catch (err) {
    console.error('OpenAI error:', err.response?.data || err.message);
    res.status(500).json({ error: 'AI request failed' });
  }
});

// ─── Gmail routes ─────────────────────────────────────────────────────────────

app.get('/api/gmail/count', requireAuth, async (req, res) => {
  try {
    const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
    const { data } = await gmail.users.labels.get({ userId: 'me', id: 'INBOX' });
    res.json({ count: data.messagesUnread || 0 });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/gmail/unread', requireAuth, async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const gmail = google.gmail({ version: 'v1', auth: oauth2Client });

    const { data: listData } = await gmail.users.messages.list({
      userId: 'me',
      q: 'is:unread in:inbox',
      maxResults: limit,
    });

    const messages = listData.messages || [];
    const emails = await Promise.all(
      messages.map(async ({ id }) => {
        const { data: msg } = await gmail.users.messages.get({
          userId: 'me',
          id,
          format: 'metadata',
          metadataHeaders: ['Subject', 'From', 'Date'],
        });
        const headers = msg.payload?.headers || [];
        const get = (name) => headers.find(h => h.name === name)?.value || '';
        return {
          id,
          from: get('From').replace(/<.*>/, '').trim() || get('From'),
          subject: get('Subject') || '(no subject)',
          snippet: msg.snippet || '',
          date: new Date(get('Date')).getTime() || Date.now(),
          isUnread: msg.labelIds?.includes('UNREAD') ?? true,
          isImportant: msg.labelIds?.includes('IMPORTANT') ?? false,
        };
      })
    );

    res.json({ emails });
  } catch (err) {
    console.error('Gmail error:', err.message);
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/gmail/message/:id', requireAuth, async (req, res) => {
  try {
    const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
    const { data } = await gmail.users.messages.get({
      userId: 'me',
      id: req.params.id,
      format: 'full',
    });
    const headers = data.payload?.headers || [];
    const get = (name) => headers.find(h => h.name === name)?.value || '';

    // Extract body
    let body = '';
    const parts = data.payload?.parts || [data.payload];
    for (const part of parts) {
      if (part?.mimeType === 'text/plain' && part.body?.data) {
        body = Buffer.from(part.body.data, 'base64').toString('utf-8');
        break;
      }
    }

    res.json({
      id: req.params.id,
      from: get('From'),
      subject: get('Subject'),
      snippet: data.snippet,
      date: new Date(get('Date')).getTime(),
      isUnread: data.labelIds?.includes('UNREAD'),
      isImportant: data.labelIds?.includes('IMPORTANT'),
      body,
      threadId: data.threadId,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/gmail/draft-reply', requireAuth, async (req, res) => {
  try {
    const { emailId, instruction } = req.body;
    const gmail = google.gmail({ version: 'v1', auth: oauth2Client });
    const { data: msg } = await gmail.users.messages.get({
      userId: 'me', id: emailId, format: 'metadata',
      metadataHeaders: ['Subject', 'From'],
    });
    const headers = msg.payload?.headers || [];
    const get = (n) => headers.find(h => h.name === n)?.value || '';

    const prompt = `Draft a reply to this email:
From: ${get('From')}
Subject: ${get('Subject')}
Snippet: ${msg.snippet}

Instruction: ${instruction}

Write only the reply body. Be professional, warm, and concise.`;

    const { data } = await axios.post('https://api.openai.com/v1/chat/completions', {
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 300,
    }, { headers: { Authorization: `Bearer ${OPENAI_API_KEY}` } });

    res.json({ draft: data.choices[0].message.content });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Calendar routes ──────────────────────────────────────────────────────────

app.get('/api/calendar/events', requireAuth, async (req, res) => {
  try {
    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });
    const { data } = await calendar.events.list({
      calendarId: 'primary',
      timeMin: req.query.timeMin || new Date().toISOString(),
      timeMax: req.query.timeMax,
      maxResults: 50,
      singleEvents: true,
      orderBy: 'startTime',
    });

    const events = (data.items || []).map(e => ({
      id: e.id,
      title: e.summary || '(no title)',
      start: e.start?.dateTime || e.start?.date || '',
      end: e.end?.dateTime || e.end?.date || '',
      location: e.location,
      description: e.description,
      isAllDay: !e.start?.dateTime,
      calendar: 'primary',
    }));

    res.json({ events });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/calendar/events', requireAuth, async (req, res) => {
  try {
    const { title, dateTime, description } = req.body;
    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    const end = new Date(dateTime);
    end.setHours(end.getHours() + 1);

    const { data } = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: {
        summary: title,
        description,
        start: { dateTime },
        end: { dateTime: end.toISOString() },
        reminders: { useDefault: true },
      },
    });

    res.json({
      event: {
        id: data.id,
        title: data.summary,
        start: data.start?.dateTime || '',
        end: data.end?.dateTime || '',
        description: data.description,
        isAllDay: false,
        calendar: 'primary',
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── Stripe routes ────────────────────────────────────────────────────────────

app.get('/api/stripe/metrics', async (req, res) => {
  try {
    // Get active subscriptions
    const subscriptions = await stripe.subscriptions.list({
      status: 'active',
      limit: 100,
    });

    // Calculate MRR
    let mrr = 0;
    for (const sub of subscriptions.data) {
      for (const item of sub.items.data) {
        const amount = item.price.unit_amount || 0;
        const interval = item.price.recurring?.interval;
        if (interval === 'month') mrr += amount;
        else if (interval === 'year') mrr += Math.round(amount / 12);
      }
    }

    // Get new/churned this month
    const monthStart = new Date();
    monthStart.setDate(1);
    monthStart.setHours(0, 0, 0, 0);

    const newSubs = await stripe.subscriptions.list({
      created: { gte: Math.floor(monthStart.getTime() / 1000) },
      status: 'active',
      limit: 100,
    });

    const canceledSubs = await stripe.subscriptions.list({
      canceled_at: { gte: Math.floor(monthStart.getTime() / 1000) },
      status: 'canceled',
      limit: 100,
    });

    res.json({
      mrr,
      currency: 'usd',
      activeSubscriptions: subscriptions.data.length,
      newThisMonth: newSubs.data.length,
      churnedThisMonth: canceledSubs.data.length,
      mrrGrowth: 0, // TODO: compare to last month
      lastFetched: Date.now(),
    });
  } catch (err) {
    console.error('Stripe error:', err.message);
    // Return zeros rather than failing — app still usable without Stripe
    res.json({
      mrr: 0, currency: 'usd', activeSubscriptions: 0,
      newThisMonth: 0, churnedThisMonth: 0, mrrGrowth: 0,
      lastFetched: Date.now(),
    });
  }
});

// ─── Health check ─────────────────────────────────────────────────────────────

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '0.1.0', platform: 'veldt-ai' });
});

// ─── Start ────────────────────────────────────────────────────────────────────

app.listen(PORT, () => {
  console.log(`\n🌿 Veldt AI backend running on port ${PORT}`);
  console.log(`   Health: http://localhost:${PORT}/api/health`);
  console.log(`   OAuth:  http://localhost:${PORT}/api/auth/google\n`);
});
