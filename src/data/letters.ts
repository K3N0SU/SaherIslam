
export type MakhrajGroup = 'jawf' | 'halq' | 'lisan' | 'shafatan' | 'khayshum'

export type PointId =
  | 'jawf'
  | 'halq-aqsa' | 'halq-wasat' | 'halq-adna'
  | 'lisan-qaf' | 'lisan-kaf' | 'lisan-wasat' | 'lisan-dad' | 'lisan-lam' | 'lisan-noon' | 'lisan-ra'
  | 'lisan-nitiyyah' | 'lisan-asaliyyah' | 'lisan-lithawiyyah'
  | 'shafah-fa' | 'shafatan'
  | 'khayshum'

export type Sifah =
  | 'jahr' | 'hams' | 'shiddah' | 'tawassut' | 'rikhwah' | 'istila' | 'istifal' | 'itbaq' | 'infitah' | 'idhlaq' | 'ismat'
  | 'safir' | 'qalqalah' | 'leen' | 'inhiraf' | 'takrir' | 'tafashshi' | 'istitalah' | 'ghunnah'

export interface WordRef { ch: number; v: number; pos: number; note?: string }

export interface Mistake { lang: string; text: string }

export interface Letter {
  id: string
  char: string
  name: string
  nameAr: string
  translit: string
  sound: string
  group: MakhrajGroup
  point: PointId
  technique: string[]
  sifat: Sifah[]
  weight: 'heavy' | 'light' | 'depends'
  weightNote?: string
  mistakes: Mistake[]
  similar: string[]
  examples: WordRef[]
  nameAudio?: WordRef
  connects: boolean
  tip?: string
}

export const GROUPS: Record<MakhrajGroup, { name: string; arabic: string; color: string; desc: string; emoji: string }> = {
  jawf: { name: 'The empty space', arabic: 'الجَوْف', color: '#f59e0b', emoji: '🌬️', desc: 'The open space of the throat and mouth. The three madd (stretch) letters come from here and have no fixed point of contact: their sound ends when the breath ends.' },
  halq: { name: 'The throat', arabic: 'الحَلْق', color: '#f43f5e', emoji: '🗣️', desc: 'Three points from the deepest part of the throat (by the vocal cords) up to the part closest to the mouth, with two letters at each.' },
  lisan: { name: 'The tongue', arabic: 'اللِّسَان', color: '#0ea5e9', emoji: '👅', desc: 'Ten articulation points along the tongue, from its back (near the uvula) to its tip, producing eighteen letters.' },
  shafatan: { name: 'The lips', arabic: 'الشَّفَتَان', color: '#a855f7', emoji: '👄', desc: 'Two points: the inside of the lower lip with the upper teeth (ف), and both lips together (ب م و).' },
  khayshum: { name: 'The nasal cavity', arabic: 'الخَيْشُوم', color: '#10b981', emoji: '👃', desc: 'The back of the nose. It is the source of ghunnah, the nasal sound that accompanies ن and م.' },
}

export interface MakhrajPoint { id: PointId; n: number; group: MakhrajGroup; name: string; arabic: string; desc: string; letters: string }

export const POINTS: MakhrajPoint[] = [
  { id: 'jawf', n: 1, group: 'jawf', name: 'The empty space', arabic: 'الجَوْف', letters: 'اوي', desc: 'The madd letters: alif after a fatha, waw sakinah after a dammah and ya sakinah after a kasrah. The sound runs through the open mouth and throat with nothing touching, and stops when the breath stops.' },
  { id: 'halq-aqsa', n: 2, group: 'halq', name: 'Deepest part of the throat', arabic: 'أَقْصَى الحَلْق', letters: 'ءه', desc: 'Furthest from the mouth, at the vocal cords (the voice box). Hamzah fully closes it; ha lets a soft breath out.' },
  { id: 'halq-wasat', n: 3, group: 'halq', name: 'Middle of the throat', arabic: 'وَسَطُ الحَلْق', letters: 'عح', desc: 'The middle of the throat (the pharynx, around the epiglottis). The muscles here squeeze: voiced for ʿayn, breathy for ḥa.' },
  { id: 'halq-adna', n: 4, group: 'halq', name: 'Top of the throat', arabic: 'أَدْنَى الحَلْق', letters: 'غخ', desc: 'The part of the throat closest to the mouth, just below the uvula. A light friction with voice for ghayn, without voice for kha. Both are heavy.' },
  { id: 'lisan-qaf', n: 5, group: 'lisan', name: 'Deepest part of the tongue', arabic: 'أَقْصَى اللِّسَان (ق)', letters: 'ق', desc: 'The very back of the tongue meets the soft palate just above the uvula. Deeper than kaf.' },
  { id: 'lisan-kaf', n: 6, group: 'lisan', name: 'Back of the tongue, a little forward', arabic: 'أَقْصَى اللِّسَان (ك)', letters: 'ك', desc: 'The back of the tongue, slightly further forward than qaf, meets the palate where the soft and hard palate join.' },
  { id: 'lisan-wasat', n: 7, group: 'lisan', name: 'Middle of the tongue', arabic: 'وَسَطُ اللِّسَان', letters: 'جشي', desc: 'The middle of the tongue with the hard palate above it. Full contact for jeem, near contact with spreading air for sheen, a loose gap for ya.' },
  { id: 'lisan-dad', n: 8, group: 'lisan', name: 'Side(s) of the tongue', arabic: 'حَافَةُ اللِّسَان', letters: 'ض', desc: 'One or both side edges of the tongue against the upper molars, the left side being easier for most people. The sound stretches forward along the edge (istiṭālah).' },
  { id: 'lisan-lam', n: 9, group: 'lisan', name: 'Front edges of the tongue', arabic: 'أَدْنَى حَافَتَيِ اللِّسَان', letters: 'ل', desc: 'The front rims of the tongue, from the premolars to the tip, against the gum line of the upper front teeth.' },
  { id: 'lisan-noon', n: 10, group: 'lisan', name: 'Tip of the tongue (noon)', arabic: 'طَرَفُ اللِّسَان (ن)', letters: 'ن', desc: 'The tip of the tongue against the gum of the upper two front teeth, just below the point of lam. The sound also passes through the nose.' },
  { id: 'lisan-ra', n: 11, group: 'lisan', name: 'Tip and top of the tongue (ra)', arabic: 'طَرَفُ اللِّسَان (ر)', letters: 'ر', desc: 'The tip with a little of the top surface of the tongue, slightly further back than noon, against the gum ridge.' },
  { id: 'lisan-nitiyyah', n: 12, group: 'lisan', name: 'Tip of the tongue with the roots of the upper incisors', arabic: 'الحُرُوف النِّطْعِيَّة', letters: 'طدت', desc: 'The tip of the tongue presses where the upper front teeth meet the gum. Ṭa is heavy; dal and ta are light.' },
  { id: 'lisan-asaliyyah', n: 13, group: 'lisan', name: 'Tip of the tongue near the lower incisors', arabic: 'الحُرُوف الأَسَلِيَّة', letters: 'صزس', desc: 'The tip of the tongue close to the inner plates of the lower front teeth, with a narrow gap between the teeth. These are the whistling (ṣafīr) letters.' },
  { id: 'lisan-lithawiyyah', n: 14, group: 'lisan', name: 'Tip of the tongue with the edges of the upper incisors', arabic: 'الحُرُوف اللِّثَوِيَّة', letters: 'ظذث', desc: 'The tip of the tongue touches the biting edges of the upper front teeth and shows slightly. Ẓa is heavy; dhal and tha are light.' },
  { id: 'shafah-fa', n: 15, group: 'shafatan', name: 'Lower lip with the upper teeth', arabic: 'بَطْنُ الشَّفَة السُّفْلَى', letters: 'ف', desc: 'The wet inside of the lower lip touches the edges of the upper front teeth.' },
  { id: 'shafatan', n: 16, group: 'shafatan', name: 'Both lips', arabic: 'الشَّفَتَان', letters: 'بمو', desc: 'Ba: the wet inner parts of the lips close firmly. Meem: the dry outer parts close. Waw: the lips round without closing.' },
  { id: 'khayshum', n: 17, group: 'khayshum', name: 'Nasal cavity', arabic: 'الخَيْشُوم', letters: 'نم', desc: 'The source of ghunnah. Pinch your nose while saying a noon with shaddah: the sound stops, which shows it comes from here.' },
]

