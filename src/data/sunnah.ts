export interface SunnahRef { book: string; n: number; label: string }
export interface SunnahItem { id: string; title: string; desc: string; emoji: string; ref: SunnahRef; link?: { to: string; label: string } }
export interface SunnahGroup { id: string; title: string; emoji: string; items: SunnahItem[]; days?: number[] }

export const SUNNAH_GROUPS: SunnahGroup[] = [
  {
    id: 'morning', title: 'Waking & morning', emoji: '🌅',
    items: [
      { id: 'wake-dua', emoji: '🛏️', title: 'Dua upon waking', desc: 'Begin the day by praising Allah for returning life after sleep.', ref: { book: 'bukhari', n: 6312, label: 'Sahih al-Bukhari 6312' }, link: { to: '/duas/1', label: 'Waking duas' } },
      { id: 'siwak', emoji: '🪥', title: 'Use the miswak', desc: 'Clean the teeth, especially before each prayer.', ref: { book: 'bukhari', n: 887, label: 'Sahih al-Bukhari 887' } },
      { id: 'fajr-sunnah', emoji: '🕌', title: 'Two rak‘ahs before Fajr', desc: 'The sunnah prayer the Prophet ﷺ never left, said to be better than the world.', ref: { book: 'muslim', n: 1688, label: 'Sahih Muslim 725a' } },
      { id: 'istighfar', emoji: '🤲', title: 'Sayyid al-Istighfar', desc: 'The master supplication for forgiveness, in the morning adhkar.', ref: { book: 'bukhari', n: 6306, label: 'Sahih al-Bukhari 6306' }, link: { to: '/adhkar/morning', label: 'Morning adhkar' } },
      { id: 'duha', emoji: '☀️', title: 'Duha prayer', desc: 'Two or more rak‘ahs in the forenoon fulfil the charity due on every joint.', ref: { book: 'muslim', n: 1671, label: 'Sahih Muslim 720' } },
    ],
  },
  {
    id: 'eating', title: 'Eating & drinking', emoji: '🍽️',
    items: [
      { id: 'bismillah', emoji: '🥄', title: 'Bismillah, right hand, what is near', desc: 'Say Allah’s name, eat with the right hand and from what is in front of you.', ref: { book: 'bukhari', n: 5376, label: 'Sahih al-Bukhari 5376' }, link: { to: '/duas/69', label: 'Eating duas' } },
      { id: 'right-hand', emoji: '✋', title: 'Eat and drink with the right hand', desc: 'A daily habit of good manners.', ref: { book: 'muslim', n: 5265, label: 'Sahih Muslim 2020a' } },
      { id: 'three-breaths', emoji: '🥛', title: 'Drink in three breaths', desc: 'Pause to breathe outside the cup, drinking in three sips.', ref: { book: 'muslim', n: 5286, label: 'Sahih Muslim 2028a' } },
      { id: 'lick-fingers', emoji: '🤏', title: 'Finish every bite', desc: 'Lick the fingers before wiping; blessing may be in the last morsel.', ref: { book: 'bukhari', n: 5456, label: 'Sahih al-Bukhari 5456' } },
      { id: 'no-fault', emoji: '😊', title: 'Never criticise food', desc: 'Eat it if you like it, leave it quietly if you don’t.', ref: { book: 'bukhari', n: 5409, label: 'Sahih al-Bukhari 5409' } },
      { id: 'praise-after', emoji: '🙏', title: 'Praise Allah after eating', desc: 'Thank Allah when the meal is finished.', ref: { book: 'bukhari', n: 5458, label: 'Sahih al-Bukhari 5458' }, link: { to: '/duas/70', label: 'After-eating duas' } },
    ],
  },
  {
    id: 'masjid', title: 'At the masjid', emoji: '🕌',
    items: [
      { id: 'walk-masjid', emoji: '🚶', title: 'Go to the masjid', desc: 'Every trip morning and evening earns an honoured place in Paradise.', ref: { book: 'bukhari', n: 662, label: 'Sahih al-Bukhari 662' } },
      { id: 'enter-dua', emoji: '🚪', title: 'Dua when entering', desc: 'Ask Allah to open the doors of His mercy.', ref: { book: 'muslim', n: 1652, label: 'Sahih Muslim 713a' } },
      { id: 'tahiyyah', emoji: '🧎', title: 'Tahiyyat al-masjid', desc: 'Pray two rak‘ahs before sitting down.', ref: { book: 'bukhari', n: 444, label: 'Sahih al-Bukhari 444' } },
      { id: 'rows', emoji: '📏', title: 'Straighten the rows', desc: 'Stand shoulder to shoulder; straight rows are part of a complete prayer.', ref: { book: 'bukhari', n: 723, label: 'Sahih al-Bukhari 723' } },
    ],
  },
  {
    id: 'character', title: 'Through the day', emoji: '💛',
    items: [
      { id: 'salam', emoji: '👋', title: 'Spread salam', desc: 'Greet people with as-salamu ‘alaykum; it builds love between hearts.', ref: { book: 'muslim', n: 194, label: 'Sahih Muslim 54a' } },
      { id: 'smile', emoji: '😄', title: 'Smile at your brother or sister', desc: 'A smile is counted as charity.', ref: { book: 'tirmidhi', n: 1956, label: "Jami' at-Tirmidhi 1956" } },
      { id: 'right-first', emoji: '👟', title: 'Start with the right', desc: 'Begin with the right side in shoes, combing, and washing.', ref: { book: 'bukhari', n: 168, label: 'Sahih al-Bukhari 168' } },
      { id: 'sneeze', emoji: '🤧', title: 'Alhamdulillah when sneezing', desc: 'Praise Allah, and reply to others who sneeze and praise Him.', ref: { book: 'bukhari', n: 6224, label: 'Sahih al-Bukhari 6224' } },
    ],
  },
  {
    id: 'sleep', title: 'Before sleep', emoji: '🌙',
    items: [
      { id: 'wudu-sleep', emoji: '💧', title: 'Wudu and lie on the right side', desc: 'Sleep in a state of purity, on your right side, with the bedtime dua.', ref: { book: 'bukhari', n: 247, label: 'Sahih al-Bukhari 247' }, link: { to: '/duas/28', label: 'Sleeping duas' } },
      { id: 'dust-bed', emoji: '🧺', title: 'Dust the bed', desc: 'Shake out the bed before lying down.', ref: { book: 'bukhari', n: 6320, label: 'Sahih al-Bukhari 6320' } },
      { id: 'three-quls', emoji: '👐', title: 'The three Quls', desc: 'Recite al-Ikhlas, al-Falaq and an-Nas, blow into the hands and wipe over the body.', ref: { book: 'bukhari', n: 5017, label: 'Sahih al-Bukhari 5017' }, link: { to: '/quran/112', label: 'Read al-Ikhlas' } },
      { id: 'kursi', emoji: '🛡️', title: 'Ayat al-Kursi', desc: 'Protection through the night.', ref: { book: 'bukhari', n: 2311, label: 'Sahih al-Bukhari 2311' }, link: { to: '/quran/2?verse=255', label: 'Read 2:255' } },
      { id: 'baqarah-end', emoji: '📖', title: 'Last two ayahs of al-Baqarah', desc: 'Sufficient for whoever recites them at night.', ref: { book: 'bukhari', n: 5009, label: 'Sahih al-Bukhari 5009' }, link: { to: '/quran/2?verse=285', label: 'Read 2:285–286' } },
      { id: 'tasbih-sleep', emoji: '📿', title: 'Tasbih of Fatimah', desc: 'SubhanAllah 33, Alhamdulillah 33, Allahu Akbar 34 before sleep.', ref: { book: 'bukhari', n: 6318, label: 'Sahih al-Bukhari 6318' }, link: { to: '/tasbih', label: 'Open tasbih' } },
      { id: 'witr', emoji: '✨', title: 'Pray witr', desc: 'Make witr the last prayer of the night.', ref: { book: 'bukhari', n: 998, label: 'Sahih al-Bukhari 998' } },
    ],
  },
  {
    id: 'fasting', title: 'Sunnah fasts', emoji: '🌾', days: [1, 4],
    items: [
      { id: 'mon-thu', emoji: '🗓️', title: 'Fast Monday or Thursday', desc: 'Deeds are presented on these days; the Prophet ﷺ loved to be fasting then.', ref: { book: 'tirmidhi', n: 747, label: "Jami' at-Tirmidhi 747" } },
    ],
  },
]

