import React, { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({ compact = false }) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={install}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#0F6B54] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#0C5744] dark:bg-[#2BB68E] dark:text-[#0B0E0D] dark:hover:bg-[#249E7B] whitespace-nowrap shrink-0"
      >
        <Download className="h-4 w-4" />
        <span>{compact ? 'Install' : 'Install App'}</span>
      </button>
    );
  }

  // Always offer iOS Add-to-Home-Screen guide on iOS or when requested in Settings
  if (isIOS || !compact) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl border border-[#D8DAD5] bg-white px-4 py-2 text-sm font-medium text-[#161817] transition-colors hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#131816] dark:text-[#F2F4F2] dark:hover:bg-[#1B221F] whitespace-nowrap shrink-0"
        >
          <Share className="h-4 w-4 text-[#0F6B54] dark:text-[#2BB68E]" />
          <span>{isIOS ? 'Add to iPhone' : 'iPhone Setup Guide'}</span>
        </button>

        {showIOSGuide && (
          <div
            className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 p-0 sm:items-center sm:p-4 backdrop-blur-xs"
            role="dialog"
            aria-modal="true"
            aria-labelledby="ios-install-title"
          >
            <div className="w-full max-w-md rounded-t-3xl sm:rounded-2xl border border-[#E7E7E2] bg-white p-6 shadow-2xl dark:border-[#222926] dark:bg-[#131816]">
              <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#D8DAD5] dark:bg-[#2A332F] sm:hidden" />
              <div className="flex items-start justify-between gap-4">
                <div>
                  <h3
                    id="ios-install-title"
                    className="font-display text-xl font-medium text-[#161817] dark:text-[#F2F4F2]"
                  >
                    Install Daily Sakinah on iPhone
                  </h3>
                  <p className="mt-1 text-sm text-[#636864] dark:text-[#9BA39E]">
                    Required for iOS Lock Screen push notifications and offline access.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowIOSGuide(false)}
                  aria-label="Close installation guide"
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#636864] hover:bg-[#F0F1EE] dark:text-[#9BA39E] dark:hover:bg-[#1D2421]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <ol className="mt-5 space-y-4 text-sm text-[#161817] dark:text-[#E5E8E6]">
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0F6B54]/10 text-xs font-semibold text-[#0F6B54] dark:bg-[#2BB68E]/15 dark:text-[#2BB68E]">
                    1
                  </span>
                  <span>
                    Open this page in <strong>Safari</strong> on your iPhone or iPad, then tap the{' '}
                    <strong>Share</strong> button in the bottom toolbar.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0F6B54]/10 text-xs font-semibold text-[#0F6B54] dark:bg-[#2BB68E]/15 dark:text-[#2BB68E]">
                    2
                  </span>
                  <span>
                    Scroll down and select <strong>Add to Home Screen</strong>, then tap{' '}
                    <strong>Add</strong>.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#0F6B54]/10 text-xs font-semibold text-[#0F6B54] dark:bg-[#2BB68E]/15 dark:text-[#2BB68E]">
                    3
                  </span>
                  <span>
                    Launch <strong>Daily Sakinah</strong> from your Home Screen and enable{' '}
                    <strong>Lock Screen Notifications</strong> in Settings.
                  </span>
                </li>
              </ol>

              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="mt-6 flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#0F6B54] py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0C5744] dark:bg-[#2BB68E] dark:text-[#0B0E0D] dark:hover:bg-[#249E7B]"
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};