export interface SifahInfo { id: Sifah; name: string; arabic: string; meaning: string; letters: string; mnemonic?: string; opposite?: Sifah; strong: boolean }

export const SIFAT: Record<Sifah, SifahInfo> = {
  hams: { id: 'hams', name: 'Hams (whisper)', arabic: 'الهَمْس', strong: false, opposite: 'jahr', letters: 'فحثهشخصسكت', mnemonic: 'فَحَثَّهُ شَخْصٌ سَكَتَ', meaning: 'Breath keeps flowing with the letter because the sound is weakly supported at its point. You can hear a little air, especially when the letter has sukoon.' },
  jahr: { id: 'jahr', name: 'Jahr (voiced, held breath)', arabic: 'الجَهْر', strong: true, opposite: 'hams', letters: 'ءبجدذرزضطظعغقلمنوي', meaning: 'The breath is held back because the sound leans strongly on its point, so the letter is clear and voiced with no leaking air.' },
  shiddah: { id: 'shiddah', name: 'Shiddah (strength)', arabic: 'الشِّدَّة', strong: true, letters: 'أجدقطبكت', mnemonic: 'أَجِدْ قَطٍ بَكَتْ', meaning: 'The sound is completely blocked at its point and then released: it cannot be stretched.' },
  tawassut: { id: 'tawassut', name: 'Tawassuṭ (in-between)', arabic: 'التَّوَسُّط', strong: false, letters: 'لنعمر', mnemonic: 'لِنْ عُمَر', meaning: 'Between strength and softness: the sound is partly blocked and partly flows.' },
  rikhwah: { id: 'rikhwah', name: 'Rikhwah (softness)', arabic: 'الرَّخَاوَة', strong: false, letters: 'ثحخذزسشصضظغفهوي', meaning: 'The sound flows freely with the letter and can be prolonged.' },
  istila: { id: 'istila', name: 'Istiʿlāʾ (elevation)', arabic: 'الاسْتِعْلَاء', strong: true, opposite: 'istifal', letters: 'خصضغطقظ', mnemonic: 'خُصَّ ضَغْطٍ قِظْ', meaning: 'The back of the tongue rises toward the roof of the mouth, which makes the letter heavy (tafkhīm).' },
  istifal: { id: 'istifal', name: 'Istifāl (lowering)', arabic: 'الاسْتِفَال', strong: false, opposite: 'istila', letters: 'ءبتثجحدذرزسشعفكلمنهوي', meaning: 'The tongue stays low, so the letter is light (tarqīq), apart from the special cases of ra and the lam of Allah.' },
  itbaq: { id: 'itbaq', name: 'Iṭbāq (adhesion)', arabic: 'الإِطْبَاق', strong: true, opposite: 'infitah', letters: 'صضطظ', meaning: 'The middle of the tongue curves up and covers the palate like a lid, trapping the sound: the heaviest letters.' },
  infitah: { id: 'infitah', name: 'Infitāḥ (separation)', arabic: 'الانْفِتَاح', strong: false, opposite: 'itbaq', letters: 'ءبتثجحخدذرزسشعغفقكلمنهوي', meaning: 'A gap stays between the tongue and the palate.' },
  idhlaq: { id: 'idhlaq', name: 'Idhlāq (fluency)', arabic: 'الإِذْلَاق', strong: false, opposite: 'ismat', letters: 'فرمنلب', mnemonic: 'فِرَّ مِنْ لُبّ', meaning: 'Light and quick on the tip of the tongue or lips, so they flow easily.' },
  ismat: { id: 'ismat', name: 'Iṣmāt (restraint)', arabic: 'الإِصْمَات', strong: true, opposite: 'idhlaq', letters: 'ءتثجحخدذزسشصضطظعغقكهوي', meaning: 'Pronounced with more effort and firmness. (Classically: a four- or five-letter Arabic root normally contains at least one idhlaq letter.)' },
  safir: { id: 'safir', name: 'Ṣafīr (whistle)', arabic: 'الصَّفِير', strong: true, letters: 'صزس', meaning: 'A sharp whistle-like sound from the narrow gap at the front teeth: ṣad like a goose, zay like a bee, seen like a grasshopper.' },
  qalqalah: { id: 'qalqalah', name: 'Qalqalah (echo)', arabic: 'القَلْقَلَة', strong: true, letters: 'قطبجد', mnemonic: 'قُطْبُ جَدٍّ', meaning: 'A slight bounce or echo when the letter has sukoon, because it is both fully blocked (shiddah) and voiced (jahr). Strongest when stopping on it.' },
  leen: { id: 'leen', name: 'Līn (ease)', arabic: 'اللِّين', strong: false, letters: 'وي', meaning: 'Waw or ya with sukoon after a fatha (as in خَوْف, بَيْت): pronounced easily and smoothly.' },
  inhiraf: { id: 'inhiraf', name: 'Inḥirāf (deviation)', arabic: 'الانْحِرَاف', strong: true, letters: 'لر', meaning: 'The sound leans away from its point: around the sides of the tongue for lam, toward the back for ra.' },
  takrir: { id: 'takrir', name: 'Takrīr (repetition)', arabic: 'التَّكْرِير', strong: true, letters: 'ر', meaning: 'The tongue tip tends to vibrate on ra. You learn this attribute in order to AVOID it: a single tap, not a roll.' },
  tafashshi: { id: 'tafashshi', name: 'Tafashshī (spreading)', arabic: 'التَّفَشِّي', strong: true, letters: 'ش', meaning: 'The air spreads out across the mouth before leaving it.' },
  istitalah: { id: 'istitalah', name: 'Istiṭālah (elongation)', arabic: 'الاسْتِطَالَة', strong: true, letters: 'ض', meaning: 'The sound runs along the side of the tongue from the back to the front of its articulation point.' },
  ghunnah: { id: 'ghunnah', name: 'Ghunnah (nasal sound)', arabic: 'الغُنَّة', strong: true, letters: 'نم', meaning: 'A pleasant nasal sound from the nasal cavity, always present in noon and meem and lengthened to 2 counts with shaddah, ikhfa, idgham and iqlab.' },
}

