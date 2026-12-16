import React, { useState } from 'react';
import { Bookmark, Check, Copy, X } from 'lucide-react';
import type { DoaItem } from '../data/islamicContent';
import { PRAYER_LABELS } from '../lib/prayerTimes';

interface DoaDetailModalProps {
  doa: DoaItem;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onClose: () => void;
}

export const DoaDetailModal: React.FC<DoaDetailModalProps> = ({
  doa,
  isSaved,
  onToggleSave,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    const text = `${doa.title}\n\n${doa.arabic}\n\n${doa.transliteration}\n\n"${doa.translation}"\n— ${doa.reference}`;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="doa-modal-title"
    >
      <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-t-3xl border border-[#E7E7E2] bg-white p-6 shadow-2xl dark:border-[#222926] dark:bg-[#131816] sm:rounded-2xl">
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#D8DAD5] dark:bg-[#2A332F] sm:hidden" />

        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#636864] dark:text-[#9BA39E]">
              <span className="font-medium text-[#0F6B54] dark:text-[#2BB68E]">
                {doa.prayer ? `${PRAYER_LABELS[doa.prayer].name} Solat` : doa.category}
              </span>
              <span aria-hidden="true">·</span>
              <span>{doa.whenToRecite}</span>
            </div>
            <h2
              id="doa-modal-title"
              className="mt-1.5 font-display text-2xl font-medium text-[#161817] dark:text-[#F2F4F2]"
            >
              {doa.title}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close doa details"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#636864] hover:bg-[#F0F1EE] dark:text-[#9BA39E] dark:hover:bg-[#1D2421]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-6 rounded-2xl bg-[#F7F7F5] p-5 dark:bg-[#0E1311]">
          <p className="font-arabic text-right text-2xl leading-[2.1] text-[#161817] dark:text-[#F2F4F2]">
            {doa.arabic}
          </p>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <p className="text-xs font-medium text-[#636864] dark:text-[#9BA39E]">
              Transliteration
            </p>
            <p className="mt-1 text-sm italic leading-relaxed text-[#2F3431] dark:text-[#CED4D0]">
              {doa.transliteration}
            </p>
          </div>

          <div className="border-t border-[#E7E7E2] pt-4 dark:border-[#222926]">
            <p className="text-xs font-medium text-[#636864] dark:text-[#9BA39E]">Meaning</p>
            <p className="mt-1 text-base leading-relaxed text-[#161817] dark:text-[#F2F4F2]">
              “{doa.translation}”
            </p>
            <p className="mt-2 text-xs text-[#636864] dark:text-[#9BA39E]">{doa.reference}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3">
          <button
            type="button"
            onClick={() => onToggleSave(doa.id)}
            className={`flex min-h-[46px] flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-medium transition-colors whitespace-nowrap ${
              isSaved
                ? 'bg-[#0F6B54] text-white dark:bg-[#2BB68E] dark:text-[#0B0E0D]'
                : 'border border-[#D8DAD5] bg-white text-[#161817] hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27]'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
            <span>{isSaved ? 'Saved Doa' : 'Save Doa'}</span>
          </button>

          <button
            type="button"
            onClick={handleCopy}
            className="flex min-h-[46px] items-center justify-center gap-2 rounded-xl border border-[#D8DAD5] bg-white px-4 py-2.5 text-sm font-medium text-[#161817] transition-colors hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27] whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="h-4 w-4 text-[#0F6B54] dark:text-[#2BB68E]" /> : <Copy className="h-4 w-4" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
