import React, { useState } from 'react';
import {
  BellRing,
  Bookmark,
  BookOpen,
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  MapPin,
  Smartphone,
} from 'lucide-react';
import {
  DAILY_QUOTES,
  getDoaForPrayer,
  type DoaItem,
  type IslamicQuote,
  type PrayerKey,
} from '../data/islamicContent';
import { formatCountdown, formatTimeInZone, PRAYER_LABELS, type DailySchedule } from '../lib/prayerTimes';

interface TodayViewProps {
  quote: IslamicQuote;
  quoteOffset: number;
  onChangeQuoteOffset: (delta: number) => void;
  onResetQuoteOffset: () => void;
  hijriDate: string;
  gregorianDate: string;
  isQuoteSaved: boolean;
  onToggleSaveQuote: (id: string) => void;
  onOpenLockScreen: () => void;
  schedule: DailySchedule;
  now: Date;
  city: string;
  timeZone: string;
  savedDoaIds: string[];
  onToggleSaveDoa: (id: string) => void;
  onOpenDoa: (doa: DoaItem) => void;
  onGoToSolat: () => void;
  onSendTestSolatPush: (prayer: PrayerKey) => Promise<boolean>;
  isPushBusy: boolean;
}

export const TodayView: React.FC<TodayViewProps> = ({
  quote,
  quoteOffset,
  onChangeQuoteOffset,
  onResetQuoteOffset,
  hijriDate,
  gregorianDate,
  isQuoteSaved,
  onToggleSaveQuote,
  onOpenLockScreen,
  schedule,
  now,
  city,
  timeZone,
  savedDoaIds,
  onToggleSaveDoa,
  onOpenDoa,
  onGoToSolat,
  onSendTestSolatPush,
  isPushBusy,
}) => {
  const [copiedQuote, setCopiedQuote] = useState(false);

  const nextPrayerInfo = PRAYER_LABELS[schedule.nextPrayer];
  const suggestedDoa = getDoaForPrayer(schedule.nextPrayer);
  const isDoaSaved = savedDoaIds.includes(suggestedDoa.id);

  const handleCopyQuote = async () => {
    const text = `${quote.arabic ? quote.arabic + '\n\n' : ''}"${quote.english}"\n— ${quote.source}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedQuote(true);
      setTimeout(() => setCopiedQuote(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
      {/* Primary Focal Anchor: Daily Islamic Quote */}
      <section
        aria-label="Daily Islamic Quote"
        className="rounded-3xl border border-[#E7E7E2] bg-white p-6 sm:p-8 dark:border-[#222926] dark:bg-[#131816] lg:col-span-7"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#636864] dark:text-[#9BA39E]">
            <span className="font-medium text-[#0F6B54] dark:text-[#2BB68E]">
              {quoteOffset === 0 ? 'Daily Quote' : `Reflection ${DAILY_QUOTES.findIndex((q) => q.id === quote.id) + 1} of ${DAILY_QUOTES.length}`}
            </span>
            <span aria-hidden="true">·</span>
            <span>{hijriDate || gregorianDate}</span>
            <span aria-hidden="true">·</span>
            <span>{quote.theme}</span>
          </div>

          <div className="flex items-center gap-1">
            {quoteOffset !== 0 && (
              <button
                type="button"
                onClick={onResetQuoteOffset}
                className="min-h-[40px] rounded-xl px-2.5 text-xs font-medium text-[#0F6B54] transition-colors hover:bg-[#0F6B54]/10 dark:text-[#2BB68E] dark:hover:bg-[#2BB68E]/15 whitespace-nowrap shrink-0"
              >
                Today
              </button>
            )}
            <button
              type="button"
              onClick={() => onChangeQuoteOffset(-1)}
              aria-label="Previous quote"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#636864] transition-colors hover:bg-[#F0F1EE] hover:text-[#161817] dark:text-[#9BA39E] dark:hover:bg-[#1D2421] dark:hover:text-[#F2F4F2]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => onChangeQuoteOffset(1)}
              aria-label="Next quote"
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-xl text-[#636864] transition-colors hover:bg-[#F0F1EE] hover:text-[#161817] dark:text-[#9BA39E] dark:hover:bg-[#1D2421] dark:hover:text-[#F2F4F2]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-6">
          {quote.arabic && (
            <p className="font-arabic text-right text-2xl leading-[2.1] text-[#161817] dark:text-[#F2F4F2] sm:text-[1.7rem]">
              {quote.arabic}
            </p>
          )}

          <blockquote
            className={`${quote.arabic ? 'mt-5' : ''} font-display text-2xl font-normal leading-snug text-[#161817] dark:text-[#F2F4F2] sm:text-[2rem]`}
            style={{ textWrap: 'balance' }}
          >
            “{quote.english}”
          </blockquote>

          <p className="mt-4 text-sm font-medium text-[#636864] dark:text-[#9BA39E]">
            {quote.source}
          </p>
        </div>

        <div className="mt-6 border-t border-[#E7E7E2] pt-5 dark:border-[#222926]">
          <p className="text-sm leading-relaxed text-[#434945] dark:text-[#B4BCB7]">
            {quote.reflection}
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => onToggleSaveQuote(quote.id)}
              className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                isQuoteSaved
                  ? 'bg-[#0F6B54] text-white dark:bg-[#2BB68E] dark:text-[#0B0E0D]'
                  : 'border border-[#D8DAD5] bg-white text-[#161817] hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27]'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isQuoteSaved ? 'fill-current' : ''}`} />
              <span>{isQuoteSaved ? 'Saved' : 'Save Quote'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenLockScreen}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D8DAD5] bg-white px-4 py-2 text-sm font-medium text-[#161817] transition-colors hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27] whitespace-nowrap shrink-0"
            >
              <Smartphone className="h-4 w-4 text-[#0F6B54] dark:text-[#2BB68E]" />
              <span>Lock Screen Card</span>
            </button>

            <button
              type="button"
              onClick={handleCopyQuote}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D8DAD5] bg-white px-4 py-2 text-sm font-medium text-[#161817] transition-colors hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27] whitespace-nowrap shrink-0"
            >
              {copiedQuote ? (
                <Check className="h-4 w-4 text-[#0F6B54] dark:text-[#2BB68E]" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
              <span>{copiedQuote ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>
      </section>

      {/* Secondary Column: Upcoming Solat & Suggested Doa */}
      <aside className="space-y-5 lg:col-span-5">
        <div className="rounded-3xl border border-[#E7E7E2] bg-white p-6 dark:border-[#222926] dark:bg-[#131816]">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1.5 text-xs text-[#636864] dark:text-[#9BA39E]">
              <MapPin className="h-3.5 w-3.5 text-[#0F6B54] dark:text-[#2BB68E]" />
              <span>{city}</span>
            </div>
            <button
              type="button"
              onClick={onGoToSolat}
              className="min-h-[36px] text-xs font-medium text-[#0F6B54] hover:underline dark:text-[#2BB68E] whitespace-nowrap shrink-0"
            >
              Full Schedule
            </button>
          </div>

          <div className="mt-4 flex items-baseline justify-between gap-4">
            <div>
              <p className="text-xs text-[#636864] dark:text-[#9BA39E]">Next Solat</p>
              <div className="mt-0.5 flex items-baseline gap-2.5">
                <h2 className="font-display text-2xl font-medium text-[#161817] dark:text-[#F2F4F2]">
                  {nextPrayerInfo.name}
                </h2>
                <span className="font-arabic text-lg text-[#636864] dark:text-[#9BA39E]">
                  {nextPrayerInfo.arabic}
                </span>
              </div>
            </div>

            <div className="text-right">
              <p className="text-2xl font-semibold tracking-tight text-[#161817] tabular-nums dark:text-[#F2F4F2]">
                {formatTimeInZone(schedule.nextPrayerTime, timeZone)}
              </p>
              <p className="mt-0.5 text-xs font-medium text-[#0F6B54] tabular-nums dark:text-[#2BB68E]">
                in {formatCountdown(schedule.nextPrayerTime, now)}
              </p>
            </div>
          </div>

          {/* Suggested Doa for Next Solat */}
          <div className="mt-5 border-t border-[#E7E7E2] pt-5 dark:border-[#222926]">
            <div className="flex items-center justify-between gap-2 text-xs text-[#636864] dark:text-[#9BA39E]">
              <span className="font-medium text-[#0F6B54] dark:text-[#2BB68E]">
                Suggested Doa for {nextPrayerInfo.name}
              </span>
              <span>{suggestedDoa.reference.split('·')[0].trim()}</span>
            </div>

            <h3 className="mt-1.5 text-base font-semibold text-[#161817] dark:text-[#F2F4F2]">
              {suggestedDoa.title}
            </h3>

            <p className="mt-3 font-arabic text-right text-xl leading-[2] text-[#161817] dark:text-[#F2F4F2]">
              {suggestedDoa.arabic}
            </p>

            <p className="mt-3 text-sm leading-relaxed text-[#434945] dark:text-[#B4BCB7]">
              “{suggestedDoa.translation}”
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onToggleSaveDoa(suggestedDoa.id)}
                className={`inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isDoaSaved
                    ? 'bg-[#0F6B54] text-white dark:bg-[#2BB68E] dark:text-[#0B0E0D]'
                    : 'border border-[#D8DAD5] bg-white text-[#161817] hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27]'
                }`}
              >
                <Bookmark className={`h-3.5 w-3.5 ${isDoaSaved ? 'fill-current' : ''}`} />
                <span>{isDoaSaved ? 'Saved' : 'Save Doa'}</span>
              </button>

              <button
                type="button"
                onClick={() => onOpenDoa(suggestedDoa)}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D8DAD5] bg-white px-3.5 py-2 text-xs font-medium text-[#161817] transition-colors hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27] whitespace-nowrap shrink-0"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Read Full</span>
              </button>

              <button
                type="button"
                disabled={isPushBusy}
                onClick={() => onSendTestSolatPush(schedule.nextPrayer)}
                className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-[#D8DAD5] bg-white px-3.5 py-2 text-xs font-medium text-[#161817] transition-colors hover:bg-[#F0F1EE] disabled:opacity-60 dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27] whitespace-nowrap shrink-0"
              >
                <BellRing className="h-3.5 w-3.5 text-[#0F6B54] dark:text-[#2BB68E]" />
                <span>Preview Alert</span>
              </button>
            </div>
          </div>
        </div>
      </aside>
    </div>
  );
};
