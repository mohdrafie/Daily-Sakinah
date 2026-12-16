import { CalculationMethod, Coordinates, Madhab, Prayer, PrayerTimes } from 'adhan';
import type { PrayerKey } from '../data/islamicContent.ts';

export type CalculationMethodId =
  | 'Singapore'
  | 'MuslimWorldLeague'
  | 'UmmAlQura'
  | 'NorthAmerica'
  | 'Egyptian'
  | 'Karachi'
  | 'Dubai'
  | 'Kuwait'
  | 'Qatar';

export type MadhabId = 'shafi' | 'hanafi';

export interface CityPreset {
  id: string;
  name: string;
  country: string;
  lat: number;
  lng: number;
  method: CalculationMethodId;
  timeZone: string;
}

export const CITY_PRESETS: CityPreset[] = [
  { id: 'kl', name: 'Kuala Lumpur', country: 'Malaysia', lat: 3.139, lng: 101.6869, method: 'Singapore', timeZone: 'Asia/Kuala_Lumpur' },
  { id: 'sg', name: 'Singapore', country: 'Singapore', lat: 1.3521, lng: 103.8198, method: 'Singapore', timeZone: 'Asia/Singapore' },
  { id: 'jkt', name: 'Jakarta', country: 'Indonesia', lat: -6.2088, lng: 106.8456, method: 'Singapore', timeZone: 'Asia/Jakarta' },
  { id: 'makkah', name: 'Makkah', country: 'Saudi Arabia', lat: 21.3891, lng: 39.8579, method: 'UmmAlQura', timeZone: 'Asia/Riyadh' },
  { id: 'madinah', name: 'Madinah', country: 'Saudi Arabia', lat: 24.5247, lng: 39.5692, method: 'UmmAlQura', timeZone: 'Asia/Riyadh' },
  { id: 'ldn', name: 'London', country: 'United Kingdom', lat: 51.5072, lng: -0.1276, method: 'MuslimWorldLeague', timeZone: 'Europe/London' },
  { id: 'nyc', name: 'New York', country: 'United States', lat: 40.7128, lng: -74.006, method: 'NorthAmerica', timeZone: 'America/New_York' },
  { id: 'la', name: 'Los Angeles', country: 'United States', lat: 34.0522, lng: -118.2437, method: 'NorthAmerica', timeZone: 'America/Los_Angeles' },
  { id: 'ist', name: 'Istanbul', country: 'Turkey', lat: 41.0082, lng: 28.9784, method: 'MuslimWorldLeague', timeZone: 'Europe/Istanbul' },
  { id: 'cai', name: 'Cairo', country: 'Egypt', lat: 30.0444, lng: 31.2357, method: 'Egyptian', timeZone: 'Africa/Cairo' },
  { id: 'syd', name: 'Sydney', country: 'Australia', lat: -33.8688, lng: 151.2093, method: 'MuslimWorldLeague', timeZone: 'Australia/Sydney' },
];

export const CALCULATION_METHOD_LABELS: Record<CalculationMethodId, string> = {
  Singapore: 'JAKIM / MUIS / Kemenag (20° / 18°)',
  MuslimWorldLeague: 'Muslim World League',
  UmmAlQura: 'Umm al-Qura University, Makkah',
  NorthAmerica: 'ISNA (North America)',
  Egyptian: 'Egyptian General Authority',
  Karachi: 'University of Islamic Sciences, Karachi',
  Dubai: 'Dubai / UAE',
  Kuwait: 'Kuwait',
  Qatar: 'Qatar',
};

export const PRAYER_LABELS: Record<PrayerKey, { name: string; arabic: string; subtitle: string }> = {
  fajr: { name: 'Fajr', arabic: 'الفجر', subtitle: 'Dawn Prayer' },
  dhuhr: { name: 'Dhuhr', arabic: 'الظهر', subtitle: 'Midday Prayer' },
  asr: { name: 'Asr', arabic: 'العصر', subtitle: 'Afternoon Prayer' },
  maghrib: { name: 'Maghrib', arabic: 'المغرب', subtitle: 'Sunset Prayer' },
  isha: { name: 'Isha', arabic: 'العشاء', subtitle: 'Night Prayer' },
};

