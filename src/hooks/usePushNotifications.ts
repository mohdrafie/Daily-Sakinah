import { useCallback, useEffect, useState } from 'react';
import type { PrayerKey } from '../data/islamicContent';
import { getDoaForPrayer, getQuoteForDate } from '../data/islamicContent';
import { PRAYER_LABELS, type CalculationMethodId, type MadhabId } from '../lib/prayerTimes';

export interface NotificationSettings {
  lat: number;
  lng: number;
  city: string;
  timeZone: string;
  method: CalculationMethodId;
  madhab: MadhabId;
  enabledPrayers: Record<PrayerKey, boolean>;
  dailyQuoteEnabled: boolean;
  dailyQuoteTime: string;
}

function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const rawData = window.atob(base64);
  const buffer = new ArrayBuffer(rawData.length);
  const outputArray = new Uint8Array(buffer);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

export function usePushNotifications(settings: NotificationSettings) {
  const [permission, setPermission] = useState<NotificationPermission>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'default'
  );
  const [subscription, setSubscription] = useState<PushSubscription | null>(null);
  const [isBusy, setIsBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ kind: 'success' | 'info' | 'error'; message: string } | null>(null);

  const isSupported = typeof window !== 'undefined' && 'Notification' in window;
  const isPushSupported =
    isSupported && 'serviceWorker' in navigator && 'PushManager' in window;

  const syncSettingsToServer = useCallback(
    async (sub: PushSubscription) => {
      try {
        await fetch('/api/push/subscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            subscription: sub.toJSON(),
            ...settings,
          }),
        });
      } catch {
        // Offline or server unavailable; will sync on next online update
      }
    },
    [settings]
  );

  useEffect(() => {
    if (!isPushSupported) return;
    navigator.serviceWorker.ready
      .then((reg) => reg.pushManager.getSubscription())
      .then((existing) => {
        if (existing) {
          setSubscription(existing);
        }
      })
      .catch(() => {});
  }, [isPushSupported]);

  useEffect(() => {
    if (subscription) {
      void syncSettingsToServer(subscription);
    }
  }, [subscription, syncSettingsToServer]);

  const enableNotifications = async () => {
    if (!isSupported) {
      setFeedback({
        kind: 'info',
        message: 'On iPhone, tap Share then Add to Home Screen first to unlock Lock Screen notifications.',
      });
      return false;
    }

    setIsBusy(true);
    setFeedback(null);

    try {
      const result = await Notification.requestPermission();
      setPermission(result);

      if (result !== 'granted') {
        setFeedback({
          kind: 'error',
          message: 'Notification permission was denied. You can allow it anytime in browser or iOS Settings.',
        });
        return false;
      }

      if (isPushSupported) {
        const reg = await navigator.serviceWorker.ready;
        let sub = await reg.pushManager.getSubscription();
        if (!sub) {
          const keyRes = await fetch('/api/push/vapid-public-key');
          const { publicKey } = (await keyRes.json()) as { publicKey: string };
          sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(publicKey),
          });
        }
        setSubscription(sub);
        await syncSettingsToServer(sub);
        setFeedback({
          kind: 'success',
          message: 'Lock Screen push alerts enabled for daily quotes and solat.',
        });
        return true;
      }

      setFeedback({
        kind: 'success',
        message: 'Local alerts enabled. Install to Home Screen on iOS for background Lock Screen push.',
      });
      return true;
    } catch {
      setFeedback({
        kind: 'info',
        message: 'Notifications granted locally. On iOS, open from your Home Screen icon for background Web Push.',
      });
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  const disableNotifications = async () => {
    setIsBusy(true);
    try {
      if (subscription) {
        const endpoint = subscription.endpoint;
        await subscription.unsubscribe();
        await fetch('/api/push/unsubscribe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ endpoint }),
        }).catch(() => {});
        setSubscription(null);
      }
      setFeedback({
        kind: 'info',
        message: 'Push alerts paused on this device.',
      });
    } finally {
      setIsBusy(false);
    }
  };

  const sendTestNotification = async (type: 'quote' | 'solat', prayer?: PrayerKey) => {
    setIsBusy(true);
    setFeedback(null);

    const quote = getQuoteForDate(new Date());
    const targetPrayer: PrayerKey = prayer || 'maghrib';
    const doa = getDoaForPrayer(targetPrayer);

    const title =
      type === 'solat'
        ? `Time for ${PRAYER_LABELS[targetPrayer].name} · Suggested Doa`
        : `Daily Islamic Quote · ${quote.theme}`;
    const body =
      type === 'solat'
        ? `${doa.title}: "${doa.translation}"`
        : `"${quote.english}" — ${quote.source}`;

    try {
      if (subscription) {
        const res = await fetch('/api/push/test', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            endpoint: subscription.endpoint,
            type,
            prayer: targetPrayer,
          }),
        });
        if (res.ok) {
          setFeedback({
            kind: 'success',
            message: `Test ${type === 'solat' ? PRAYER_LABELS[targetPrayer].name : 'Daily Quote'} push sent to your device.`,
          });
          return true;
        }
      }

      // Fallback to ServiceWorkerRegistration.showNotification or Notification API
      if (isSupported && Notification.permission === 'granted') {
        if ('serviceWorker' in navigator) {
          const reg = await navigator.serviceWorker.getRegistration();
          if (reg) {
            await reg.showNotification(title, {
              body,
              icon: '/pwa-192x192.png',
              badge: '/pwa-192x192.png',
              tag: `sakinah-test-${type}`,
              data: {
                doaId: type === 'solat' ? doa.id : null,
                quoteId: type === 'quote' ? quote.id : null,
                prayer: type === 'solat' ? targetPrayer : null,
              },
            });
            setFeedback({
              kind: 'success',
              message: 'Notification displayed via Service Worker.',
            });
            return true;
          }
        }
        new Notification(title, { body, icon: '/pwa-192x192.png' });
        setFeedback({
          kind: 'success',
          message: 'Test notification displayed.',
        });
        return true;
      }

      setFeedback({
        kind: 'info',
        message: 'Tap "Enable Notifications" first so your device can display alerts.',
      });
      return false;
    } catch {
      setFeedback({
        kind: 'error',
        message: 'Could not send notification in this preview frame. Open directly in Safari to test push.',
      });
      return false;
    } finally {
      setIsBusy(false);
    }
  };

  return {
    isSupported,
    isPushSupported,
    permission,
    isSubscribed: !!subscription,
    isBusy,
    feedback,
    clearFeedback: () => setFeedback(null),
    enableNotifications,
    disableNotifications,
    sendTestNotification,
  };
}
