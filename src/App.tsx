import { useEffect, useMemo, useState } from 'react';
import { Bookmark, Clock, Moon, Settings as SettingsIcon, Sparkles, Sun } from 'lucide-react';
import {
  DAILY_QUOTES,
  DOA_COLLECTION,
  getQuoteForDate,
  type DoaItem,
  type IslamicQuote,
  type PrayerKey,
} from './data/islamicContent';
import {
  CITY_PRESETS,
  computeDailySolat,
  getHijriDateString,
  type CityPreset,
} from './lib/prayerTimes';
import { usePushNotifications, type NotificationSettings } from './hooks/usePushNotifications';
import { TodayView } from './components/TodayView';
import { SolatView } from './components/SolatView';
import { SavedView } from './components/SavedView';
import { SettingsView, type ThemePreference } from './components/SettingsView';
import { LockScreenSheet } from './components/LockScreenSheet';
import { DoaDetailModal } from './components/DoaDetailModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';

type ActiveTab = 'today' | 'solat' | 'saved' | 'settings';

const DEFAULT_SETTINGS: NotificationSettings = {
  lat: CITY_PRESETS[0].lat,
  lng: CITY_PRESETS[0].lng,
  city: CITY_PRESETS[0].name,
  timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone || CITY_PRESETS[0].timeZone,
  method: CITY_PRESETS[0].method,
  madhab: 'shafi',
  enabledPrayers: {
    fajr: true,
    dhuhr: true,
    asr: true,
    maghrib: true,
    isha: true,
  },
  dailyQuoteEnabled: true,
  dailyQuoteTime: '07:00',
};

