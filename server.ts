import express from 'express';
import fs from 'fs';
import { createRequire } from 'module';
import path from 'path';
import type webpushTypes from 'web-push';
import { createServer as createViteServer } from 'vite';
import { fileURLToPath } from 'url';
import { getDoaForPrayer, getQuoteForDate, type PrayerKey } from './src/data/islamicContent.ts';
import { computeDailySolat, PRAYER_LABELS, type CalculationMethodId, type MadhabId } from './src/lib/prayerTimes.ts';

const require = createRequire(import.meta.url);
const webpush = require('web-push') as typeof webpushTypes;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, '.data');
const VAPID_FILE = path.join(DATA_DIR, 'vapid.json');
const SUBS_FILE = path.join(DATA_DIR, 'subscriptions.json');

if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

interface VapidKeys {
  publicKey: string;
  privateKey: string;
}

function loadOrCreateVapidKeys(): VapidKeys {
  if (process.env.VAPID_PUBLIC_KEY && process.env.VAPID_PRIVATE_KEY) {
    return {
      publicKey: process.env.VAPID_PUBLIC_KEY,
      privateKey: process.env.VAPID_PRIVATE_KEY,
    };
  }
  if (fs.existsSync(VAPID_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(VAPID_FILE, 'utf-8')) as VapidKeys;
      if (parsed.publicKey && parsed.privateKey) return parsed;
    } catch {
      // Regenerate below if corrupted
    }
  }
  const keys = webpush.generateVAPIDKeys();
  fs.writeFileSync(VAPID_FILE, JSON.stringify(keys, null, 2));
  return keys;
}

const vapidKeys = loadOrCreateVapidKeys();
webpush.setVapidDetails('mailto:notifications@sakinah.app', vapidKeys.publicKey, vapidKeys.privateKey);

interface StoredSubscription {
  subscription: webpushTypes.PushSubscription;
  lat: number;
  lng: number;
  city: string;
  timeZone: string;
  method: CalculationMethodId;
  madhab: MadhabId;
  enabledPrayers: Record<PrayerKey, boolean>;
  dailyQuoteEnabled: boolean;
  dailyQuoteTime: string; // HH:MM in user's timeZone
  lastSentMarkers?: Record<string, string>;
  updatedAt: string;
}

function readSubscriptions(): StoredSubscription[] {
  if (!fs.existsSync(SUBS_FILE)) return [];
  try {
    return JSON.parse(fs.readFileSync(SUBS_FILE, 'utf-8')) as StoredSubscription[];
  } catch {
    return [];
  }
}

function writeSubscriptions(subs: StoredSubscription[]) {
  fs.writeFileSync(SUBS_FILE, JSON.stringify(subs, null, 2));
}