const r = (ch: number, v: number, pos: number, note?: string): WordRef => ({ ch, v, pos, note })

export const LETTERS: Letter[] = [
  {
    id: 'alif', char: 'ا', name: 'Alif', nameAr: 'أَلِف', translit: 'ā', sound: 'a long "aa" as in "father"', group: 'jawf', point: 'jawf', connects: false,
    technique: [
      'Alif itself never carries a vowel. An alif with a vowel is really a hamzah (ء), so a true alif is always silent-shaped (sakin) after a fatha.',
      'Say the fatha of the letter before it, then simply keep the mouth open and let the voice continue.',
      'Nothing touches: no tongue, teeth or lips. The sound rides on the breath through the open throat and mouth (al-jawf).',
      'Hold it for 2 counts (natural madd). It becomes longer when a hamzah or a sukoon follows; see the madd rules.',
      'Its colour follows the letter before it: full and heavy after a heavy letter (قَا، طَا، صَا), thin and light after a light one (بَا، مَا).',
    ],
    sifat: ['jahr', 'rikhwah', 'istifal', 'infitah', 'ismat'],
    weight: 'depends', weightNote: 'Alif has no weight of its own: it is heavy after a heavy letter and light after a light one.',
    mistakes: [
      { lang: 'English', text: 'Turning "aa" into the "a" of "cat", or into "ay"/"ei". Keep the jaw open and the sound pure.' },
      { lang: 'All learners', text: 'Cutting the madd short (1 count) or stretching it randomly. Keep it steady at 2 counts.' },
      { lang: 'Persian/Urdu', text: 'Rounding it toward "o" (as in "Allāh" → "Allōh"). Keep the lips unrounded.' },
    ],
    similar: ['hamzah'], examples: [r(114, 1, 4, 'long ā in an-nās'), r(113, 2, 3, 'mā')], nameAudio: r(2, 1, 1, 'Alif Lām Mīm'),
  },
  {
    id: 'hamzah', char: 'ء', name: 'Hamzah', nameAr: 'هَمْزَة', translit: 'ʾ', sound: 'the catch in "uh-oh"', group: 'halq', point: 'halq-aqsa', connects: false,
    technique: [
      'It comes from the deepest part of the throat, at the vocal cords.',
      'Close the vocal cords completely so the air stops for an instant, like the break in the middle of "uh-oh".',
      'Release them sharply together with the vowel: a clean, crisp start with no breath before it.',
      'With sukoon (as in "yuʾminūn") close the throat cleanly and hold it; do not let it bounce (hamzah has no qalqalah) and do not let air leak.',
      'Never drop it between vowels: "saʾala" is "sa-ʾa-la", not "saala".',
    ],
    sifat: ['jahr', 'shiddah', 'istifal', 'infitah', 'ismat'], weight: 'light',
    mistakes: [
      { lang: 'English', text: 'Dropping it or gliding over it between two vowels. Make the small stop audible.' },
      { lang: 'English', text: 'Breathing it like "h". Hamzah has no breath; it is a closure.' },
      { lang: 'All learners', text: 'Adding a bounce on hamzah sakinah, or pushing it too hard so it sounds like coughing.' },
    ],
    similar: ['ayn', 'ha'], examples: [r(112, 1, 4, 'aḥad'), r(113, 1, 2, 'aʿūdhu')],
  },
  {
    id: 'ba', char: 'ب', name: 'Ba', nameAr: 'بَاء', translit: 'b', sound: '"b" as in "bat", unaspirated', group: 'shafatan', point: 'shafatan', connects: true,
    technique: [
      'Press the wet, inner parts of both lips firmly together.',
      'The air is completely stopped behind the lips (shiddah).',
      'Release the lips with the voice on (jahr): no puff of air, so it never sounds like "p".',
      'With sukoon, release it with a small bounce (qalqalah): أَبْ.',
    ],
    sifat: ['jahr', 'shiddah', 'istifal', 'infitah', 'idhlaq', 'qalqalah'], weight: 'light',
    mistakes: [
      { lang: 'Urdu/Persian/Malay', text: 'Saying "p", which does not exist in Arabic. Keep the voice on during the release.' },
      { lang: 'All learners', text: 'Forgetting the qalqalah bounce on ب with sukoon, or making it heavy near heavy letters ("bāṭil" starts light).' },
    ],
    similar: ['meem', 'fa'], examples: [r(1, 1, 1, 'bismi'), r(113, 1, 3, 'birabbi')],
  },
  {
    id: 'ta', char: 'ت', name: 'Ta', nameAr: 'تَاء', translit: 't', sound: 'a light "t"', group: 'lisan', point: 'lisan-nitiyyah', connects: true,
    technique: [
      'Place the tip of the tongue where the upper front teeth meet the gum.',
      'Block the air completely, then release.',
      'Let a soft whisper of breath follow (hams), especially when it has sukoon: "tabbat" ends with an audible little breath.',
      'Keep the back of the tongue low so it stays light (not ط).',
    ],
    sifat: ['hams', 'shiddah', 'istifal', 'infitah', 'ismat'], weight: 'light',
    mistakes: [
      { lang: 'All learners', text: 'Making it heavy like ط, especially next to heavy letters (e.g. in "al-mustaqīm").' },
      { lang: 'All learners', text: 'Adding a qalqalah bounce. Ta has no qalqalah: it ends with breath (hams).' },
      { lang: 'Urdu/Hindi', text: 'Using a retroflex "ṭ" with the tongue curled back. Keep the tip forward at the teeth.' },
    ],
    similar: ['tta', 'dal'], examples: [r(111, 1, 1, 'tabbat'), r(109, 2, 4, 'taʿbudūna')],
  },
  {
    id: 'tha', char: 'ث', name: 'Tha', nameAr: 'ثَاء', translit: 'th', sound: '"th" as in "think"', group: 'lisan', point: 'lisan-lithawiyyah', connects: true,
    technique: [
      'Let the tip of the tongue touch the biting edges of the upper front teeth; it may peek out slightly.',
      'Leave a narrow gap and blow air through it (rikhwah).',
      'No voice (hams): the vocal cords stay still, like "th" in "think", never like "this".',
      'Keep the tongue low and flat so it stays light.',
    ],
    sifat: ['hams', 'rikhwah', 'istifal', 'infitah', 'ismat'], weight: 'light',
    mistakes: [
      { lang: 'Urdu/Persian/Turkish/Malay', text: 'Saying "s" ("thumma" → "summa"). The tongue must touch the teeth edges.' },
      { lang: 'Hindi/some dialects', text: 'Saying "t" ("thumma" → "tumma").' },
      { lang: 'English', text: 'Voicing it into ذ ("this"). Keep it breathy.' },
    ],
    similar: ['seen', 'dhal', 'ta'], examples: [r(102, 4, 1, 'thumma'), r(101, 6, 3, 'thaqulat')],
  },
  {
    id: 'jeem', char: 'ج', name: 'Jeem', nameAr: 'جِيم', translit: 'j', sound: '"j" as in "jam", tighter', group: 'lisan', point: 'lisan-wasat', connects: true,
    technique: [
      'Raise the middle of the tongue and press it fully against the hard palate.',
      'Block the air completely (shiddah), then release it with voice (jahr).',
      'Release cleanly; do not slide into a "zh" sound and do not use the back of the tongue ("g").',
      'Keep the lips neutral, not pushed forward.',
      'With sukoon it bounces (qalqalah): "yajʿal".',
    ],
    sifat: ['jahr', 'shiddah', 'istifal', 'infitah', 'ismat', 'qalqalah'], weight: 'light',
    mistakes: [
      { lang: 'French/Levantine', text: 'A soft "zh" (as in French "je"). Jeem is a complete stop then release.' },
      { lang: 'Egyptian dialect', text: 'A hard "g" (as in "go"). In recitation it is from the middle of the tongue.' },
      { lang: 'English', text: 'Rounding the lips as in English "j". Keep them relaxed.' },
    ],
    similar: ['sheen', 'ya', 'zay'], examples: [r(110, 1, 2, 'jāa'), r(100, 5, 3, 'jamʿan')],
  },
  {
    id: 'hha', char: 'ح', name: 'Ḥa', nameAr: 'حَاء', translit: 'ḥ', sound: 'a strong, raspy breathed "h"', group: 'halq', point: 'halq-wasat', connects: true,
    technique: [
      'Find the middle of the throat: the place that tightens when you whisper "ʿayn" or start to gag gently.',
      'Narrow that part of the throat by tightening its muscles.',
      'Push a strong stream of air through it, like fogging a cold window but with the throat squeezed: a smooth, clean rasp.',
      'No voice (hams), and no scraping at the top of the throat (that would be خ).',
      'Keep it light: the tongue stays down.',
    ],
    sifat: ['hams', 'rikhwah', 'istifal', 'infitah', 'ismat'], weight: 'light',
    mistakes: [
      { lang: 'English/Urdu/Turkish/Persian/Malay', text: 'Saying a soft English "h" (ه): "al-ḥamdu" becomes "al-hamdu". Squeeze the middle of the throat.' },
      { lang: 'All learners', text: 'Scraping it into خ: the friction should be smooth, not gravelly.' },
    ],
    similar: ['ha', 'kha', 'ayn'], examples: [r(1, 2, 1, 'al-ḥamdu'), r(113, 5, 5, 'ḥasada')], nameAudio: r(40, 1, 1, 'Ḥā Mīm'),
  },
  {
    id: 'kha', char: 'خ', name: 'Kha', nameAr: 'خَاء', translit: 'kh', sound: '"ch" in Scottish "loch" / German "Bach"', group: 'halq', point: 'halq-adna', connects: true,
    technique: [
      'Go to the top of the throat, the part closest to the mouth, just below the uvula.',
      'Bring the back of the tongue up near it so air must rub through (rikhwah).',
      'Push breath through without voice (hams): a light scraping sound like clearing the throat softly.',
      'Raise the back of the tongue (istiʿlāʾ): it is always heavy, even with a kasrah (خِ).',
    ],
    sifat: ['hams', 'rikhwah', 'istila', 'infitah', 'ismat'], weight: 'heavy',
    mistakes: [
      { lang: 'English', text: 'Saying "k". Kha never fully closes: air keeps flowing.' },
      { lang: 'All learners', text: 'Making it thin with a kasrah: خِ is still heavy, just a little less than خَ.' },
    ],
    similar: ['hha', 'ghayn', 'kaf'], examples: [r(113, 2, 4, 'khalaqa'), r(97, 3, 3, 'khayrun')],
  },
  {
    id: 'dal', char: 'د', name: 'Dal', nameAr: 'دَال', translit: 'd', sound: '"d" with the tongue at the teeth', group: 'lisan', point: 'lisan-nitiyyah', connects: false,
    technique: [
      'Touch the tip of the tongue where the upper front teeth meet the gum (a little more forward than English "d").',
      'Block the air completely (shiddah).',
      'Release it with the voice on (jahr).',
      'Keep it light; with sukoon add the qalqalah bounce: "aḥad" when stopping.',
    ],
    sifat: ['jahr', 'shiddah', 'istifal', 'infitah', 'ismat', 'qalqalah'], weight: 'light',
    mistakes: [
      { lang: 'Urdu/Hindi', text: 'A retroflex "ḍ" with the tongue curled back.' },
      { lang: 'Arabic dialects/Urdu', text: 'Using a heavy dal in place of ض, or a light ض that sounds like dal.' },
      { lang: 'All learners', text: 'No bounce on dal sakinah (e.g. "aḥad" when stopping).' },
    ],
    similar: ['ta', 'tta', 'dad'], examples: [r(109, 6, 4, 'dīni'), r(1, 4, 3, 'ad-dīni (with shaddah)')],
  },
  {
    id: 'dhal', char: 'ذ', name: 'Dhal', nameAr: 'ذَال', translit: 'dh', sound: '"th" as in "this"', group: 'lisan', point: 'lisan-lithawiyyah', connects: false,
    technique: [
      'Touch the tip of the tongue to the biting edges of the upper front teeth; the tip may show slightly.',
      'Let air flow through the small gap (rikhwah) with the voice on (jahr): "th" as in "this".',
      'Keep the back of the tongue low: it is the light partner of ظ.',
    ],
    sifat: ['jahr', 'rikhwah', 'istifal', 'infitah', 'ismat'], weight: 'light',
    mistakes: [
      { lang: 'Urdu/Persian/Turkish', text: 'Saying "z" ("dhālika" → "zālika"). The tongue must reach the teeth.' },
      { lang: 'Some dialects', text: 'Saying "d" ("dhālika" → "dālika").' },
      { lang: 'All learners', text: 'Making it heavy like ظ.' },
    ],
    similar: ['dha', 'zay', 'tha'], examples: [r(2, 2, 1, 'dhālika'), r(1, 7, 2, 'alladhīna')],
  },
  {
    id: 'ra', char: 'ر', name: 'Ra', nameAr: 'رَاء', translit: 'r', sound: 'a single tapped "r"', group: 'lisan', point: 'lisan-ra', connects: false,
    technique: [
      'Use the tip of the tongue together with a little of its upper surface.',
      'Strike the gum ridge behind the upper front teeth once, slightly further back than for noon.',
      'Voice on (jahr); the sound partly flows (tawassuṭ) and leans back (inḥirāf).',
      'Only ONE tap. Takrīr (rolling) is an attribute you know about in order to minimise it.',
      'Heavy or light depends on its vowel: raise the back of the tongue for a heavy ra (رَ، رُ), keep it low for a light ra (رِ).',
    ],
    sifat: ['jahr', 'tawassut', 'istifal', 'infitah', 'idhlaq', 'inhiraf', 'takrir'], weight: 'depends',
    weightNote: 'Heavy with fatha or dammah, and when sakin after a fatha or dammah. Light with kasrah, and when sakin after an original kasrah in the same word unless a heavy letter follows it (e.g. "firʿawn" is light, "mirṣād" is heavy). When stopping on ra after ya sakinah it is light ("khayr").',
    mistakes: [
      { lang: 'English (US/UK)', text: 'The English "r" never touches the gum. Arabic ra must tap it.' },
      { lang: 'Spanish/Scottish/Italian', text: 'Rolling it several times. One light tap only.' },
      { lang: 'French/German', text: 'A throaty uvular "r" that sounds like غ.' },
    ],
    similar: ['lam', 'ghayn'], examples: [r(1, 2, 3, 'rabbi (heavy)'), r(1, 7, 5, 'ghayri (light, kasrah)')], nameAudio: r(10, 1, 1, 'Alif Lām Rā'),
  },
  {
    id: 'zay', char: 'ز', name: 'Zay', nameAr: 'زَاي', translit: 'z', sound: '"z" as in "zoo"', group: 'lisan', point: 'lisan-asaliyyah', connects: false,
    technique: [
      'Bring the tip of the tongue close to the inner surface of the lower front teeth, with the teeth almost closed.',
      'Push air through the narrow gap with the voice on: a buzzing whistle (ṣafīr), like a bee.',
      'Keep the tongue low and light.',
    ],
    sifat: ['jahr', 'rikhwah', 'istifal', 'infitah', 'ismat', 'safir'], weight: 'light',
    mistakes: [
      { lang: 'Urdu/Persian/Turkish', text: 'Using "z" for ذ and ظ too. Learn the three apart: ز whistles, ذ and ظ use the teeth edges.' },
      { lang: 'All learners', text: 'Losing the voice at the end of a word so it sounds like "s".' },
    ],
    similar: ['dhal', 'dha', 'seen'], examples: [r(99, 1, 2, 'zul\'zilati'), r(91, 9, 4, 'zakkāhā')],
  },
  {
    id: 'seen', char: 'س', name: 'Seen', nameAr: 'سِين', translit: 's', sound: 'a clear "s"', group: 'lisan', point: 'lisan-asaliyyah', connects: true,
    technique: [
      'Place the tip of the tongue near the inner plates of the lower front teeth, teeth nearly closed.',
      'Blow air through the gap without voice: a clean hiss (ṣafīr), like a grasshopper.',
      'Keep the back of the tongue down so it does not become ص.',
    ],
    sifat: ['hams', 'rikhwah', 'istifal', 'infitah', 'ismat', 'safir'], weight: 'light',
    mistakes: [
      { lang: 'All learners', text: 'Making it heavy next to heavy letters or in words like "al-mustaqīm". Seen stays light.' },
      { lang: 'Lisp', text: 'Letting the tongue touch the teeth edges turns it into ث.' },
    ],
    similar: ['sad', 'tha', 'sheen', 'zay'], examples: [r(97, 5, 1, 'salāmun'), r(102, 3, 2, 'sawfa')], nameAudio: r(36, 1, 1, 'Yā Sīn'),
  },
  {
    id: 'sheen', char: 'ش', name: 'Sheen', nameAr: 'شِين', translit: 'sh', sound: '"sh" as in "she"', group: 'lisan', point: 'lisan-wasat', connects: true,
    technique: [
      'Raise the middle of the tongue close to the hard palate without touching it.',
      'Blow air without voice (hams) and let it spread out across the mouth (tafashshī) before it leaves.',
      'Keep the lips relaxed, only slightly forward.',
    ],
    sifat: ['hams', 'rikhwah', 'istifal', 'infitah', 'ismat', 'tafashshi'], weight: 'light',
    mistakes: [
      { lang: 'English', text: 'Pushing the lips far forward as in English "sh". Arabic sheen is flatter.' },
      { lang: 'All learners', text: 'Not letting the air spread, so it sounds like س.' },
    ],
    similar: ['seen', 'jeem'], examples: [r(113, 2, 2, 'sharri'), r(108, 3, 2, 'shāni-aka')],
  },
  {
    id: 'sad', char: 'ص', name: 'Ṣad', nameAr: 'صَاد', translit: 'ṣ', sound: 'a deep, heavy "s"', group: 'lisan', point: 'lisan-asaliyyah', connects: true,
    technique: [
      'Put the tip of the tongue near the inner lower front teeth, exactly as for س.',
      'Now raise the back of the tongue (istiʿlāʾ) and curve its middle up so it covers the palate like a lid (iṭbāq).',
      'Hollow the mouth and blow without voice: a deep, full hiss (ṣafīr), like a goose.',
      'Do not round the lips; the heaviness comes from the tongue, not the lips.',
    ],
    sifat: ['hams', 'rikhwah', 'istila', 'itbaq', 'ismat', 'safir'], weight: 'heavy',
    mistakes: [
      { lang: 'English/Urdu/Turkish/Persian/Malay', text: 'Saying a light س: "ṣirāṭ" becomes "sirāṭ". Raise the back of the tongue.' },
      { lang: 'All learners', text: 'Making the following vowel "o"/"u" by rounding the lips. Keep the vowels pure.' },
    ],
    similar: ['seen', 'zay', 'dad'], examples: [r(1, 7, 1, 'ṣirāṭa'), r(112, 2, 2, 'aṣ-ṣamadu')], nameAudio: r(38, 1, 1, 'Ṣād'),
  },
  {
    id: 'dad', char: 'ض', name: 'Ḍad', nameAr: 'ضَاد', translit: 'ḍ', sound: 'unique to Arabic: a heavy voiced sound along the tongue\'s side', group: 'lisan', point: 'lisan-dad', connects: true,
    technique: [
      'Press one side edge of the tongue (the left is easier for most; both sides is also correct) along the upper molars, from back to front.',
      'Raise the back of the tongue (istiʿlāʾ) and curve its middle up to cover the palate (iṭbāq): very heavy.',
      'Voice on (jahr) and let the sound run forward along the edge of the tongue (istiṭālah) until it nears the front.',
      'The tip of the tongue should NOT touch the edges of the front teeth (that is ظ) and the sound must not stop abruptly like a dal.',
      'This sound is so special that Arabic is called "the language of the ḍād" (lughat aḍ-ḍād).',
    ],
    sifat: ['jahr', 'rikhwah', 'istila', 'itbaq', 'ismat', 'istitalah'], weight: 'heavy',
    mistakes: [
      { lang: 'English/Urdu/Persian/Turkish', text: 'Saying "d" or "z". "aḍ-ḍāllīn" must not become "ad-dālīn" or "az-zālīn".' },
      { lang: 'Arabic dialects', text: 'Turning it into a heavy dal (a full stop) or into ظ.' },
      { lang: 'All learners', text: 'Using the front of the tongue instead of its side.' },
    ],
    similar: ['dal', 'dha', 'zay'], examples: [r(1, 7, 9, 'aḍ-ḍāllīn'), r(100, 1, 2, 'ḍabḥan')],
  },
  {
    id: 'tta', char: 'ط', name: 'Ṭa', nameAr: 'طَاء', translit: 'ṭ', sound: 'a deep, heavy "t"', group: 'lisan', point: 'lisan-nitiyyah', connects: true,
    technique: [
      'Press the tip of the tongue where the upper front teeth meet the gum, like ت.',
      'At the same time raise the back of the tongue (istiʿlāʾ) and curve its middle up against the palate (iṭbāq). It is the heaviest letter.',
      'Block the air completely (shiddah) and release with voice (jahr), not with a breathy puff.',
      'With sukoon it bounces (qalqalah), e.g. when stopping on a word ending in ط.',
    ],
    sifat: ['jahr', 'shiddah', 'istila', 'itbaq', 'ismat', 'qalqalah'], weight: 'heavy',
    mistakes: [
      { lang: 'English/Urdu/Turkish/Malay', text: 'Saying a light, breathy "t" (ت). Raise the back of the tongue and hollow the mouth.' },
      { lang: 'All learners', text: 'Voicing it into a heavy "d" (ض-like). Its release is crisp, not stretched.' },
    ],
    similar: ['ta', 'dal'], examples: [r(105, 3, 3, 'ṭayran'), r(107, 3, 4, 'ṭaʿāmi')], nameAudio: r(20, 1, 1, 'Ṭā Hā'),
  },
  {
    id: 'dha', char: 'ظ', name: 'Ẓa', nameAr: 'ظَاء', translit: 'ẓ', sound: 'a heavy "th" as in "this"', group: 'lisan', point: 'lisan-lithawiyyah', connects: true,
    technique: [
      'Touch the tip of the tongue to the biting edges of the upper front teeth, exactly as for ذ.',
      'Raise the back of the tongue (istiʿlāʾ) and curve its middle up to the palate (iṭbāq).',
      'Voice on (jahr) and let the sound flow (rikhwah): a full, deep "th".',
    ],
    sifat: ['jahr', 'rikhwah', 'istila', 'itbaq', 'ismat'], weight: 'heavy',
    mistakes: [
      { lang: 'Urdu/Persian/Turkish', text: 'Saying "z" ("ẓahraka" → "zahraka").' },
      { lang: 'All learners', text: 'Making it light like ذ, or moving the tongue to the side so it sounds like ض.' },
    ],
    similar: ['dhal', 'dad', 'zay'], examples: [r(94, 3, 3, 'ẓahraka'), r(2, 255, 50, 'al-ʿaẓīmu')],
  },
  {
    id: 'ayn', char: 'ع', name: 'ʿAyn', nameAr: 'عَيْن', translit: 'ʿ', sound: 'a voiced squeeze in the middle of the throat', group: 'halq', point: 'halq-wasat', connects: true,
    technique: [
      'Go to the middle of the throat, the same place as ح.',
      'Tighten (squeeze) that part of the throat, the feeling of starting to gag very gently.',
      'Push the voice through the narrowed throat (jahr): a strained, "pressed" voiced sound.',
      'It is between blocked and flowing (tawassuṭ): it is neither a hamzah stop nor a plain vowel.',
      'Keep the tongue and jaw relaxed and low.',
    ],
    sifat: ['jahr', 'tawassut', 'istifal', 'infitah', 'ismat'], weight: 'light',
    mistakes: [
      { lang: 'English/Urdu/Turkish/Persian/Malay', text: 'Replacing it with a vowel or hamzah: "al-ʿālamīn" becomes "al-ālamīn". The throat must tighten.' },
      { lang: 'All learners', text: 'Overdoing it into a croak, or turning it into ح by letting air through without voice.' },
    ],
    similar: ['hamzah', 'hha'], examples: [r(1, 7, 4, 'ʿalayhim'), r(1, 2, 4, 'al-ʿālamīna')], nameAudio: r(42, 2, 1, 'ʿAyn Sīn Qāf'),
  },
  {
    id: 'ghayn', char: 'غ', name: 'Ghayn', nameAr: 'غَيْن', translit: 'gh', sound: 'like gargling, or a French "r"', group: 'halq', point: 'halq-adna', connects: true,
    technique: [
      'Go to the TOP of the throat, the part closest to the mouth, just under the uvula.',
      'Raise the back of the tongue toward that point, leaving a small gap.',
      'Turn the voice on (jahr) and let air rub through the gap (rikhwah): a soft gargle.',
      'Keep the back of the tongue raised (istiʿlāʾ): ghayn is always heavy.',
    ],
    sifat: ['jahr', 'rikhwah', 'istila', 'infitah', 'ismat'], weight: 'heavy',
    mistakes: [
      { lang: 'English/Urdu/Turkish', text: 'Saying "g": "ghayri" becomes "gayri". Ghayn never fully closes.' },
      { lang: 'All learners', text: 'Dropping the voice so it becomes خ, or making it thin with a kasrah.' },
    ],
    similar: ['kha', 'qaf', 'ra'], examples: [r(1, 7, 5, 'ghayri'), r(113, 3, 3, 'ghāsiqin')],
  },
  {
    id: 'fa', char: 'ف', name: 'Fa', nameAr: 'فَاء', translit: 'f', sound: '"f" as in "fun"', group: 'shafatan', point: 'shafah-fa', connects: true,
    technique: [
      'Rest the edges of the upper front teeth on the wet INSIDE of the lower lip.',
      'Blow air through without voice (hams, rikhwah).',
      'Keep it light and do not let the lips close.',
    ],
    sifat: ['hams', 'rikhwah', 'istifal', 'infitah', 'idhlaq'], weight: 'light',
    mistakes: [
      { lang: 'All learners', text: 'Voicing it into "v" (which is not in Arabic).' },
      { lang: 'All learners', text: 'Using the dry outer part of the lip, which gives a weak sound.' },
    ],
    similar: ['tha', 'ba'], examples: [r(113, 1, 4, 'al-falaqi'), r(108, 2, 1, 'faṣalli')],
  },
  {
    id: 'qaf', char: 'ق', name: 'Qaf', nameAr: 'قَاف', translit: 'q', sound: 'a deep "k" from the very back', group: 'lisan', point: 'lisan-qaf', connects: true,
    technique: [
      'Lift the deepest part of the back of the tongue to the soft palate, just above the uvula (deeper than for ك).',
      'Press firmly so the air is completely blocked (shiddah).',
      'Release with voice (jahr), not with a puff of air: a deep "pop" with a hollow, heavy mouth (istiʿlāʾ).',
      'With sukoon it bounces (qalqalah): "qul", and "al-falaq" when stopping.',
    ],
    sifat: ['jahr', 'shiddah', 'istila', 'infitah', 'ismat', 'qalqalah'], weight: 'heavy',
    mistakes: [
      { lang: 'English/Urdu/Turkish/Malay', text: 'Saying a light "k" (ك). Go further back and keep it heavy.' },
      { lang: 'Arabic dialects', text: 'Replacing it with a hamzah or with "g".' },
      { lang: 'All learners', text: 'Breathing after it like ك. Qaf has no breath (jahr).' },
    ],
    similar: ['kaf', 'ghayn'], examples: [r(112, 1, 1, 'qul'), r(97, 1, 5, 'al-qadri')], nameAudio: r(50, 1, 1, 'Qāf'),
  },
  {
    id: 'kaf', char: 'ك', name: 'Kaf', nameAr: 'كَاف', translit: 'k', sound: '"k" as in "kite"', group: 'lisan', point: 'lisan-kaf', connects: true,
    technique: [
      'Raise the back of the tongue, a little forward of the qaf point, to the palate.',
      'Block the air (shiddah) and release.',
      'Let a light breath follow (hams), clearly heard when it has sukoon (e.g. at the end of words ending in كْ).',
      'Keep it light: the tongue does not hollow the mouth.',
    ],
    sifat: ['hams', 'shiddah', 'istifal', 'infitah', 'ismat'], weight: 'light',
    mistakes: [
      { lang: 'All learners', text: 'Making it heavy like ق next to heavy letters.' },
      { lang: 'All learners', text: 'Swallowing the breath of kaf sakinah, or adding a qalqalah bounce.' },
    ],
    similar: ['qaf', 'kha'], examples: [r(105, 1, 3, 'kayfa'), r(108, 1, 3, 'al-kawthara')], nameAudio: r(19, 1, 1, 'Kāf Hā Yā ʿAyn Ṣād'),
  },
  {
    id: 'lam', char: 'ل', name: 'Lam', nameAr: 'لَام', translit: 'l', sound: 'a clear "l" as in "leaf"', group: 'lisan', point: 'lisan-lam', connects: true,
    technique: [
      'Place the front rims of the tongue (its tip and front edges) on the gum behind the upper front teeth.',
      'Turn the voice on and let the sound flow around the sides of the tongue (inḥirāf).',
      'Keep it light and clear, like the "l" in "leaf", never the dark "l" of "full".',
      'Exception: the lam of the word Allah (اللَّه) is heavy after a fatha or dammah, and light after a kasrah.',
    ],
    sifat: ['jahr', 'tawassut', 'istifal', 'infitah', 'idhlaq', 'inhiraf'], weight: 'depends',
    weightNote: 'Every lam is light except the lam in the name Allah (and Allāhumma) when the vowel before it is a fatha or dammah: "huwa Allāhu" (heavy). After a kasrah it is light: "bismi-llāhi".',
    mistakes: [
      { lang: 'English', text: 'Using a dark "l" everywhere. Arabic lam is light except in "Allah".' },
      { lang: 'All learners', text: 'Making the lam of Allah light after a fatha/dammah, or heavy after a kasrah.' },
    ],
    similar: ['noon', 'ra'], examples: [r(112, 3, 1, 'lam'), r(1, 2, 2, 'lillāhi (light lam of Allah)')], nameAudio: r(2, 1, 1, 'Alif Lām Mīm'),
  },
  {
    id: 'meem', char: 'م', name: 'Meem', nameAr: 'مِيم', translit: 'm', sound: '"m" as in "moon"', group: 'shafatan', point: 'shafatan', connects: true,
    technique: [
      'Close the lips gently using their dry, outer parts (lighter than for ب).',
      'Turn the voice on and let it flow through the nose (ghunnah).',
      'With shaddah (مّ) hold the nasal sound for 2 counts.',
      'Meem sakinah before ب is hidden (ikhfāʾ shafawī) with a light lip closure and ghunnah.',
    ],
    sifat: ['jahr', 'tawassut', 'istifal', 'infitah', 'idhlaq', 'ghunnah'], weight: 'light',
    mistakes: [
      { lang: 'All learners', text: 'Cutting the ghunnah of مّ short ("thumma" needs 2 counts of nasal sound).' },
      { lang: 'All learners', text: 'Pressing the lips hard, which turns meem into ب.' },
    ],
    similar: ['ba', 'noon'], examples: [r(114, 2, 1, 'maliki'), r(113, 2, 1, 'min')], nameAudio: r(2, 1, 1, 'Alif Lām Mīm'),
  },
  {
    id: 'noon', char: 'ن', name: 'Noon', nameAr: 'نُون', translit: 'n', sound: '"n" as in "noon"', group: 'lisan', point: 'lisan-noon', connects: true,
    technique: [
      'Touch the tip of the tongue to the gum behind the upper two front teeth (just below the lam point).',
      'Turn the voice on and let the sound pass through the nose (ghunnah).',
      'With shaddah (نّ) hold the nasal sound for 2 counts.',
      'Noon sakinah and tanween change with the next letter: clear (iẓhār), merged (idghām), turned to meem (iqlāb) or hidden (ikhfāʾ).',
    ],
    sifat: ['jahr', 'tawassut', 'istifal', 'infitah', 'idhlaq', 'ghunnah'], weight: 'light',
    mistakes: [
      { lang: 'French/Portuguese', text: 'Nasalising the vowel instead of saying a clear noon.' },
      { lang: 'All learners', text: 'Rushing the ghunnah of نّ ("an-nās" needs a full 2-count ghunnah).' },
    ],
    similar: ['lam', 'meem'], examples: [r(1, 5, 2, 'naʿbudu'), r(114, 1, 4, 'an-nāsi (with ghunnah)')], nameAudio: r(68, 1, 1, 'Nūn'),
  },
  {
    id: 'ha', char: 'ه', name: 'Ha', nameAr: 'هَاء', translit: 'h', sound: '"h" as in "house", from deeper', group: 'halq', point: 'halq-aqsa', connects: true,
    technique: [
      'It comes from the deepest part of the throat, the same place as hamzah.',
      'Instead of closing the vocal cords, keep them open and let a soft breath flow out (hams, rikhwah).',
      'Make the breath audible even at the end of a word or with sukoon (e.g. "ihdinā", and when stopping on a final ه).',
      'Keep it light and relaxed: no squeezing (that would be ح).',
    ],
    sifat: ['hams', 'rikhwah', 'istifal', 'infitah', 'ismat'], weight: 'light',
    mistakes: [
      { lang: 'English/French', text: 'Dropping it, especially at the end of words or with sukoon ("ihdinā" → "idinā"). French speakers often drop "h" entirely.' },
      { lang: 'All learners', text: 'Squeezing it into ح.' },
    ],
    similar: ['hha', 'hamzah'], examples: [r(112, 1, 2, 'huwa'), r(1, 6, 1, 'ihdinā (ha with sukoon)')], nameAudio: r(20, 1, 1, 'Ṭā Hā'),
  },
  {
    id: 'waw', char: 'و', name: 'Waw', nameAr: 'وَاو', translit: 'w / ū', sound: '"w" as in "water", or long "oo"', group: 'shafatan', point: 'shafatan', connects: false,
    technique: [
      'As a consonant (with a vowel): round and push the lips forward, leaving an opening; the lips do not touch.',
      'Turn the voice on (jahr) and let the sound flow (rikhwah), like "w" in "water".',
      'As a madd letter (sakin after a dammah, e.g. ـُو) it comes from the jawf: hold "oo" for 2 counts.',
      'As a līn letter (sakin after a fatha, e.g. خَوْف, يَوْم) it glides smoothly: "aw".',
    ],
    sifat: ['jahr', 'rikhwah', 'istifal', 'infitah', 'ismat', 'leen'], weight: 'light',
    mistakes: [
      { lang: 'Turkish/German/Urdu/Persian', text: 'Saying "v". The upper teeth must not touch the lip.' },
      { lang: 'All learners', text: 'Not rounding the lips enough, or shortening the madd ū.' },
    ],
    similar: ['ba', 'fa'], examples: [r(112, 3, 3, 'walam'), r(1, 4, 2, 'yawmi (waw līn)')],
  },
  {
    id: 'ya', char: 'ي', name: 'Ya', nameAr: 'يَاء', translit: 'y / ī', sound: '"y" as in "yes", or long "ee"', group: 'lisan', point: 'lisan-wasat', connects: true,
    technique: [
      'As a consonant (with a vowel): raise the middle of the tongue toward the hard palate, leaving a gap.',
      'Voice on (jahr), letting the sound flow (rikhwah): "y" as in "yes".',
      'As a madd letter (sakin after a kasrah, ـِي) it comes from the jawf: hold "ee" for 2 counts.',
      'As a līn letter (sakin after a fatha, e.g. عَلَيْهِمْ, خَيْر) it glides: "ay".',
    ],
    sifat: ['jahr', 'rikhwah', 'istifal', 'infitah', 'ismat', 'leen'], weight: 'light',
    mistakes: [
      { lang: 'All learners', text: 'Shortening the madd ī, or turning "ay" (līn) into "ee".' },
      { lang: 'All learners', text: 'Pressing the tongue to the palate so it becomes ج.' },
    ],
    similar: ['jeem', 'sheen'], examples: [r(112, 3, 2, 'yalid'), r(1, 4, 2, 'yawmi')], nameAudio: r(36, 1, 1, 'Yā Sīn'),
  },
]