function loadJsonStorage<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('today');
  const [now, setNow] = useState<Date>(() => new Date());
  const [quoteOffset, setQuoteOffset] = useState(0);

  const [theme, setTheme] = useState<ThemePreference>(() => {
    const saved = localStorage.getItem('sakinah-theme');
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
    return 'system';
  });

  const [isDark, setIsDark] = useState<boolean>(() =>
    document.documentElement.classList.contains('dark')
  );

  const [settings, setSettings] = useState<NotificationSettings>(() =>
    loadJsonStorage<NotificationSettings>('sakinah-settings', DEFAULT_SETTINGS)
  );

  const [savedQuoteIds, setSavedQuoteIds] = useState<string[]>(() =>
    loadJsonStorage<string[]>('sakinah-saved-quotes', [])
  );

  const [savedDoaIds, setSavedDoaIds] = useState<string[]>(() =>
    loadJsonStorage<string[]>('sakinah-saved-doas', ['doa-fajr'])
  );

  const [lockScreenQuote, setLockScreenQuote] = useState<IslamicQuote | null>(null);
  const [activeDoa, setActiveDoa] = useState<DoaItem | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);

  const pushState = usePushNotifications(settings);

  // Tick every 30s to keep prayer countdown accurate
  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(timer);
  }, []);

  // Theme sync with <html> class and iOS status bar meta theme-color
  useEffect(() => {
    localStorage.setItem('sakinah-theme', theme);
    const media = window.matchMedia('(prefers-color-scheme: dark)');

    const applyTheme = () => {
      const dark = theme === 'dark' || (theme === 'system' && media.matches);
      setIsDark(dark);
      document.documentElement.classList.toggle('dark', dark);
      const meta = document.querySelector('meta[name="theme-color"]');
      if (meta) meta.setAttribute('content', dark ? '#0B0E0D' : '#F7F7F5');
    };

    applyTheme();
    media.addEventListener('change', applyTheme);
    return () => media.removeEventListener('change', applyTheme);
  }, [theme]);

  // Persist user preferences & bookmarks
  useEffect(() => {
    localStorage.setItem('sakinah-settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    localStorage.setItem('sakinah-saved-quotes', JSON.stringify(savedQuoteIds));
  }, [savedQuoteIds]);

  useEffect(() => {
    localStorage.setItem('sakinah-saved-doas', JSON.stringify(savedDoaIds));
  }, [savedDoaIds]);

  // Handle deep-links from Lock Screen notification taps (?doa=... or ?quote=... or SW postMessage)
  useEffect(() => {
    const handleDeepLink = (doaId?: string | null, quoteId?: string | null) => {
      if (doaId) {
        const found = DOA_COLLECTION.find((d) => d.id === doaId);
        if (found) {
          setActiveDoa(found);
          setActiveTab('solat');
        }
      } else if (quoteId) {
        const idx = DAILY_QUOTES.findIndex((q) => q.id === quoteId);
        if (idx >= 0) {
          const todayIdx = DAILY_QUOTES.findIndex((q) => q.id === getQuoteForDate(new Date()).id);
          setQuoteOffset(idx - todayIdx);
          setActiveTab('today');
        }
      }
    };

    const params = new URLSearchParams(window.location.search);
    handleDeepLink(params.get('doa'), params.get('quote'));

    const handleSwMessage = (event: MessageEvent) => {
      if (event.data?.type === 'SAKINAH_NOTIFICATION_CLICK') {
        handleDeepLink(event.data.data?.doaId, event.data.data?.quoteId);
      }
    };

    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', handleSwMessage);
      return () => navigator.serviceWorker.removeEventListener('message', handleSwMessage);
    }
    return undefined;
  }, []);

  const todayQuote = useMemo(() => {
    const base = getQuoteForDate(now);
    const baseIndex = DAILY_QUOTES.findIndex((q) => q.id === base.id);
    const targetIndex =
      (((baseIndex + quoteOffset) % DAILY_QUOTES.length) + DAILY_QUOTES.length) %
      DAILY_QUOTES.length;
    return DAILY_QUOTES[targetIndex];
  }, [now, quoteOffset]);

  const schedule = useMemo(
    () =>
      computeDailySolat(
        settings.lat,
        settings.lng,
        settings.method,
        settings.madhab,
        now,
        settings.timeZone
      ),
    [settings.lat, settings.lng, settings.method, settings.madhab, settings.timeZone, now]
  );

  const hijriDate = useMemo(() => getHijriDateString(now), [now]);
  const gregorianDate = useMemo(
    () =>
      new Intl.DateTimeFormat('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }).format(now),
    [now]
  );

  const toggleSaveQuote = (id: string) => {
    setSavedQuoteIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
    );
  };

  const toggleSaveDoa = (id: string) => {
    setSavedDoaIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [id, ...prev]
    );
  };

  const updateSettings = (partial: Partial<NotificationSettings>) => {
    setSettings((prev) => ({ ...prev, ...partial }));
  };

  const handleSelectCity = (preset: CityPreset) => {
    updateSettings({
      lat: preset.lat,
      lng: preset.lng,
      city: preset.name,
      method: preset.method,
      timeZone: preset.timeZone,
    });
  };

  const handleDetectGPS = () => {
    if (!('geolocation' in navigator)) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || settings.timeZone;
        updateSettings({
          lat: Number(pos.coords.latitude.toFixed(4)),
          lng: Number(pos.coords.longitude.toFixed(4)),
          city: 'Current Location',
          timeZone: tz,
        });
        setGpsLoading(false);
      },
      () => {
        setGpsLoading(false);
      },
      { timeout: 8000 }
    );
  };

  const togglePrayerAlert = (prayer: PrayerKey) => {
    updateSettings({
      enabledPrayers: {
        ...settings.enabledPrayers,
        [prayer]: !settings.enabledPrayers[prayer],
      },
    });
  };

  const navItems: Array<{ id: ActiveTab; label: string; Icon: typeof Sparkles }> = [
    { id: 'today', label: 'Today', Icon: Sparkles },
    { id: 'solat', label: 'Solat', Icon: Clock },
    { id: 'saved', label: 'Saved', Icon: Bookmark },
    { id: 'settings', label: 'Settings', Icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-[#F7F7F5] text-[#161817] transition-colors dark:bg-[#0B0E0D] dark:text-[#F2F4F2]">
      {/* Desktop Top Bar (3-zone contract) + Compact Mobile Header */}
      <header className="sticky top-0 z-30 border-b border-[#E7E7E2] bg-[#F7F7F5]/90 backdrop-blur-md dark:border-[#1E2522] dark:bg-[#0B0E0D]/90 pt-safe">
        <div className="mx-auto flex h-[52px] max-w-6xl items-center justify-between gap-8 px-4 sm:px-6 md:h-16">
          {/* Zone 1: Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('today')}
            className="font-display text-xl font-medium tracking-tight text-[#161817] dark:text-[#F2F4F2] whitespace-nowrap shrink-0"
          >
            Daily Sakinah
          </button>

          {/* Zone 2: Desktop Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 md:flex"
          >
            {navItems.map(({ id, label }) => (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`min-h-[44px] border-b-2 px-1 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                  activeTab === id
                    ? 'border-[#0F6B54] text-[#0F6B54] dark:border-[#2BB68E] dark:text-[#2BB68E]'
                    : 'border-transparent text-[#636864] hover:text-[#161817] dark:text-[#9BA39E] dark:hover:text-[#F2F4F2]'
                }`}
              >
                {label}
              </button>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              aria-label={`Switch to ${isDark ? 'light' : 'dark'} mode`}
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl border border-[#E7E7E2] bg-white px-3 text-xs font-medium text-[#161817] transition-colors hover:bg-[#F0F1EE] dark:border-[#222926] dark:bg-[#131816] dark:text-[#F2F4F2] dark:hover:bg-[#1B221F] whitespace-nowrap shrink-0"
            >
              {isDark ? (
                <Sun className="h-4 w-4 text-[#2BB68E]" />
              ) : (
                <Moon className="h-4 w-4 text-[#0F6B54]" />
              )}
              <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto max-w-6xl px-4 pt-5 pb-24 sm:px-6 sm:pt-8 md:pb-12">
        {activeTab === 'today' && (
          <div className="space-y-6">
            <TodayView
              quote={todayQuote}
              quoteOffset={quoteOffset}
              onChangeQuoteOffset={(delta) => setQuoteOffset((prev) => prev + delta)}
              onResetQuoteOffset={() => setQuoteOffset(0)}
              hijriDate={hijriDate}
              gregorianDate={gregorianDate}
              isQuoteSaved={savedQuoteIds.includes(todayQuote.id)}
              onToggleSaveQuote={toggleSaveQuote}
              onOpenLockScreen={() => setLockScreenQuote(todayQuote)}
              schedule={schedule}
              now={now}
              city={settings.city}
              timeZone={settings.timeZone}
              savedDoaIds={savedDoaIds}
              onToggleSaveDoa={toggleSaveDoa}
              onOpenDoa={(doa) => setActiveDoa(doa)}
              onGoToSolat={() => setActiveTab('solat')}
              onSendTestSolatPush={(prayer) => pushState.sendTestNotification('solat', prayer)}
              isPushBusy={pushState.isBusy}
            />

            {/* Subtle iOS Install / Lock Screen Push Strip when not installed */}
            <div className="flex flex-col justify-between gap-4 rounded-3xl border border-[#E7E7E2] bg-white p-5 sm:flex-row sm:items-center dark:border-[#222926] dark:bg-[#131816]">
              <div>
                <h2 className="text-sm font-semibold text-[#161817] dark:text-[#F2F4F2]">
                  iPhone Lock Screen Quotes & Solat Alerts
                </h2>
                <p className="mt-0.5 text-xs text-[#636864] dark:text-[#9BA39E]">
                  {pushState.isSubscribed
                    ? `Active for ${settings.city} · Daily quote at ${settings.dailyQuoteTime}`
                    : 'Install to your iPhone Home Screen and enable push alerts to see quotes and solat doa even when locked.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {!pushState.isSubscribed && (
                  <button
                    type="button"
                    disabled={pushState.isBusy}
                    onClick={pushState.enableNotifications}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0F6B54] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0C5744] disabled:opacity-60 dark:bg-[#2BB68E] dark:text-[#0B0E0D] dark:hover:bg-[#249E7B] whitespace-nowrap"
                  >
                    Enable Push Alerts
                  </button>
                )}
                <PWAInstallButton compact />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'solat' && (
          <SolatView
            schedule={schedule}
            city={settings.city}
            method={settings.method}
            timeZone={settings.timeZone}
            enabledPrayers={settings.enabledPrayers}
            onTogglePrayerAlert={togglePrayerAlert}
            onSelectCity={handleSelectCity}
            onDetectGPS={handleDetectGPS}
            gpsLoading={gpsLoading}
            savedDoaIds={savedDoaIds}
            onToggleSaveDoa={toggleSaveDoa}
            onOpenDoa={(doa) => setActiveDoa(doa)}
          />
        )}

        {activeTab === 'saved' && (
          <SavedView
            savedQuoteIds={savedQuoteIds}
            savedDoaIds={savedDoaIds}
            onRemoveQuote={toggleSaveQuote}
            onRemoveDoa={toggleSaveDoa}
            onOpenDoa={(doa) => setActiveDoa(doa)}
            onOpenLockScreenForQuote={(quote) => setLockScreenQuote(quote)}
            onGoToToday={() => setActiveTab('today')}
          />
        )}

        {activeTab === 'settings' && (
          <SettingsView
            theme={theme}
            onChangeTheme={setTheme}
            settings={settings}
            onUpdateSettings={updateSettings}
            onSelectCity={handleSelectCity}
            onDetectGPS={handleDetectGPS}
            gpsLoading={gpsLoading}
            pushState={pushState}
          />
        )}
      </main>

      {/* Mobile Fixed Bottom Navigation Bar (Thumb Zone) */}
      <nav
        aria-label="Mobile bottom navigation"
        className="fixed right-0 bottom-0 left-0 z-40 border-t border-[#E7E7E2] bg-[#F7F7F5]/95 backdrop-blur-md pb-safe dark:border-[#1E2522] dark:bg-[#0B0E0D]/95 md:hidden"
      >
        <div className="grid h-16 grid-cols-4 items-center">
          {navItems.map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setActiveTab(id)}
                className={`flex min-h-[48px] flex-col items-center justify-center gap-1 transition-colors ${
                  active
                    ? 'text-[#0F6B54] dark:text-[#2BB68E]'
                    : 'text-[#636864] dark:text-[#9BA39E]'
                }`}
              >
                <Icon className="h-5 w-5" strokeWidth={active ? 2.25 : 1.75} />
                <span className="text-[11px] font-medium tracking-tight">{label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Modals & Offline Indicator */}
      {lockScreenQuote && (
        <LockScreenSheet
          quote={lockScreenQuote}
          hijriDate={hijriDate}
          isDark={isDark}
          onClose={() => setLockScreenQuote(null)}
          onSendTestQuotePush={() => pushState.sendTestNotification('quote')}
          isPushBusy={pushState.isBusy}
        />
      )}

      {activeDoa && (
        <DoaDetailModal
          doa={activeDoa}
          isSaved={savedDoaIds.includes(activeDoa.id)}
          onToggleSave={toggleSaveDoa}
          onClose={() => setActiveDoa(null)}
        />
      )}

      <OfflineIndicator />
    </div>
  );
}
