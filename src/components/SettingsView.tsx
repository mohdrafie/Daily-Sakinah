import React from 'react';
import { Bell, BellRing, CheckCircle2, Moon, Smartphone, Sun, Monitor } from 'lucide-react';
import type { PrayerKey } from '../data/islamicContent';
import {
  CALCULATION_METHOD_LABELS,
  CITY_PRESETS,
  PRAYER_LABELS,
  type CalculationMethodId,
  type CityPreset,
  type MadhabId,
} from '../lib/prayerTimes';
import type { NotificationSettings } from '../hooks/usePushNotifications';
import { PWAInstallButton } from './PWAInstallButton';

export type ThemePreference = 'light' | 'dark' | 'system';

interface SettingsViewProps {
  theme: ThemePreference;
  onChangeTheme: (theme: ThemePreference) => void;
  settings: NotificationSettings;
  onUpdateSettings: (partial: Partial<NotificationSettings>) => void;
  onSelectCity: (preset: CityPreset) => void;
  onDetectGPS: () => void;
  gpsLoading: boolean;
  pushState: {
    permission: NotificationPermission;
    isSubscribed: boolean;
    isBusy: boolean;
    feedback: { kind: 'success' | 'info' | 'error'; message: string } | null;
    enableNotifications: () => Promise<boolean>;
    disableNotifications: () => Promise<void>;
    sendTestNotification: (type: 'quote' | 'solat', prayer?: PrayerKey) => Promise<boolean>;
  };
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  theme,
  onChangeTheme,
  settings,
  onUpdateSettings,
  onSelectCity,
  onDetectGPS,
  gpsLoading,
  pushState,
}) => {
  const prayerKeys: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

  const togglePrayer = (key: PrayerKey) => {
    onUpdateSettings({
      enabledPrayers: {
        ...settings.enabledPrayers,
        [key]: !settings.enabledPrayers[key],
      },
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-medium text-[#161817] dark:text-[#F2F4F2]">
          Settings
        </h1>
        <p className="mt-1 text-sm text-[#636864] dark:text-[#9BA39E]">
          Configure dark mode, iOS lock screen notifications, and prayer calculation.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2 lg:items-start">
        {/* Left Column: Notifications & iPhone Setup */}
        <section className="space-y-6">
          <div className="rounded-3xl border border-[#E7E7E2] bg-white p-6 dark:border-[#222926] dark:bg-[#131816]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-[#161817] dark:text-[#F2F4F2]">
                  Lock Screen Push Notifications
                </h2>
                <p className="mt-1 text-sm text-[#636864] dark:text-[#9BA39E]">
                  Receive daily Islamic quotes and solat reminders with suggested doa directly on your locked screen.
                </p>
              </div>
              <Bell className="h-5 w-5 shrink-0 text-[#0F6B54] dark:text-[#2BB68E]" />
            </div>

            {pushState.feedback && (
              <div
                role="status"
                className={`mt-4 rounded-xl border px-4 py-3 text-xs leading-relaxed ${
                  pushState.feedback.kind === 'error'
                    ? 'border-red-200 bg-red-50 text-red-800 dark:border-red-900/50 dark:bg-red-950/30 dark:text-red-300'
                    : pushState.feedback.kind === 'success'
                      ? 'border-[#0F6B54]/25 bg-[#0F6B54]/10 text-[#0F6B54] dark:border-[#2BB68E]/30 dark:bg-[#2BB68E]/15 dark:text-[#2BB68E]'
                      : 'border-[#D8DAD5] bg-[#F7F7F5] text-[#434945] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#CED4D0]'
                }`}
              >
                {pushState.feedback.message}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {pushState.isSubscribed ? (
                <button
                  type="button"
                  disabled={pushState.isBusy}
                  onClick={pushState.disableNotifications}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[#D8DAD5] bg-white px-4 py-2 text-sm font-medium text-[#161817] hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27]"
                >
                  <CheckCircle2 className="h-4 w-4 text-[#0F6B54] dark:text-[#2BB68E]" />
                  <span>Push Active · Pause Alerts</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={pushState.isBusy}
                  onClick={pushState.enableNotifications}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#0F6B54] px-4 py-2 text-sm font-medium text-white hover:bg-[#0C5744] disabled:opacity-60 dark:bg-[#2BB68E] dark:text-[#0B0E0D] dark:hover:bg-[#249E7B]"
                >
                  <BellRing className="h-4 w-4" />
                  <span>{pushState.isBusy ? 'Enabling...' : 'Enable Lock Screen Push'}</span>
                </button>
              )}

              <PWAInstallButton />
            </div>

            {/* Daily Quote Push Schedule */}
            <div className="mt-6 space-y-4 border-t border-[#ECEEE9] pt-5 dark:border-[#1E2522]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-sm font-medium text-[#161817] dark:text-[#F2F4F2]">
                    Daily Islamic Quote Alert
                  </p>
                  <p className="text-xs text-[#636864] dark:text-[#9BA39E]">
                    Sent once every morning to your lock screen
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="time"
                    aria-label="Daily quote notification time"
                    value={settings.dailyQuoteTime}
                    onChange={(e) => onUpdateSettings({ dailyQuoteTime: e.target.value })}
                    className="min-h-[40px] rounded-xl border border-[#D8DAD5] bg-white px-2.5 text-xs font-medium text-[#161817] tabular-nums dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2]"
                  />
                  <button
                    type="button"
                    role="switch"
                    aria-checked={settings.dailyQuoteEnabled}
                    aria-label="Toggle daily quote push notification"
                    onClick={() =>
                      onUpdateSettings({ dailyQuoteEnabled: !settings.dailyQuoteEnabled })
                    }
                    className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors ${
                      settings.dailyQuoteEnabled
                        ? 'bg-[#0F6B54] dark:bg-[#2BB68E]'
                        : 'bg-[#D2D5D0] dark:bg-[#2B332F]'
                    }`}
                  >
                    <span
                      className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                        settings.dailyQuoteEnabled ? 'translate-x-6' : 'translate-x-1'
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Per-Solat Push Toggles */}
              <div className="pt-2">
                <p className="text-sm font-medium text-[#161817] dark:text-[#F2F4F2]">
                  Solat Notifications + Suggested Doa
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-5">
                  {prayerKeys.map((key) => {
                    const active = settings.enabledPrayers[key];
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => togglePrayer(key)}
                        className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                          active
                            ? 'border-[#0F6B54]/30 bg-[#0F6B54]/10 text-[#0F6B54] dark:border-[#2BB68E]/35 dark:bg-[#2BB68E]/15 dark:text-[#2BB68E]'
                            : 'border-[#E7E7E2] bg-transparent text-[#636864] dark:border-[#262D2A] dark:text-[#9BA39E]'
                        }`}
                      >
                        {PRAYER_LABELS[key].name}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Instant Test Push Triggers */}
              <div className="flex flex-wrap items-center gap-2 pt-2">
                <button
                  type="button"
                  disabled={pushState.isBusy}
                  onClick={() => pushState.sendTestNotification('quote')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D8DAD5] bg-white px-3.5 py-2 text-xs font-medium text-[#161817] hover:bg-[#F0F1EE] disabled:opacity-60 dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27]"
                >
                  <Smartphone className="h-3.5 w-3.5 text-[#0F6B54] dark:text-[#2BB68E]" />
                  <span>Send Test Quote Push</span>
                </button>
                <button
                  type="button"
                  disabled={pushState.isBusy}
                  onClick={() => pushState.sendTestNotification('solat', 'maghrib')}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D8DAD5] bg-white px-3.5 py-2 text-xs font-medium text-[#161817] hover:bg-[#F0F1EE] disabled:opacity-60 dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27]"
                >
                  <BellRing className="h-3.5 w-3.5 text-[#0F6B54] dark:text-[#2BB68E]" />
                  <span>Send Test Solat + Doa Push</span>
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Right Column: Appearance & Prayer Calculation */}
        <section className="space-y-6">
          <div className="rounded-3xl border border-[#E7E7E2] bg-white p-6 dark:border-[#222926] dark:bg-[#131816]">
            <h2 className="text-base font-semibold text-[#161817] dark:text-[#F2F4F2]">
              Appearance
            </h2>
            <p className="mt-1 text-sm text-[#636864] dark:text-[#9BA39E]">
              Switch between calm daylight and comfortable night dark mode.
            </p>

            <div className="mt-4 grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'light', label: 'Light', Icon: Sun },
                  { id: 'dark', label: 'Dark', Icon: Moon },
                  { id: 'system', label: 'System', Icon: Monitor },
                ] as const
              ).map(({ id, label, Icon }) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => onChangeTheme(id)}
                  className={`flex min-h-[46px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors ${
                    theme === id
                      ? 'border-[#0F6B54] bg-[#0F6B54] text-white dark:border-[#2BB68E] dark:bg-[#2BB68E] dark:text-[#0B0E0D]'
                      : 'border-[#E7E7E2] bg-white text-[#161817] hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27]'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-3xl border border-[#E7E7E2] bg-white p-6 dark:border-[#222926] dark:bg-[#131816]">
            <h2 className="text-base font-semibold text-[#161817] dark:text-[#F2F4F2]">
              Solat Calculation & Region
            </h2>

            <div className="mt-4 space-y-4">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <label
                    htmlFor="settings-city"
                    className="text-xs font-medium text-[#636864] dark:text-[#9BA39E]"
                  >
                    City ({settings.city})
                  </label>
                  <button
                    type="button"
                    onClick={onDetectGPS}
                    disabled={gpsLoading}
                    className="text-xs font-medium text-[#0F6B54] hover:underline dark:text-[#2BB68E]"
                  >
                    {gpsLoading ? 'Detecting...' : 'Detect GPS'}
                  </button>
                </div>
                <select
                  id="settings-city"
                  value={CITY_PRESETS.find((c) => c.name === settings.city)?.id || ''}
                  onChange={(e) => {
                    const preset = CITY_PRESETS.find((c) => c.id === e.target.value);
                    if (preset) onSelectCity(preset);
                  }}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D8DAD5] bg-white px-3 text-sm text-[#161817] focus:border-[#0F6B54] focus:outline-none dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2]"
                >
                  {!CITY_PRESETS.some((c) => c.name === settings.city) && (
                    <option value="">{settings.city} (GPS)</option>
                  )}
                  {CITY_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.name}, {preset.country}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="settings-method"
                  className="block text-xs font-medium text-[#636864] dark:text-[#9BA39E]"
                >
                  Calculation Method
                </label>
                <select
                  id="settings-method"
                  value={settings.method}
                  onChange={(e) =>
                    onUpdateSettings({ method: e.target.value as CalculationMethodId })
                  }
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D8DAD5] bg-white px-3 text-sm text-[#161817] focus:border-[#0F6B54] focus:outline-none dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2]"
                >
                  {(Object.keys(CALCULATION_METHOD_LABELS) as CalculationMethodId[]).map((m) => (
                    <option key={m} value={m}>
                      {CALCULATION_METHOD_LABELS[m]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-medium text-[#636864] dark:text-[#9BA39E]">
                  Asr Juristic Method
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(['shafi', 'hanafi'] as MadhabId[]).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => onUpdateSettings({ madhab: m })}
                      className={`min-h-[44px] rounded-xl border px-3 py-2 text-xs font-medium transition-colors ${
                        settings.madhab === m
                          ? 'border-[#0F6B54] bg-[#0F6B54] text-white dark:border-[#2BB68E] dark:bg-[#2BB68E] dark:text-[#0B0E0D]'
                          : 'border-[#E7E7E2] bg-white text-[#161817] hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27]'
                      }`}
                    >
                      {m === 'shafi' ? 'Standard (Shafi / Maliki / Hanbali)' : 'Hanafi'}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