export const letterById = (id: string) => LETTERS.find((l) => l.id === id) ?? null
export const letterByChar = (c: string) => LETTERS.find((l) => l.char === c) ?? null

export function formsOf(l: Letter) {
  const c = l.char
  if (l.id === 'hamzah') return { isolated: 'ء', initial: 'أ', medial: 'ـئـ', final: 'ـأ' }
  if (!l.connects) return { isolated: c, initial: c, medial: `ـ${c}`, final: `ـ${c}` }
  return { isolated: c, initial: `${c}ـ`, medial: `ـ${c}ـ`, final: `ـ${c}` }
}

export const isHeavy = (l: Letter) => l.weight === 'heavy'
export const pointById = (id: PointId) => POINTS.find((p) => p.id === id)!

export const CONFUSABLE = ['hha', 'ha', 'ayn', 'hamzah', 'qaf', 'kaf', 'sad', 'seen', 'tta', 'ta', 'dad', 'dha', 'dhal', 'zay', 'tha', 'ghayn', 'kha', 'ra']

export interface MinimalPair { a: string; b: string; tip: string }
export const MINIMAL_PAIRS: MinimalPair[] = [
  { a: 'hha', b: 'ha', tip: 'ح is squeezed from the middle of the throat; ه is a soft breath from the deepest part.' },
  { a: 'ayn', b: 'hamzah', tip: 'ع is a voiced squeeze; ء is a quick stop and release.' },
  { a: 'qaf', b: 'kaf', tip: 'ق is deep and heavy with no breath; ك is lighter, further forward, with a puff of air.' },
  { a: 'sad', b: 'seen', tip: 'ص is heavy with the tongue raised; س is light.' },
  { a: 'tta', b: 'ta', tip: 'ط is heavy and voiced; ت is light and breathy.' },
  { a: 'dha', b: 'dhal', tip: 'Same point. ظ is heavy, ذ is light.' },
  { a: 'dhal', b: 'zay', tip: 'ذ uses the edges of the teeth; ز whistles behind them.' },
  { a: 'tha', b: 'seen', tip: 'ث touches the teeth edges; س whistles behind the lower teeth.' },
  { a: 'dad', b: 'dal', tip: 'ض runs along the side of the tongue and is heavy; د is a light stop at the teeth.' },
  { a: 'dad', b: 'dha', tip: 'ض uses the side of the tongue; ظ the tip at the teeth edges.' },
  { a: 'ghayn', b: 'kha', tip: 'Same point. غ is voiced (gargle); خ is breathy.' },
  { a: 'kha', b: 'hha', tip: 'خ scrapes at the top of the throat; ح is a smooth squeeze in the middle.' },
  { a: 'ghayn', b: 'qaf', tip: 'غ flows; ق is a complete stop.' },
]

