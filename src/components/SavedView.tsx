import React, { useState } from 'react';
import { Bookmark, BookOpen, Check, Copy, Search, Smartphone, Trash2 } from 'lucide-react';
import {
  DAILY_QUOTES,
  DOA_COLLECTION,
  type DoaItem,
  type IslamicQuote,
} from '../data/islamicContent';

interface SavedViewProps {
  savedQuoteIds: string[];
  savedDoaIds: string[];
  onRemoveQuote: (id: string) => void;
  onRemoveDoa: (id: string) => void;
  onOpenDoa: (doa: DoaItem) => void;
  onOpenLockScreenForQuote: (quote: IslamicQuote) => void;
  onGoToToday: () => void;
}

export const SavedView: React.FC<SavedViewProps> = ({
  savedQuoteIds,
  savedDoaIds,
  onRemoveQuote,
  onRemoveDoa,
  onOpenDoa,
  onOpenLockScreenForQuote,
  onGoToToday,
}) => {
  const [filter, setFilter] = useState<'all' | 'quotes' | 'doa'>('all');
  const [query, setQuery] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const savedQuotes = DAILY_QUOTES.filter((q) => savedQuoteIds.includes(q.id));
  const savedDoas = DOA_COLLECTION.filter((d) => savedDoaIds.includes(d.id));

  const qLower = query.trim().toLowerCase();
  const visibleQuotes =
    filter === 'doa'
      ? []
      : savedQuotes.filter(
          (q) =>
            !qLower ||
            q.english.toLowerCase().includes(qLower) ||
            q.source.toLowerCase().includes(qLower) ||
            q.theme.toLowerCase().includes(qLower)
        );

  const visibleDoas =
    filter === 'quotes'
      ? []
      : savedDoas.filter(
          (d) =>
            !qLower ||
            d.title.toLowerCase().includes(qLower) ||
            d.translation.toLowerCase().includes(qLower) ||
            d.reference.toLowerCase().includes(qLower)
        );

  const totalCount = savedQuotes.length + savedDoas.length;

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Clipboard blocked
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-medium text-[#161817] dark:text-[#F2F4F2]">
            Saved Collection
          </h1>
          <p className="mt-1 text-sm text-[#636864] dark:text-[#9BA39E]">
            {savedQuotes.length} quotes · {savedDoas.length} doa saved offline on this device
          </p>
        </div>

        <div className="flex items-center gap-1 self-start rounded-xl bg-[#EAECE8] p-1 dark:bg-[#181F1C]">
          {(['all', 'quotes', 'doa'] as const).map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setFilter(tab)}
              className={`min-h-[40px] rounded-lg px-4 text-sm font-medium capitalize transition-colors whitespace-nowrap shrink-0 ${
                filter === tab
                  ? 'bg-white text-[#161817] shadow-xs dark:bg-[#262F2B] dark:text-[#F2F4F2]'
                  : 'text-[#636864] hover:text-[#161817] dark:text-[#9BA39E] dark:hover:text-[#F2F4F2]'
              }`}
            >
              {tab === 'all' ? `All (${totalCount})` : tab === 'quotes' ? `Quotes (${savedQuotes.length})` : `Doa (${savedDoas.length})`}
            </button>
          ))}
        </div>
      </div>

      {totalCount > 0 && (
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[#636864] dark:text-[#9BA39E]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search saved quotes or doa..."
            className="min-h-[44px] w-full rounded-xl border border-[#D8DAD5] bg-white pr-4 pl-10 text-sm text-[#161817] placeholder:text-[#848A85] focus:border-[#0F6B54] focus:outline-none dark:border-[#262D2A] dark:bg-[#131816] dark:text-[#F2F4F2] dark:placeholder:text-[#6D7570] dark:focus:border-[#2BB68E]"
          />
        </div>
      )}

      {totalCount === 0 ? (
        <div className="rounded-3xl border border-[#E7E7E2] bg-white px-6 py-14 text-center dark:border-[#222926] dark:bg-[#131816]">
          <Bookmark className="mx-auto h-8 w-8 text-[#0F6B54] dark:text-[#2BB68E]" />
          <h2 className="mt-4 font-display text-xl font-medium text-[#161817] dark:text-[#F2F4F2]">
            Your saved library is empty
          </h2>
          <p className="mx-auto mt-2 max-w-sm text-sm text-[#636864] dark:text-[#9BA39E]">
            Tap Save on any daily Islamic quote or solat doa to keep it ready here anytime—even offline.
          </p>
          <button
            type="button"
            onClick={onGoToToday}
            className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#0F6B54] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0C5744] dark:bg-[#2BB68E] dark:text-[#0B0E0D] dark:hover:bg-[#249E7B]"
          >
            Browse Today’s Quote
          </button>
        </div>
      ) : visibleQuotes.length === 0 && visibleDoas.length === 0 ? (
        <div className="rounded-3xl border border-[#E7E7E2] bg-white px-6 py-12 text-center dark:border-[#222926] dark:bg-[#131816]">
          <p className="text-sm text-[#636864] dark:text-[#9BA39E]">
            No saved items match “{query}”.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {visibleQuotes.map((quote) => (
            <article
              key={quote.id}
              className="flex flex-col justify-between rounded-3xl border border-[#E7E7E2] bg-white p-6 dark:border-[#222926] dark:bg-[#131816]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#636864] dark:text-[#9BA39E]">
                  <span className="font-medium text-[#0F6B54] dark:text-[#2BB68E]">
                    Quote · {quote.theme}
                  </span>
                  <span>{quote.source}</span>
                </div>

                {quote.arabic && (
                  <p className="mt-3 font-arabic text-right text-xl leading-[2] text-[#161817] dark:text-[#F2F4F2]">
                    {quote.arabic}
                  </p>
                )}

                <p className="mt-3 font-display text-lg leading-snug text-[#161817] dark:text-[#F2F4F2]">
                  “{quote.english}”
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#ECEEE9] pt-4 dark:border-[#1E2522]">
                <button
                  type="button"
                  onClick={() => onOpenLockScreenForQuote(quote)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D8DAD5] bg-white px-3.5 py-2 text-xs font-medium text-[#161817] hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27] whitespace-nowrap"
                >
                  <Smartphone className="h-3.5 w-3.5 text-[#0F6B54] dark:text-[#2BB68E]" />
                  <span>Lock Screen</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      quote.id,
                      `${quote.arabic ? quote.arabic + '\n\n' : ''}"${quote.english}"\n— ${quote.source}`
                    )
                  }
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D8DAD5] bg-white px-3.5 py-2 text-xs font-medium text-[#161817] hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27] whitespace-nowrap"
                >
                  {copiedId === quote.id ? (
                    <Check className="h-3.5 w-3.5 text-[#0F6B54] dark:text-[#2BB68E]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedId === quote.id ? 'Copied' : 'Copy'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onRemoveQuote(quote.id)}
                  aria-label="Remove saved quote"
                  className="ml-auto inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#636864] hover:bg-red-50 hover:text-red-600 dark:text-[#9BA39E] dark:hover:bg-red-950/30 dark:hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}

          {visibleDoas.map((doa) => (
            <article
              key={doa.id}
              className="flex flex-col justify-between rounded-3xl border border-[#E7E7E2] bg-white p-6 dark:border-[#222926] dark:bg-[#131816]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 text-xs text-[#636864] dark:text-[#9BA39E]">
                  <span className="font-medium text-[#0F6B54] dark:text-[#2BB68E]">
                    Doa · {doa.prayer ? `${doa.prayer.charAt(0).toUpperCase() + doa.prayer.slice(1)}` : doa.category}
                  </span>
                  <span>{doa.reference.split('·')[0].trim()}</span>
                </div>

                <h3 className="mt-1.5 text-base font-semibold text-[#161817] dark:text-[#F2F4F2]">
                  {doa.title}
                </h3>

                <p className="mt-3 font-arabic text-right text-xl leading-[2] text-[#161817] dark:text-[#F2F4F2]">
                  {doa.arabic}
                </p>

                <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#434945] dark:text-[#B4BCB7]">
                  “{doa.translation}”
                </p>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[#ECEEE9] pt-4 dark:border-[#1E2522]">
                <button
                  type="button"
                  onClick={() => onOpenDoa(doa)}
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D8DAD5] bg-white px-3.5 py-2 text-xs font-medium text-[#161817] hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27] whitespace-nowrap"
                >
                  <BookOpen className="h-3.5 w-3.5 text-[#0F6B54] dark:text-[#2BB68E]" />
                  <span>Read Full</span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    handleCopy(
                      doa.id,
                      `${doa.title}\n\n${doa.arabic}\n\n${doa.transliteration}\n\n"${doa.translation}"\n— ${doa.reference}`
                    )
                  }
                  className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[#D8DAD5] bg-white px-3.5 py-2 text-xs font-medium text-[#161817] hover:bg-[#F0F1EE] dark:border-[#262D2A] dark:bg-[#19201D] dark:text-[#F2F4F2] dark:hover:bg-[#222B27] whitespace-nowrap"
                >
                  {copiedId === doa.id ? (
                    <Check className="h-3.5 w-3.5 text-[#0F6B54] dark:text-[#2BB68E]" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  <span>{copiedId === doa.id ? 'Copied' : 'Copy'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onRemoveDoa(doa.id)}
                  aria-label="Remove saved doa"
                  className="ml-auto inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#636864] hover:bg-red-50 hover:text-red-600 dark:text-[#9BA39E] dark:hover:bg-red-950/30 dark:hover:text-red-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
};
