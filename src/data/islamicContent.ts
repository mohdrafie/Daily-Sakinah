import { QUOTES_PART_1 } from './quotesPart1.ts';
import { QUOTES_PART_2 } from './quotesPart2.ts';
import { QUOTES_PART_3 } from './quotesPart3.ts';

export type PrayerKey = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';

export interface IslamicQuote {
  id: string;
  arabic?: string;
  english: string;
  source: string;
  theme: string;
  reflection: string;
}

export interface DoaItem {
  id: string;
  title: string;
  prayer?: PrayerKey;
  category: 'Solat' | 'Morning & Evening' | 'Ease & Relief' | 'Gratitude' | 'Guidance' | 'Protection';
  arabic: string;
  transliteration: string;
  translation: string;
  reference: string;
  whenToRecite: string;
}

const BASE_QUOTES: IslamicQuote[] = [
  {
    id: 'q-01',
    arabic: 'فَإِنَّ مَعَ الْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ الْعُسْرِ يُسْرًا',
    english: 'For indeed, with hardship comes ease. Indeed, with hardship comes ease.',
    source: 'Quran 94:5–6 · Surah Ash-Sharh',
    theme: 'Hope & Resilience',
    reflection: 'Ease is not merely waiting after hardship ends—Allah places relief alongside every trial.',
  },
  {
    id: 'q-02',
    arabic: 'أَلَا بِذِكْرِ اللَّهِ تَطْمَئِنُّ الْقُلُوبُ',
    english: 'Unquestionably, by the remembrance of Allah do hearts find tranquility.',
    source: 'Quran 13:28 · Surah Ar-Ra‘d',
    theme: 'Inner Peace',
    reflection: 'When the day feels noisy, pause for a quiet moment of dhikr to anchor your heart.',
  },
  {
    id: 'q-03',
    arabic: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
    english: 'Allah does not burden a soul beyond that it can bear.',
    source: 'Quran 2:286 · Surah Al-Baqarah',
    theme: 'Trust in Allah',
    reflection: 'Whatever rests on your shoulders today, you have already been granted the capacity to carry it.',
  },
  {
    id: 'q-04',
    english: 'How wonderful is the affair of the believer, for all of his affairs are good—if ease comes, he is grateful, and if hardship befalls him, he is patient.',
    source: 'Sahih Muslim 2999',
    theme: 'Gratitude & Patience',
    reflection: 'Gratitude in abundance and patience in trial turn every ordinary day into worship.',
  },
  {
    id: 'q-05',
    arabic: 'وَمَن يَتَوَكَّلْ عَلَى اللَّهِ فَهُوَ حَسْبُهُ',
    english: 'And whoever relies upon Allah—then He is sufficient for him.',
    source: 'Quran 65:3 · Surah At-Talaq',
    theme: 'Reliance',
    reflection: 'Do your thoughtful best, then release the outcome to the One who never sleeps.',
  },
  {
    id: 'q-06',
    arabic: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ',
    english: 'If you are grateful, I will surely increase you in favor.',
    source: 'Quran 14:7 · Surah Ibrahim',
    theme: 'Gratitude',
    reflection: 'Count three quiet blessings from this morning before checking your messages.',
  },
  {
    id: 'q-07',
    english: 'The most beloved deeds to Allah are those that are most consistent, even if they are small.',
    source: 'Sahih al-Bukhari 6464',
    theme: 'Consistency',
    reflection: 'A sincere two-minute doa after every solat outweighs an occasional burst of effort.',
  },
  {
    id: 'q-08',
    arabic: 'وَإِذَا سَأَلَكَ عِبَادِي عَنِّي فَإِنِّي قَرِيبٌ',
    english: 'And when My servants ask you concerning Me—indeed I am near. I respond to the invocation of the supplicant when he calls upon Me.',
    source: 'Quran 2:186 · Surah Al-Baqarah',
    theme: 'Closeness & Doa',
    reflection: 'No whisper is too quiet and no need is too small to bring directly to Allah.',
  },
  {
    id: 'q-09',
    english: 'Richness does not lie in an abundance of worldly goods, rather true richness is the richness of the soul.',
    source: 'Sahih al-Bukhari 6446',
    theme: 'Contentment',
    reflection: 'Contentment frees the heart from endless comparison and invites quiet joy.',
  },
  {
    id: 'q-10',
    arabic: 'وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ',
    english: 'And your Lord is going to give you, and you will be satisfied.',
    source: 'Quran 93:5 · Surah Ad-Duha',
    theme: 'Promise & Hope',
    reflection: 'What is delayed in your life is being prepared with wisdom you cannot yet see.',
  },
  {
    id: 'q-11',
    english: 'Be in this world as though you were a stranger or a traveler passing through.',
    source: 'Sahih al-Bukhari 6416',
    theme: 'Mindfulness',
    reflection: 'Travel light today—let go of small irritations and invest in what lasts.',
  },
  {
    id: 'q-12',
    arabic: 'فَاذْكُرُونِي أَذْكُرْكُمْ وَاشْكُرُوا لِي وَلَا تَكْفُرُونِ',
    english: 'So remember Me; I will remember you. And be grateful to Me and do not deny Me.',
    source: 'Quran 2:152 · Surah Al-Baqarah',
    theme: 'Remembrance',
    reflection: 'To be remembered by the Creator of the heavens begins with a single sincere SubhanAllah.',
  },
  {
    id: 'q-13',
    english: 'The strong person is not the one who overcomes others by physical strength, but the one who controls himself while in anger.',
    source: 'Sahih al-Bukhari 6114',
    theme: 'Character',
    reflection: 'Pausing before replying in frustration is a quiet victory of the soul.',
  },
  {
    id: 'q-14',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً',
    english: 'Our Lord, give us in this world that which is good and in the Hereafter that which is good, and protect us from the punishment of the Fire.',
    source: 'Quran 2:201 · Surah Al-Baqarah',
    theme: 'Balance',
    reflection: 'Islam invites us to ask for goodness in both our daily work and our eternal home.',
  },
  {
    id: 'q-15',
    english: 'None of you truly believes until he loves for his brother what he loves for himself.',
    source: 'Sahih al-Bukhari 13',
    theme: 'Compassion',
    reflection: 'Offer a silent doa today for someone else who is hoping for relief.',
  },
  {
    id: 'q-16',
    arabic: 'وَرَحْمَتِي وَسِعَتْ كُلَّ شَيْءٍ',
    english: 'And My mercy encompasses all things.',
    source: 'Quran 7:156 · Surah Al-A‘raf',
    theme: 'Mercy',
    reflection: 'Never despair of returning to Allah—His mercy is wider than any mistake.',
  },
  {
    id: 'q-17',
    english: 'Whoever relieves a believer’s distress of the distressful aspects of this world, Allah will rescue him from a difficulty of the difficulties of the Hereafter.',
    source: 'Sahih Muslim 2699',
    theme: 'Kindness',
    reflection: 'Look for one small burden you can lighten for family, a colleague, or a neighbor today.',
  },
  {
    id: 'q-18',
    arabic: 'قُلْ يَا عِبَادِيَ الَّذِينَ أَسْرَفُوا عَلَىٰ أَنفُسِهِمْ لَا تَقْنَطُوا مِن رَّحْمَةِ اللَّهِ',
    english: 'Say, O My servants who have transgressed against themselves: Do not despair of the mercy of Allah.',
    source: 'Quran 39:53 · Surah Az-Zumar',
    theme: 'Forgiveness',
    reflection: 'Every new solat is a fresh slate—step onto the prayer mat without hesitation.',
  },
  {
    id: 'q-19',
    english: 'Speak good or remain silent.',
    source: 'Sahih al-Bukhari 6018',
    theme: 'Speech & Etiquette',
    reflection: 'Gentle, truthful words bring barakah to our conversations and peace to our homes.',
  },
  {
    id: 'q-20',
    arabic: 'وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ',
    english: 'And He is with you wherever you are.',
    source: 'Quran 57:4 · Surah Al-Hadid',
    theme: 'Presence',
    reflection: 'You never walk into a quiet room or a difficult day alone.',
  },
  {
    id: 'q-21',
    english: 'A gentle word is charity.',
    source: 'Sahih al-Bukhari 2989',
    theme: 'Charity',
    reflection: 'Warmth, patience, and a kind greeting are effortless sadaqah anyone can give.',
  },
  {
    id: 'q-22',
    arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
    english: 'Sufficient for us is Allah, and He is the best Disposer of affairs.',
    source: 'Quran 3:173 · Surah Ali ‘Imran',
    theme: 'Courage',
    reflection: 'Repeat these words when anxiety rises; let certainty replace overthinking.',
  },
  {
    id: 'q-23',
    english: 'Make things easy and do not make them difficult; cheer people up and do not drive them away.',
    source: 'Sahih al-Bukhari 69',
    theme: 'Ease & Gentleness',
    reflection: 'Simplicity and warmth draw hearts closer to goodness.',
  },
  {
    id: 'q-24',
    arabic: 'وَاصْبِرْ فَإِنَّ اللَّهَ لَا يُضِيعُ أَجْرَ الْمُحْسِنِينَ',
    english: 'And be patient, for indeed Allah does not allow to be lost the reward of those who do good.',
    source: 'Quran 11:115 · Surah Hud',
    theme: 'Perseverance',
    reflection: 'Unseen kindness and quiet integrity are never forgotten by Allah.',
  },
  {
    id: 'q-25',
    english: 'He who does not thank people does not thank Allah.',
    source: 'Sunan Abi Dawud 4811',
    theme: 'Gratitude',
    reflection: 'Take ten seconds today to thank someone whose kindness you normally take for granted.',
  },
  {
    id: 'q-26',
    arabic: 'رَبِّ اشْرَحْ لِي صَدْرِي ۝ وَيَسِّرْ لِي أَمْرِي',
    english: 'My Lord, expand for me my chest, and ease for me my task.',
    source: 'Quran 20:25–26 · Surah Taha',
    theme: 'Clarity & Ease',
    reflection: 'Begin challenging work with Prophet Musa’s supplication for calm and clarity.',
  },
  {
    id: 'q-27',
    english: 'Verily, Allah is gentle and loves gentleness in all matters.',
    source: 'Sahih al-Bukhari 6927',
    theme: 'Gentleness',
    reflection: 'Be gentle with yourself today as you strive to grow.',
  },
  {
    id: 'q-28',
    arabic: 'إِنَّ اللَّهَ مَعَ الصَّابِرِينَ',
    english: 'Indeed, Allah is with the patient.',
    source: 'Quran 2:153 · Surah Al-Baqarah',
    theme: 'Patience',
    reflection: 'Patience is not passive waiting; it is holding onto grace while waiting for Allah’s timing.',
  },
  {
    id: 'q-29',
    english: 'The closest a servant comes to his Lord is when he is prostrating, so increase your supplications then.',
    source: 'Sahih Muslim 482',
    theme: 'Prayer & Sujood',
    reflection: 'Keep your deepest prayers for sujood—where the heart speaks without barriers.',
  },
  {
    id: 'q-30',
    arabic: 'وَاسْتَعِينُوا بِالصَّبْرِ وَالصَّلَاةِ',
    english: 'And seek help through patience and prayer.',
    source: 'Quran 2:45 · Surah Al-Baqarah',
    theme: 'Solat',
    reflection: 'Solat is not an interruption to your day—it is what restores your day.',
  },
  {
    id: 'q-31',
    english: 'Take benefit of five before five: your youth before your old age, your health before your sickness, your wealth before your poverty, your free time before your preoccupation, and your life before your death.',
    source: 'Shu‘ab al-Iman · Al-Bayhaqi',
    theme: 'Purpose',
    reflection: 'Cherish today’s health and quiet hours by using them for what truly matters.',
  },
];

