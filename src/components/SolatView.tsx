import React, { useState } from 'react';
import { Bell, BellOff, Bookmark, BookOpen, Compass, MapPin } from 'lucide-react';
import {
  DOA_COLLECTION,
  getDoaForPrayer,
  type DoaItem,
  type PrayerKey,
} from '../data/islamicContent';
import {
  CALCULATION_METHOD_LABELS,
  CITY_PRESETS,
  formatTimeInZone,
  type CalculationMethodId,
  type CityPreset,
  type DailySchedule,
} from '../lib/prayerTimes';

interface SolatViewProps {
  schedule: DailySchedule;
  city: string;
  method: CalculationMethodId;
  timeZone: string;
  enabledPrayers: Record<PrayerKey, boolean>;
  onTogglePrayerAlert: (prayer: PrayerKey) => void;
  onSelectCity: (preset: CityPreset) => void;
  onDetectGPS: () => void;
  gpsLoading: boolean;
  savedDoaIds: string[];
  onToggleSaveDoa: (id: string) => void;
  onOpenDoa: (doa: DoaItem) => void;
}

const DOA_CATEGORIES: Array<'All' | DoaItem['category']> = [
  'All',
  'Solat',
  'Morning & Evening',
  'Ease & Relief',
  'Gratitude',
  'Guidance',
  'Protection',
];