function getZoneClock(date: Date, timeZone: string): { dateKey: string; hhmm: string } {
  try {
    const parts = new Intl.DateTimeFormat('en-CA', {
      timeZone,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(date);
    const map: Record<string, string> = {};
    for (const p of parts) {
      map[p.type] = p.value;
    }
    const hour = map.hour === '24' ? '00' : map.hour;
    return {
      dateKey: `${map.year}-${map.month}-${map.day}`,
      hhmm: `${hour}:${map.minute}`,
    };
  } catch {
    const iso = date.toISOString();
    return { dateKey: iso.slice(0, 10), hhmm: iso.slice(11, 16) };
  }
}

async function sendPushPayload(sub: webpushTypes.PushSubscription, payload: Record<string, unknown>) {
  return webpush.sendNotification(sub, JSON.stringify(payload));
}

async function runNotificationScheduler() {
  const subs = readSubscriptions();
  if (subs.length === 0) return;

  const now = new Date();
  let modified = false;
  const activeSubs: StoredSubscription[] = [];

  for (const entry of subs) {
    const tz = entry.timeZone || 'UTC';
    const { dateKey, hhmm } = getZoneClock(now, tz);
    const markers = entry.lastSentMarkers || {};
    let removeEntry = false;

    // 1. Check Daily Quote push time
    if (entry.dailyQuoteEnabled && entry.dailyQuoteTime === hhmm && markers.quote !== dateKey) {
      const quote = getQuoteForDate(now);
      try {
        await sendPushPayload(entry.subscription, {
          title: `Daily Islamic Quote · ${quote.theme}`,
          body: `"${quote.english}" — ${quote.source}`,
          tag: `daily-quote-${dateKey}`,
          url: `/?quote=${quote.id}`,
          quoteId: quote.id,
        });
        markers.quote = dateKey;
        entry.lastSentMarkers = markers;
        modified = true;
      } catch (err: unknown) {
        const statusCode = (err as { statusCode?: number }).statusCode;
        if (statusCode === 404 || statusCode === 410) {
          removeEntry = true;
        }
      }
    }

    if (removeEntry) {
      modified = true;
      continue;
    }

    // 2. Check Solat times
    const schedule = computeDailySolat(entry.lat, entry.lng, entry.method, entry.madhab, now, tz);
    for (const prayerEntry of schedule.entries) {
      if (!entry.enabledPrayers?.[prayerEntry.key]) continue;
      const prayerClock = getZoneClock(prayerEntry.time, tz);
      if (prayerClock.hhmm === hhmm && markers[prayerEntry.key] !== dateKey) {
        const doa = getDoaForPrayer(prayerEntry.key);
        try {
          await sendPushPayload(entry.subscription, {
            title: `Time for ${prayerEntry.name} (${prayerEntry.formattedTime})`,
            body: `Suggested Doa: ${doa.title} — "${doa.translation}"`,
            tag: `solat-${prayerEntry.key}-${dateKey}`,
            url: `/?doa=${doa.id}&prayer=${prayerEntry.key}`,
            doaId: doa.id,
            prayer: prayerEntry.key,
          });
          markers[prayerEntry.key] = dateKey;
          entry.lastSentMarkers = markers;
          modified = true;
        } catch (err: unknown) {
          const statusCode = (err as { statusCode?: number }).statusCode;
          if (statusCode === 404 || statusCode === 410) {
            removeEntry = true;
            break;
          }
        }
      }
    }

    if (!removeEntry) {
      activeSubs.push(entry);
    } else {
      modified = true;
    }
  }

  if (modified) {
    writeSubscriptions(activeSubs);
  }
}

async function startServer() {
  const app = express();
  app.use(express.json());

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/push/vapid-public-key', (_req, res) => {
    res.json({ publicKey: vapidKeys.publicKey });
  });

  app.post('/api/push/subscribe', (req, res) => {
    const body = req.body as Partial<StoredSubscription>;
    if (!body?.subscription?.endpoint) {
      res.status(400).json({ error: 'Valid push subscription is required.' });
      return;
    }

    const subs = readSubscriptions();
    const existingIndex = subs.findIndex((s) => s.subscription.endpoint === body.subscription!.endpoint);
    const existingMarkers = existingIndex >= 0 ? subs[existingIndex].lastSentMarkers : {};

    const record: StoredSubscription = {
      subscription: body.subscription,
      lat: typeof body.lat === 'number' ? body.lat : 3.139,
      lng: typeof body.lng === 'number' ? body.lng : 101.6869,
      city: body.city || 'Kuala Lumpur',
      timeZone: body.timeZone || 'UTC',
      method: body.method || 'Singapore',
      madhab: body.madhab || 'shafi',
      enabledPrayers: body.enabledPrayers || {
        fajr: true,
        dhuhr: true,
        asr: true,
        maghrib: true,
        isha: true,
      },
      dailyQuoteEnabled: body.dailyQuoteEnabled !== false,
      dailyQuoteTime: body.dailyQuoteTime || '07:00',
      lastSentMarkers: existingMarkers,
      updatedAt: new Date().toISOString(),
    };

    if (existingIndex >= 0) {
      subs[existingIndex] = record;
    } else {
      subs.push(record);
    }
    writeSubscriptions(subs);
    res.json({ ok: true, count: subs.length });
  });

  app.post('/api/push/unsubscribe', (req, res) => {
    const endpoint = req.body?.endpoint as string | undefined;
    if (!endpoint) {
      res.status(400).json({ error: 'Subscription endpoint is required.' });
      return;
    }
    const filtered = readSubscriptions().filter((s) => s.subscription.endpoint !== endpoint);
    writeSubscriptions(filtered);
    res.json({ ok: true });
  });

  app.post('/api/push/test', async (req, res) => {
    const { endpoint, type, prayer } = req.body as {
      endpoint?: string;
      type?: 'quote' | 'solat';
      prayer?: PrayerKey;
    };

    if (!endpoint) {
      res.status(400).json({ error: 'Push subscription endpoint is required.' });
      return;
    }

    const subs = readSubscriptions();
    const record = subs.find((s) => s.subscription.endpoint === endpoint);
    if (!record) {
      res.status(404).json({ error: 'Subscription not registered on server.' });
      return;
    }

    try {
      if (type === 'solat') {
        const targetPrayer: PrayerKey = prayer && PRAYER_LABELS[prayer] ? prayer : 'maghrib';
        const doa = getDoaForPrayer(targetPrayer);
        await sendPushPayload(record.subscription, {
          title: `Time for ${PRAYER_LABELS[targetPrayer].name} · Suggested Doa`,
          body: `${doa.title}: "${doa.translation}"`,
          tag: `test-solat-${targetPrayer}`,
          url: `/?doa=${doa.id}&prayer=${targetPrayer}`,
          doaId: doa.id,
          prayer: targetPrayer,
        });
      } else {
        const quote = getQuoteForDate(new Date());
        await sendPushPayload(record.subscription, {
          title: `Daily Islamic Quote · ${quote.theme}`,
          body: `"${quote.english}" — ${quote.source}`,
          tag: 'test-daily-quote',
          url: `/?quote=${quote.id}`,
          quoteId: quote.id,
        });
      }
      res.json({ ok: true });
    } catch (err: unknown) {
      const statusCode = (err as { statusCode?: number }).statusCode;
      if (statusCode === 404 || statusCode === 410) {
        writeSubscriptions(subs.filter((s) => s.subscription.endpoint !== endpoint));
      }
      res.status(500).json({ error: 'Push delivery failed. Ensure browser notifications are permitted.' });
    }
  });

  const isProd = process.env.NODE_ENV === 'production';
  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const port = Number(process.env.PORT) || 3000;
  app.listen(port, '0.0.0.0', () => {
    console.log(`Sakinah server listening on http://0.0.0.0:${port}`);
  });

  // Run scheduler every 30 seconds
  setInterval(() => {
    runNotificationScheduler().catch((err) => console.error('Push scheduler error:', err));
  }, 30_000);
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
