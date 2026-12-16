import React, { useState } from 'react';
import { BellRing, Check, Download, Lock, Smartphone, X } from 'lucide-react';
import type { IslamicQuote } from '../data/islamicContent';
import { generateLockScreenWallpaper } from '../lib/lockScreenCard';

interface LockScreenSheetProps {
  quote: IslamicQuote;
  hijriDate: string;
  isDark: boolean;
  onClose: () => void;
  onSendTestQuotePush: () => Promise<boolean>;
  isPushBusy: boolean;
}

export const LockScreenSheet: React.FC<LockScreenSheetProps> = ({
  quote,
  hijriDate,
  isDark,
  onClose,
  onSendTestQuotePush,
  isPushBusy,
}) => {
  const [wallpaperTheme, setWallpaperTheme] = useState<'dark' | 'light'>(isDark ? 'dark' : 'light');
  const [downloading, setDownloading] = useState(false);
  const [downloaded, setDownloaded] = useState(false);

  const handleDownloadWallpaper = async () => {
    setDownloading(true);
    try {
      const dataUrl = await generateLockScreenWallpaper(quote, wallpaperTheme, hijriDate);
      if (!dataUrl) return;
      const a = document.createElement('a');
      a.href = dataUrl;
      a.download = `sakinah-lockscreen-${quote.id}-${wallpaperTheme}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setDownloaded(true);
      setTimeout(() => setDownloaded(false), 3000);
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lockscreen-sheet-title"
    >
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl border border-[#E7E7E2] bg-white p-6 shadow-2xl dark:border-[#222926] dark:bg-[#131816] sm:rounded-2xl">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#D8DAD5] dark:bg-[#2A332F] sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <h2
              id="lockscreen-sheet-title"
              className="font-display text-xl font-medium text-[#161817] dark:text-[#F2F4F2]"
            >
              iOS Lock Screen Display
            </h2>
            <p className="mt-1 text-sm text-[#636864] dark:text-[#9BA39E]">
              See today’s quote on your locked iPhone via daily push or wallpaper.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lock screen sheet"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#636864] hover:bg-[#F0F1EE] dark:text-[#9BA39E] dark:hover:bg-[#1D2421]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Mock iPhone Lock Screen Notification & Wallpaper Preview */}
        <div
          className={`mt-5 rounded-3xl border p-5 transition-colors ${
            wallpaperTheme === 'dark'
              ? 'border-[#222926] bg-gradient-to-b from-[#0B0E0D] via-[#101916] to-[#080B0A] text-[#F2F4F2]'
              : 'border-[#DCE2DD] bg-gradient-to-b from-[#F7F7F5] via-[#EEF3F0] to-[#E6EDE9] text-[#161817]'
          }`}
        >
          <div className="flex items-center justify-center gap-1.5 text-xs opacity-70">
            <Lock className="h-3.5 w-3.5" />
            <span>{hijriDate || 'Today'}</span>
          </div>
          <div className="mt-1 text-center font-sans text-4xl font-semibold tracking-tight tabular-nums">
            7:00
          </div>

          {/* Lock Screen Notification Banner Preview */}
          <div
            className={`mt-4 rounded-2xl border p-3.5 text-left backdrop-blur-md ${
              wallpaperTheme === 'dark'
                ? 'border-white/10 bg-white/10'
                : 'border-black/5 bg-white/80'
            }`}
          >
            <div className="flex items-center justify-between text-xs opacity-75">
              <span className="font-semibold">Daily Sakinah · {quote.theme}</span>
              <span>now</span>
            </div>
            <p className="mt-1 line-clamp-3 text-xs leading-relaxed">
              “{quote.english}” — {quote.source}
            </p>
          </div>

          {/* Wallpaper Quote Preview */}
          <div className="mt-6 px-2 text-center">
            {quote.arabic && (
              <p className="font-arabic text-lg leading-loose opacity-95">{quote.arabic}</p>
            )}
            <p className="mt-2 font-display text-base leading-relaxed">“{quote.english}”</p>
            <p className="mt-2 text-xs opacity-70">{quote.source}</p>
          </div>
        </div>

        {/* Theme Switch for Wallpaper */}
        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="text-xs font-medium text-[#636864] dark:text-[#9BA39E]">
            Wallpaper appearance
          </span>
          <div className="flex items-center gap-1 rounded-xl bg-[#F0F1EE] p-1 dark:bg-[#1A211E]">
            <button
              type="button"
              onClick={() => setWallpaperTheme('light')}
              className={`min-h-[36px] rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                wallpaperTheme === 'light'
                  ? 'bg-white text-[#161817] shadow-xs dark:bg-[#262F2B] dark:text-[#F2F4F2]'
                  : 'text-[#636864] dark:text-[#9BA39E]'
              }`}
            >
              Light
            </button>
            <button
              type="button"
              onClick={() => setWallpaperTheme('dark')}
              className={`min-h-[36px] rounded-lg px-3 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                wallpaperTheme === 'dark'
                  ? 'bg-white text-[#161817] shadow-xs dark:bg-[#262F2B] dark:text-[#F2F4F2]'
                  : 'text-[#636864] dark:text-[#9BA39E]'
              }`}
            >
              Dark
            </button>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            disabled={downloading}
            onClick={handleDownloadWallpaper}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#0F6B54] px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0C5744] disabled:opacity-60 dark:bg-[#2BB68E] dark:text-[#0B0E0D] dark:hover:bg-[#249E7B] whitespace-nowrap"
          >
            {downloaded ? <Check className="h-4 w-4" /> : <Download className="h-4 w-4" />}
            <span>{downloaded ? 'Saved PNG' : downloading ? 'Preparing...' : 'Save Wallpaper'}</span>
          </button>

          <button
            type="button"
            disabled={isPushBusy}
            onClick={onSendTestQuotePush}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#D8DAD5] bg-white px-4 py-2.5 text-sm font-medium text-[#161817] transition-colors hover:bg-[#F0F1EE] disabled:opacity-60 dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27] whitespace-nowrap"
          >
            <BellRing className="h-4 w-4 text-[#0F6B54] dark:text-[#2BB68E]" />
            <span>{isPushBusy ? 'Sending...' : 'Test Push Alert'}</span>
          </button>
        </div>

        <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-[#636864] dark:text-[#9BA39E]">
          <Smartphone className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            Tip: After saving the wallpaper image to Photos, you can also set it in iOS Lock Screen
            or enable daily scheduled Web Push in Settings.
          </span>
        </p>
      </div>
    </div>
  );
};