export const SolatView: React.FC<SolatViewProps> = ({
  schedule,
  city,
  method,
  timeZone,
  enabledPrayers,
  onTogglePrayerAlert,
  onSelectCity,
  onDetectGPS,
  gpsLoading,
  savedDoaIds,
  onToggleSaveDoa,
  onOpenDoa,
}) => {
  const [subTab, setSubTab] = useState<'schedule' | 'doa'>('schedule');
  const [selectedCategory, setSelectedCategory] = useState<'All' | DoaItem['category']>('All');

  const filteredDoas =
    selectedCategory === 'All'
      ? DOA_COLLECTION
      : DOA_COLLECTION.filter((d) => d.category === selectedCategory);

  return (
    <div className="space-y-6">
      {/* Header & Segmented Switch */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-medium text-[#161817] dark:text-[#F2F4F2]">
            Solat & Suggested Doa
          </h1>
          <p className="mt-1 text-sm text-[#636864] dark:text-[#9BA39E]">
            {city} · {CALCULATION_METHOD_LABELS[method]}
          </p>
        </div>

        <div className="flex items-center gap-1 self-start rounded-xl bg-[#EAECE8] p-1 dark:bg-[#181F1C]">
          <button
            type="button"
            onClick={() => setSubTab('schedule')}
            className={`min-h-[40px] rounded-lg px-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'schedule'
                ? 'bg-white text-[#161817] shadow-xs dark:bg-[#262F2B] dark:text-[#F2F4F2]'
                : 'text-[#636864] hover:text-[#161817] dark:text-[#9BA39E] dark:hover:text-[#F2F4F2]'
            }`}
          >
            Prayer Times
          </button>
          <button
            type="button"
            onClick={() => setSubTab('doa')}
            className={`min-h-[40px] rounded-lg px-4 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              subTab === 'doa'
                ? 'bg-white text-[#161817] shadow-xs dark:bg-[#262F2B] dark:text-[#F2F4F2]'
                : 'text-[#636864] hover:text-[#161817] dark:text-[#9BA39E] dark:hover:text-[#F2F4F2]'
            }`}
          >
            Doa Collection
          </button>
        </div>
      </div>

      {subTab === 'schedule' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* Prayer Schedule List */}
          <div className="rounded-3xl border border-[#E7E7E2] bg-white p-2 sm:p-3 dark:border-[#222926] dark:bg-[#131816] lg:col-span-8">
            <div className="divide-y divide-[#ECEEE9] dark:divide-[#1E2522]">
              {schedule.entries.map((entry) => {
                const isNext = schedule.nextPrayer === entry.key;
                const pairedDoa = getDoaForPrayer(entry.key);
                const alertEnabled = enabledPrayers[entry.key];

                return (
                  <div
                    key={entry.key}
                    className={`flex flex-col justify-between gap-3 rounded-2xl p-4 transition-colors sm:flex-row sm:items-center ${
                      isNext ? 'bg-[#0F6B54]/[0.06] dark:bg-[#2BB68E]/[0.09]' : ''
                    }`}
                  >
                    <div className="flex items-center justify-between gap-4 sm:justify-start">
                      <div className="min-w-[110px]">
                        <div className="flex items-center gap-2">
                          <span
                            className={`text-base font-semibold ${
                              isNext
                                ? 'text-[#0F6B54] dark:text-[#2BB68E]'
                                : 'text-[#161817] dark:text-[#F2F4F2]'
                            }`}
                          >
                            {entry.name}
                          </span>
                          <span className="font-arabic text-base text-[#636864] dark:text-[#9BA39E]">
                            {entry.arabic}
                          </span>
                        </div>
                        <p className="text-xs text-[#636864] dark:text-[#9BA39E]">
                          {isNext ? 'Upcoming prayer' : entry.subtitle}
                        </p>
                      </div>

                      <div className="text-right sm:hidden">
                        <span className="text-lg font-semibold text-[#161817] tabular-nums dark:text-[#F2F4F2]">
                          {entry.formattedTime}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-3 sm:justify-end">
                      <button
                        type="button"
                        onClick={() => onOpenDoa(pairedDoa)}
                        className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#E7E7E2] bg-white px-3 py-2 text-xs font-medium text-[#161817] transition-colors hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27] whitespace-nowrap shrink-0"
                      >
                        <BookOpen className="h-3.5 w-3.5 text-[#0F6B54] dark:text-[#2BB68E]" />
                        <span className="max-w-[170px] truncate">{pairedDoa.title}</span>
                      </button>

                      <div className="flex items-center gap-3">
                        <span className="hidden text-lg font-semibold text-[#161817] tabular-nums dark:text-[#F2F4F2] sm:inline">
                          {entry.formattedTime}
                        </span>

                        <button
                          type="button"
                          onClick={() => onTogglePrayerAlert(entry.key)}
                          aria-label={`${alertEnabled ? 'Mute' : 'Enable'} ${entry.name} notification`}
                          className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition-colors ${
                            alertEnabled
                              ? 'border-[#0F6B54]/25 bg-[#0F6B54]/10 text-[#0F6B54] dark:border-[#2BB68E]/30 dark:bg-[#2BB68E]/15 dark:text-[#2BB68E]'
                              : 'border-[#E7E7E2] bg-transparent text-[#636864] hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:text-[#9BA39E] dark:hover:bg-[#1D2421]'
                          }`}
                        >
                          {alertEnabled ? <Bell className="h-4 w-4" /> : <BellOff className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Sunrise Reference Row */}
              <div className="flex items-center justify-between px-4 py-3.5 text-sm text-[#636864] dark:text-[#9BA39E]">
                <span>Sunrise (Syuruk)</span>
                <span className="font-medium tabular-nums">
                  {formatTimeInZone(schedule.sunrise, timeZone)}
                </span>
              </div>
            </div>
          </div>

          {/* Location Switcher */}
          <aside className="rounded-3xl border border-[#E7E7E2] bg-white p-6 dark:border-[#222926] dark:bg-[#131816] lg:col-span-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-semibold text-[#161817] dark:text-[#F2F4F2]">
                Prayer Location
              </h2>
              <MapPin className="h-4 w-4 text-[#0F6B54] dark:text-[#2BB68E]" />
            </div>
            <p className="mt-1 text-xs leading-relaxed text-[#636864] dark:text-[#9BA39E]">
              Solat times and notifications automatically adjust to your selected coordinates.
            </p>

            <button
              type="button"
              onClick={onDetectGPS}
              disabled={gpsLoading}
              className="mt-4 flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#0F6B54] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0C5744] disabled:opacity-60 dark:bg-[#2BB68E] dark:text-[#0B0E0D] dark:hover:bg-[#249E7B]"
            >
              <Compass className="h-4 w-4" />
              <span>{gpsLoading ? 'Detecting Location...' : 'Use Current GPS'}</span>
            </button>

            <div className="mt-4">
              <label
                htmlFor="solat-city-select"
                className="block text-xs font-medium text-[#636864] dark:text-[#9BA39E]"
              >
                Or choose a city
              </label>
              <select
                id="solat-city-select"
                value={CITY_PRESETS.find((c) => c.name === city)?.id || ''}
                onChange={(e) => {
                  const found = CITY_PRESETS.find((c) => c.id === e.target.value);
                  if (found) onSelectCity(found);
                }}
                className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#D8DAD5] bg-white px-3 text-sm text-[#161817] focus:border-[#0F6B54] focus:outline-none dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:focus:border-[#2BB68E]"
              >
                {!CITY_PRESETS.some((c) => c.name === city) && (
                  <option value="">{city} (GPS)</option>
                )}
                {CITY_PRESETS.map((preset) => (
                  <option key={preset.id} value={preset.id}>
                    {preset.name}, {preset.country}
                  </option>
                ))}
              </select>
            </div>
          </aside>
        </div>
      ) : (
        /* Doa Library */
        <div className="space-y-5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {DOA_CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`min-h-[40px] rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === category
                    ? 'bg-[#0F6B54] text-white dark:bg-[#2BB68E] dark:text-[#0B0E0D]'
                    : 'border border-[#E7E7E2] bg-white text-[#636864] hover:text-[#161817] dark:border-[#222926] dark:bg-[#131816] dark:text-[#9BA39E] dark:hover:text-[#F2F4F2]'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredDoas.map((doa) => {
              const isSaved = savedDoaIds.includes(doa.id);
              return (
                <article
                  key={doa.id}
                  className="flex flex-col justify-between rounded-3xl border border-[#E7E7E2] bg-white p-6 dark:border-[#222926] dark:bg-[#131816]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 text-xs text-[#636864] dark:text-[#9BA39E]">
                      <span className="font-medium text-[#0F6B54] dark:text-[#2BB68E]">
                        {doa.prayer ? `${doa.prayer.charAt(0).toUpperCase() + doa.prayer.slice(1)} Solat` : doa.category}
                      </span>
                      <span>{doa.reference.split('·')[0].trim()}</span>
                    </div>

                    <h3 className="mt-1.5 text-lg font-semibold text-[#161817] dark:text-[#F2F4F2]">
                      {doa.title}
                    </h3>

                    <p className="mt-3 font-arabic text-right text-xl leading-[2] text-[#161817] dark:text-[#F2F4F2]">
                      {doa.arabic}
                    </p>

                    <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#434945] dark:text-[#B4BCB7]">
                      “{doa.translation}”
                    </p>
                  </div>

                  <div className="mt-5 flex items-center gap-2.5 border-t border-[#ECEEE9] pt-4 dark:border-[#1E2522]">
                    <button
                      type="button"
                      onClick={() => onToggleSaveDoa(doa.id)}
                      className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                        isSaved
                          ? 'bg-[#0F6B54] text-white dark:bg-[#2BB68E] dark:text-[#0B0E0D]'
                          : 'border border-[#D8DAD5] bg-white text-[#161817] hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27]'
                      }`}
                    >
                      <Bookmark className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`} />
                      <span>{isSaved ? 'Saved' : 'Save'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onOpenDoa(doa)}
                      className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D8DAD5] bg-white px-3.5 py-2 text-xs font-medium text-[#161817] transition-colors hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27] whitespace-nowrap shrink-0"
                    >
                      <BookOpen className="h-3.5 w-3.5" />
                      <span>Transliteration & Details</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