export const MUQATTAAT: { ref: WordRef; letters: string; names: string }[] = [
  { ref: r(2, 1, 1), letters: 'ا ل م', names: 'Alif Lām Mīm' },
  { ref: r(38, 1, 1), letters: 'ص', names: 'Ṣād' },
  { ref: r(50, 1, 1), letters: 'ق', names: 'Qāf' },
  { ref: r(68, 1, 1), letters: 'ن', names: 'Nūn' },
  { ref: r(20, 1, 1), letters: 'ط ه', names: 'Ṭā Hā' },
  { ref: r(36, 1, 1), letters: 'ي س', names: 'Yā Sīn' },
  { ref: r(40, 1, 1), letters: 'ح م', names: 'Ḥā Mīm' },
  { ref: r(19, 1, 1), letters: 'ك ه ي ع ص', names: 'Kāf Hā Yā ʿAyn Ṣād' },
  { ref: r(26, 1, 1), letters: 'ط س م', names: 'Ṭā Sīn Mīm' },
  { ref: r(42, 2, 1), letters: 'ع س ق', names: 'ʿAyn Sīn Qāf' },
  { ref: r(10, 1, 1), letters: 'ا ل ر', names: 'Alif Lām Rā' },
]

export const HARAKAT = [
  { id: 'fatha', mark: 'َ', name: 'Fatḥah', sound: 'a', desc: 'A short "a", written as a small slash above the letter. Open the mouth.' },
  { id: 'kasra', mark: 'ِ', name: 'Kasrah', sound: 'i', desc: 'A short "i", written as a slash below the letter. Lower the jaw slightly, lips spread.' },
  { id: 'damma', mark: 'ُ', name: 'Ḍammah', sound: 'u', desc: 'A short "u", a small waw above the letter. Round the lips.' },
  { id: 'sukun', mark: 'ْ', name: 'Sukūn', sound: '', desc: 'No vowel: the letter stops. Join it to the vowel before it.' },
  { id: 'fathatan', mark: 'ً', name: 'Tanwīn fatḥ', sound: 'an', desc: 'Double fatḥah: "an" (a hidden noon sakinah at the end of a word).' },
  { id: 'kasratan', mark: 'ٍ', name: 'Tanwīn kasr', sound: 'in', desc: 'Double kasrah: "in".' },
  { id: 'dammatan', mark: 'ٌ', name: 'Tanwīn ḍamm', sound: 'un', desc: 'Double ḍammah: "un".' },
  { id: 'shadda', mark: 'ّ', name: 'Shaddah', sound: '×2', desc: 'The letter is doubled: once with sukoon, then again with the vowel.' },
] as const