export const DAILY_QUOTES: IslamicQuote[] = [
  ...BASE_QUOTES,
  ...QUOTES_PART_1,
  ...QUOTES_PART_2,
  ...QUOTES_PART_3,
];

export const DOA_COLLECTION: DoaItem[] = [
  {
    id: 'doa-fajr',
    title: 'Dawn Entrustment & Morning Barakah',
    prayer: 'fajr',
    category: 'Solat',
    arabic: 'اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    transliteration: "Allahumma inni as'aluka 'ilman nafi'an, wa rizqan tayyiban, wa 'amalan mutaqabbalan.",
    translation: 'O Allah, indeed I ask You for beneficial knowledge, pure and lawful provision, and deeds that are accepted.',
    reference: 'Sunan Ibn Majah 925 · Recited after Fajr',
    whenToRecite: 'Immediately after Fajr prayer salam',
  },
  {
    id: 'doa-dhuhr',
    title: 'Midday Steadfastness & Acceptance',
    prayer: 'dhuhr',
    category: 'Solat',
    arabic: 'رَبَّنَا تَقَبَّلْ مِنَّا إِنَّكَ أَنْتَ السَّمِيعُ الْعَلِيمُ، وَتُبْ عَلَيْنَا إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ',
    transliteration: "Rabbana taqabbal minna innaka Antas-Sami'ul-'Alim, wa tub 'alayna innaka Antat-Tawwabur-Rahim.",
    translation: 'Our Lord, accept this from us. Indeed You are the All-Hearing, the All-Knowing. And accept our repentance; indeed You are the Accepting of Repentance, the Most Merciful.',
    reference: 'Quran 2:127–128 · Prophet Ibrahim’s Dua',
    whenToRecite: 'During Dhuhr break to renew intention',
  },
  {
    id: 'doa-asr',
    title: 'Afternoon Relief from Anxiety & Weariness',
    prayer: 'asr',
    category: 'Solat',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَأَعُوذُ بِكَ مِنَ الْعَجْزِ وَالْكَسَلِ، وَأَعُوذُ بِكَ مِنَ الْجُبْنِ وَالْبُخْلِ، وَأَعُوذُ بِكَ مِنْ غَلَبَةِ الدَّيْنِ وَقَهْرِ الرِّجَالِ',
    transliteration: "Allahumma inni a'udhu bika minal-hammi wal-hazan, wa a'udhu bika minal-'ajzi wal-kasal, wa a'udhu bika minal-jubni wal-bukhl, wa a'udhu bika min ghalabatid-dayni wa qahrir-rijal.",
    translation: 'O Allah, I seek refuge in You from worry and grief, from helplessness and laziness, from cowardice and stinginess, and from being overwhelmed by debt and the oppression of others.',
    reference: 'Sahih al-Bukhari 6369',
    whenToRecite: 'After Asr when energy dips or responsibilities feel heavy',
  },
  {
    id: 'doa-maghrib',
    title: 'Sunset Supplication at Maghrib',
    prayer: 'maghrib',
    category: 'Solat',
    arabic: 'اللَّهُمَّ إِنَّ هَذَا إِقْبَالُ لَيْلِكَ وَإِدْبَارُ نَهَارِكَ وَأَصْوَاتُ دُعَاتِكَ فَاغْفِرْ لِي',
    transliteration: "Allahumma inna hadha iqbalu laylika wa idbaru naharika wa aswatu du'atika faghfir li.",
    translation: 'O Allah, this is the approach of Your night, the departure of Your day, and the voices of those who call upon You—so forgive me.',
    reference: 'Sunan Abi Dawud 530 · Hisn al-Muslim',
    whenToRecite: 'At the Maghrib adhan and after Maghrib solat',
  },
  {
    id: 'doa-isha',
    title: 'Night Peace & Steadfast Heart',
    prayer: 'isha',
    category: 'Solat',
    arabic: 'اللَّهُمَّ بِاسْمِكَ أَمُوتُ وَأَحْيَا، وَأَسْأَلُكَ قَلْبًا سَلِيمًا وَلِسَانًا صَادِقًا',
    transliteration: "Allahumma bismika amutu wa ahya, wa as'aluka qalban saliman wa lisanan sadiqan.",
    translation: 'O Allah, in Your name I die and I live, and I ask You for a sound, peaceful heart and a truthful tongue.',
    reference: 'Sahih al-Bukhari 6324 & Sunan an-Nasa’i 1307',
    whenToRecite: 'After Isha prayer and before resting for the night',
  },
  {
    id: 'doa-morning-1',
    title: 'Sayyidul Istighfar (Master Supplication for Forgiveness)',
    category: 'Morning & Evening',
    arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    transliteration: "Allahumma Anta Rabbi la ilaha illa Anta, khalaqtani wa ana 'abduka, wa ana 'ala 'ahdika wa wa'dika mastata'tu, a'udhu bika min sharri ma sana'tu, abu'u laka bini'matika 'alayya, wa abu'u bidhanbi faghfir li fa'innahu la yaghfirudh-dhunuba illa Anta.",
    translation: 'O Allah, You are my Lord; there is none worthy of worship except You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your blessings upon me and I acknowledge my sin, so forgive me, for none forgives sins except You.',
    reference: 'Sahih al-Bukhari 6306',
    whenToRecite: 'Once in the morning and once in the evening with conviction',
  },
  {
    id: 'doa-ease-1',
    title: 'Making Difficult Matters Easy',
    category: 'Ease & Relief',
    arabic: 'اللَّهُمَّ لَا سَهْلَ إِلَّا مَا جَعَلْتَهُ سَهْلًا، وَأَنْتَ تَجْعَلُ الْحَزْنَ إِذَا شِئْتَ سَهْلًا',
    transliteration: "Allahumma la sahla illa ma ja'altahu sahlan, wa Anta taj'alul-hazna idha shi'ta sahlan.",
    translation: 'O Allah, there is no ease except in that which You have made easy, and You make the difficulty, if You wish, easy.',
    reference: 'Sahih Ibn Hibban 974 · Hisn al-Muslim',
    whenToRecite: 'Before exams, meetings, or any challenging task',
  },
  {
    id: 'doa-gratitude-1',
    title: 'Gratitude & Help in Worship',
    category: 'Gratitude',
    arabic: 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ',
    transliteration: "Allahumma a'inni 'ala dhikrika wa shukrika wa husni 'ibadatik.",
    translation: 'O Allah, help me to remember You, to give thanks to You, and to worship You in the best of manners.',
    reference: 'Sunan Abi Dawud 1522',
    whenToRecite: 'At the end of every obligatory prayer before salam',
  },
  {
    id: 'doa-guidance-1',
    title: 'Seeking Guidance & Steadfastness',
    category: 'Guidance',
    arabic: 'يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ',
    transliteration: "Ya Muqallibal-qulub, thabbit qalbi 'ala dinik.",
    translation: 'O Turner of hearts, keep my heart firm upon Your religion.',
    reference: 'Jami‘ at-Tirmidhi 2140',
    whenToRecite: 'Throughout the day and in sujood',
  },
  {
    id: 'doa-protection-1',
    title: 'Complete Protection Morning & Night',
    category: 'Protection',
    arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
    transliteration: "Bismillahil-ladhi la yadurru ma'asmihi shay'un fil-ardi wa la fis-sama'i wa Huwas-Sami'ul-'Alim.",
    translation: 'In the name of Allah, with whose name nothing on earth or in heaven can cause harm, and He is the All-Hearing, the All-Knowing.',
    reference: 'Sunan Abi Dawud 5088',
    whenToRecite: 'Three times after Fajr and three times after Maghrib',
  },
  {
    id: 'doa-parents-1',
    title: 'Mercy for Parents',
    category: 'Gratitude',
    arabic: 'رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    transliteration: 'Rabbir-hamhuma kama rabbayani saghira.',
    translation: 'My Lord, have mercy upon them both as they brought me up when I was small.',
    reference: 'Quran 17:24 · Surah Al-Isra',
    whenToRecite: 'After every prayer and whenever thinking of your parents',
  },
];

export function getQuoteForDate(date: Date = new Date()): IslamicQuote {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - startOfYear.getTime();
  const oneDay = 1000 * 60 * 60 * 24;
  const dayOfYear = Math.floor(diff / oneDay);
  const index = Math.max(0, dayOfYear - 1) % DAILY_QUOTES.length;
  return DAILY_QUOTES[index];
}

export function getDoaForPrayer(prayer: PrayerKey): DoaItem {
  return DOA_COLLECTION.find((d) => d.prayer === prayer) || DOA_COLLECTION[0];
}