function resolveParams(methodId: CalculationMethodId, madhabId: MadhabId) {
  let params;
  switch (methodId) {
    case 'Singapore':
      params = CalculationMethod.Singapore();
      break;
    case 'UmmAlQura':
      params = CalculationMethod.UmmAlQura();
      break;
    case 'NorthAmerica':
      params = CalculationMethod.NorthAmerica();
      break;
    case 'Egyptian':
      params = CalculationMethod.Egyptian();
      break;
    case 'Karachi':
      params = CalculationMethod.Karachi();
      break;
    case 'Dubai':
      params = CalculationMethod.Dubai();
      break;
    case 'Kuwait':
      params = CalculationMethod.Kuwait();
      break;
    case 'Qatar':
      params = CalculationMethod.Qatar();
      break;
    case 'MuslimWorldLeague':
    default:
      params = CalculationMethod.MuslimWorldLeague();
      break;
  }
  params.madhab = madhabId === 'hanafi' ? Madhab.Hanafi : Madhab.Shafi;
  return params;
}

export interface ComputedPrayerEntry {
  key: PrayerKey;
  name: string;
  arabic: string;
  subtitle: string;
  time: Date;
  formattedTime: string;
}

export interface DailySchedule {
  fajr: Date;
  sunrise: Date;
  dhuhr: Date;
  asr: Date;
  maghrib: Date;
  isha: Date;
  entries: ComputedPrayerEntry[];
  nextPrayer: PrayerKey;
  nextPrayerTime: Date;
  currentPrayer: PrayerKey | 'none';
}

export function formatTimeInZone(date: Date, timeZone?: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
      timeZone: timeZone || undefined,
    }).format(date);
  } catch {
    return date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
}

export function computeDailySolat(
  lat: number,
  lng: number,
  method: CalculationMethodId,
  madhab: MadhabId,
  now: Date = new Date(),
  timeZone?: string
): DailySchedule {
  const coords = new Coordinates(lat, lng);
  const params = resolveParams(method, madhab);
  const pt = new PrayerTimes(coords, now, params);

  const keys: PrayerKey[] = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const entries: ComputedPrayerEntry[] = keys.map((key) => ({
    key,
    name: PRAYER_LABELS[key].name,
    arabic: PRAYER_LABELS[key].arabic,
    subtitle: PRAYER_LABELS[key].subtitle,
    time: pt[key],
    formattedTime: formatTimeInZone(pt[key], timeZone),
  }));

  let nextPrayerRaw = pt.nextPrayer(now);
  let nextPrayer: PrayerKey = 'fajr';
  let nextPrayerTime: Date = pt.fajr;

  if (nextPrayerRaw === Prayer.Fajr) {
    nextPrayer = 'fajr';
    nextPrayerTime = pt.fajr;
  } else if (nextPrayerRaw === Prayer.Sunrise || nextPrayerRaw === Prayer.Dhuhr) {
    nextPrayer = 'dhuhr';
    nextPrayerTime = pt.dhuhr;
  } else if (nextPrayerRaw === Prayer.Asr) {
    nextPrayer = 'asr';
    nextPrayerTime = pt.asr;
  } else if (nextPrayerRaw === Prayer.Maghrib) {
    nextPrayer = 'maghrib';
    nextPrayerTime = pt.maghrib;
  } else if (nextPrayerRaw === Prayer.Isha) {
    nextPrayer = 'isha';
    nextPrayerTime = pt.isha;
  } else {
    // After Isha: next prayer is tomorrow's Fajr
    const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
    const tomorrowPt = new PrayerTimes(coords, tomorrow, params);
    nextPrayer = 'fajr';
    nextPrayerTime = tomorrowPt.fajr;
  }

  const cur = pt.currentPrayer(now);
  let currentPrayer: PrayerKey | 'none' = 'none';
  if (cur === Prayer.Fajr) currentPrayer = 'fajr';
  else if (cur === Prayer.Dhuhr) currentPrayer = 'dhuhr';
  else if (cur === Prayer.Asr) currentPrayer = 'asr';
  else if (cur === Prayer.Maghrib) currentPrayer = 'maghrib';
  else if (cur === Prayer.Isha) currentPrayer = 'isha';

  return {
    fajr: pt.fajr,
    sunrise: pt.sunrise,
    dhuhr: pt.dhuhr,
    asr: pt.asr,
    maghrib: pt.maghrib,
    isha: pt.isha,
    entries,
    nextPrayer,
    nextPrayerTime,
    currentPrayer,
  };
}

export function formatCountdown(target: Date, now: Date = new Date()): string {
  const diffMs = Math.max(0, target.getTime() - now.getTime());
  const totalMinutes = Math.floor(diffMs / 60000);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours > 0) {
    return `${hours}h ${minutes}m`;
  }
  if (minutes > 0) {
    return `${minutes}m`;
  }
  const seconds = Math.floor(diffMs / 1000);
  return `${seconds}s`;
}

export function getHijriDateString(date: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    return '';
  }
}