export const FRIDAY: SunnahGroup = {
  id: 'friday', title: 'Friday sunnahs', emoji: '🕋', days: [5],
  items: [
    { id: 'ghusl', emoji: '🚿', title: 'Take a ghusl', desc: 'Bathe before attending Jumu‘ah.', ref: { book: 'bukhari', n: 877, label: 'Sahih al-Bukhari 877' } },
    { id: 'perfume', emoji: '🌸', title: 'Best clothes and perfume', desc: 'Clean yourself, use oil or perfume, and listen quietly to the khutbah.', ref: { book: 'bukhari', n: 883, label: 'Sahih al-Bukhari 883' } },
    { id: 'early', emoji: '⏰', title: 'Go early to Jumu‘ah', desc: 'The earlier you arrive, the greater the reward.', ref: { book: 'bukhari', n: 881, label: 'Sahih al-Bukhari 881' } },
    { id: 'salawat', emoji: '💚', title: 'Abundant salawat', desc: 'Send many blessings on the Prophet ﷺ on Friday.', ref: { book: 'abudawud', n: 1047, label: 'Sunan Abi Dawud 1047' } },
    { id: 'kahf', emoji: '📗', title: 'Recite Surah al-Kahf', desc: 'Widely recommended on Fridays (narrated in al-Hakim and al-Bayhaqi); the virtue of its opening ayahs is in Muslim.', ref: { book: 'muslim', n: 1883, label: 'Sahih Muslim 809a' }, link: { to: '/quran/18', label: 'Read al-Kahf' } },
    { id: 'hour', emoji: '🤲', title: 'Seek the hour of response', desc: 'There is an hour on Friday in which dua is answered; many seek it before Maghrib.', ref: { book: 'bukhari', n: 935, label: 'Sahih al-Bukhari 935' } },
  ],
}

export const MONTHLY_FAST: SunnahItem = {
  id: 'white-days', emoji: '🌕', title: 'Three days every month', desc: 'Fasting three days a month; many choose the 13th–15th of the Hijri month.', ref: { book: 'bukhari', n: 1981, label: 'Sahih al-Bukhari 1981' },
}
