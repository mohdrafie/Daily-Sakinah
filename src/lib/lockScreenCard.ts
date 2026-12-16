import type { IslamicQuote } from '../data/islamicContent';

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function generateLockScreenWallpaper(
  quote: IslamicQuote,
  mode: 'dark' | 'light',
  hijriDate: string
): Promise<string> {
  const width = 1170;
  const height = 2532;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';

  if (document.fonts?.ready) {
    await document.fonts.ready;
  }

  // Background gradient
  const grad = ctx.createLinearGradient(0, 0, 0, height);
  if (mode === 'dark') {
    grad.addColorStop(0, '#0B0E0D');
    grad.addColorStop(0.55, '#101916');
    grad.addColorStop(1, '#080B0A');
  } else {
    grad.addColorStop(0, '#F7F7F5');
    grad.addColorStop(0.55, '#EEF3F0');
    grad.addColorStop(1, '#E6EDE9');
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle geometric 8-point frame watermark at bottom-center (clear of iOS clock at top 32%)
  ctx.save();
  ctx.translate(width / 2, height * 0.57);
  ctx.strokeStyle = mode === 'dark' ? 'rgba(43, 182, 142, 0.12)' : 'rgba(15, 107, 84, 0.10)';
  ctx.lineWidth = 3;
  ctx.strokeRect(-380, -380, 760, 760);
  ctx.rotate(Math.PI / 4);
  ctx.strokeRect(-380, -380, 760, 760);
  ctx.restore();

  const textPrimary = mode === 'dark' ? '#F2F4F2' : '#161817';
  const textSecondary = mode === 'dark' ? '#9BA39E' : '#5B625D';
  const accent = mode === 'dark' ? '#2BB68E' : '#0F6B54';

  // Keep top ~34% clear for iPhone Lock Screen clock & widgets
  let cursorY = 1040;

  // Hijri & Theme header
  ctx.fillStyle = accent;
  ctx.font = '600 32px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(
    hijriDate ? `${hijriDate}  ·  ${quote.theme}` : quote.theme,
    width / 2,
    cursorY
  );
  cursorY += 105;

  // Optional Arabic line
  if (quote.arabic) {
    ctx.fillStyle = textPrimary;
    ctx.font = '400 54px "Amiri", serif';
    const arabicLines = wrapText(ctx, quote.arabic, 920);
    for (const line of arabicLines) {
      ctx.fillText(line, width / 2, cursorY);
      cursorY += 86;
    }
    cursorY += 44;
  }

  // English Quote
  ctx.fillStyle = textPrimary;
  ctx.font = '400 58px "Fraunces", Georgia, serif';
  const quoteLines = wrapText(ctx, `“${quote.english}”`, 900);
  for (const line of quoteLines) {
    ctx.fillText(line, width / 2, cursorY);
    cursorY += 84;
  }

  cursorY += 46;
  ctx.fillStyle = textSecondary;
  ctx.font = '500 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(quote.source, width / 2, cursorY);

  // Subtle footer wordmark clear of bottom flashlight/camera buttons
  ctx.fillStyle = textSecondary;
  ctx.font = '500 28px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Daily Sakinah', width / 2, height - 210);

  return canvas.toDataURL('image/png');
}
