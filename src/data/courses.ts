
export type Ref = [number, number, number]

export type Block =
  | { t: 'text'; text: string }
  | { t: 'tip'; text: string }
  | { t: 'letters'; items: string[]; caption?: string }
  | { t: 'word'; ref: Ref; caption?: string }
  | { t: 'ayah'; key: string; caption?: string; tajweed?: boolean }
  | { t: 'table'; head?: string[]; rows: string[][] }
  | { t: 'link'; to: string; label: string }

export type Exercise =
  | { t: 'mcq'; q: string; options: string[]; answer: number; arabic?: boolean; explain?: string }
  | { t: 'tf'; q: string; answer: boolean; explain?: string }
  | { t: 'listen'; q: string; ref: Ref; options: string[]; answer: number; arabic?: boolean; explain?: string }
  | { t: 'match'; q: string; pairs: [string, string][] }
  | { t: 'rule'; key: string; rule: string; explain?: string }

export interface Lesson { id: string; title: string; emoji: string; xp: number; minutes: number; summary: string; blocks: Block[]; exercises: Exercise[] }

export type Track = 'beginner' | 'intermediate' | 'advanced' | 'basics' | 'arabic'

export interface Course { id: string; track: Track; title: string; subtitle: string; emoji: string; color: 'brand' | 'gold' | 'blue' | 'purple' | 'rose' | 'teal'; lessons: Lesson[] }

export const TRACKS: { id: Track; name: string; desc: string; emoji: string }[] = [
  { id: 'beginner', name: 'Beginner', desc: 'Read Arabic from zero, Noorani Qāʿidah style', emoji: '🌱' },
  { id: 'intermediate', name: 'Intermediate', desc: 'Makharij, ṣifāt and the core tajweed rules', emoji: '🌿' },
  { id: 'advanced', name: 'Advanced', desc: 'Madd ranks, idghām types, hidden mistakes', emoji: '🌳' },
  { id: 'basics', name: 'Islamic Basics', desc: 'Pillars, wuḍūʾ, ṣalāh, fasting, zakāh, ḥajj, adab', emoji: '🕌' },
  { id: 'arabic', name: 'Quranic Arabic', desc: 'Frequent words, roots, pronouns and verbs', emoji: '📖' },
]

const L = (l: Lesson) => l

const beginner: Course = {
  id: 'qaida', track: 'beginner', title: 'Read the Quran from Zero', subtitle: 'Letters → harakat → words → Al-Fātiḥah', emoji: '🌱', color: 'brand',
  lessons: [
    L({
      id: 'letters-1', title: 'Letters: Alif to Khāʾ', emoji: '🔤', xp: 15, minutes: 6, summary: 'Meet the first seven letters.',
      blocks: [
        { t: 'text', text: 'Arabic is read from **right to left**. The alphabet has 28 letters, plus the hamzah (ء). Many letters share a shape and differ only by their **dots**.' },
        { t: 'letters', items: ['ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ'], caption: 'Alif · Bā · Tā · Thā · Jīm · Ḥā · Khā' },
        { t: 'tip', text: 'ب has one dot below, ت two dots above, ث three dots above. ج has a dot inside, ح none, خ a dot on top.' },
        { t: 'word', ref: [1, 1, 1], caption: 'bismi starts with ب' },
        { t: 'word', ref: [1, 2, 1], caption: 'al-ḥamdu has ح from the middle of the throat' },
        { t: 'link', to: '/learn/letters', label: 'Open the letters explorer' },
      ],
      exercises: [
        { t: 'mcq', q: 'Which letter is Bā?', options: ['ت', 'ب', 'ث', 'ن'], answer: 1, arabic: true, explain: 'Bā has one dot below.' },
        { t: 'mcq', q: 'Which letter has THREE dots?', options: ['ث', 'ت', 'ب', 'خ'], answer: 0, arabic: true },
        { t: 'mcq', q: 'Which letter is Khā?', options: ['ح', 'ج', 'خ', 'ع'], answer: 2, arabic: true, explain: 'Khā has a dot above.' },
        { t: 'listen', q: 'Listen: which letter does this word start with?', ref: [1, 1, 1], options: ['ت', 'ب', 'ن', 'ي'], answer: 1, arabic: true },
        { t: 'tf', q: 'Arabic is read from left to right.', answer: false, explain: 'Right to left.' },
      ],
    }),
    L({
      id: 'letters-2', title: 'Letters: Dāl to Ḍād', emoji: '🔡', xp: 15, minutes: 6, summary: 'Eight more letters, including the special ḍād.',
      blocks: [
        { t: 'letters', items: ['د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص', 'ض'], caption: 'Dāl · Dhāl · Rā · Zāy · Sīn · Shīn · Ṣād · Ḍād' },
        { t: 'text', text: 'Pairs again differ by dots: **د / ذ**, **ر / ز**, **س / ش**, **ص / ض**. Ṣād and Ḍād are **heavy** letters: the back of the tongue rises and the mouth feels full.' },
        { t: 'word', ref: [97, 5, 1], caption: 'salāmun: light س' },
        { t: 'word', ref: [1, 7, 1], caption: 'ṣirāṭa: heavy ص' },
        { t: 'tip', text: 'Arabic is called "the language of the ḍād" because ض is so unique. See how to make it on its letter page.' },
        { t: 'link', to: '/learn/letters/dad', label: 'How to pronounce ض' },
      ],
      exercises: [
        { t: 'mcq', q: 'Which letter is Shīn?', options: ['س', 'ش', 'ص', 'ض'], answer: 1, arabic: true },
        { t: 'mcq', q: 'Which letter is Zāy?', options: ['ر', 'ذ', 'ز', 'د'], answer: 2, arabic: true },
        { t: 'listen', q: 'Heavy or light? Which letter starts this word?', ref: [1, 7, 1], options: ['س', 'ص'], answer: 1, arabic: true, explain: 'ṣirāṭ: a heavy ṣād.' },
        { t: 'match', q: 'Match each letter to its name', pairs: [['د', 'Dāl'], ['ذ', 'Dhāl'], ['ص', 'Ṣād'], ['ض', 'Ḍād']] },
      ],
    }),
    L({
      id: 'letters-3', title: 'Letters: Ṭāʾ to Yāʾ', emoji: '✨', xp: 15, minutes: 6, summary: 'The last thirteen letters.',
      blocks: [
        { t: 'letters', items: ['ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي'], caption: 'Ṭā · Ẓā · ʿAyn · Ghayn · Fā · Qāf · Kāf · Lām · Mīm · Nūn · Hā · Wāw · Yā' },
        { t: 'text', text: 'Watch for **ف** (one dot) vs **ق** (two dots), and **ع** (no dot) vs **غ** (one dot). The hamzah **ء** is a little extra letter that can sit alone or on a seat (أ إ ؤ ئ).' },
        { t: 'word', ref: [112, 1, 1], caption: 'qul: deep, heavy ق' },
        { t: 'word', ref: [1, 7, 5], caption: 'ghayri: غ from the top of the throat' },
        { t: 'word', ref: [1, 7, 4], caption: 'ʿalayhim: ع from the middle of the throat' },
      ],
      exercises: [
        { t: 'mcq', q: 'Which letter is Qāf?', options: ['ف', 'ق', 'ك', 'غ'], answer: 1, arabic: true, explain: 'Qāf has two dots; Fā has one.' },
        { t: 'mcq', q: 'Which letter is Ghayn?', options: ['ع', 'غ', 'ح', 'خ'], answer: 1, arabic: true },
        { t: 'listen', q: 'Which letter starts this word?', ref: [112, 1, 1], options: ['ك', 'ق'], answer: 1, arabic: true },
        { t: 'listen', q: 'Which letter starts this word?', ref: [1, 7, 4], options: ['ع', 'ء', 'ه'], answer: 0, arabic: true },
        { t: 'match', q: 'Match the letters', pairs: [['ط', 'Ṭā'], ['ع', 'ʿAyn'], ['ن', 'Nūn'], ['ي', 'Yā']] },
      ],
    }),
    L({
      id: 'forms', title: 'Joining letters', emoji: '🔗', xp: 15, minutes: 7, summary: 'Start, middle and end shapes.',
      blocks: [
        { t: 'text', text: 'Most letters have **four shapes**: alone, at the start, in the middle, and at the end of a word. Usually the shape keeps its "head" and drops its "tail" when it joins.' },
        { t: 'table', head: ['End', 'Middle', 'Start', 'Alone'], rows: [['ـب', 'ـبـ', 'بـ', 'ب'], ['ـع', 'ـعـ', 'عـ', 'ع'], ['ـه', 'ـهـ', 'هـ', 'ه'], ['ـي', 'ـيـ', 'يـ', 'ي']] },
        { t: 'text', text: 'Six letters **never join to the next letter**: **ا د ذ ر ز و**. After them the word "breaks" and the next letter starts fresh.' },
        { t: 'letters', items: ['ا', 'د', 'ذ', 'ر', 'ز', 'و'], caption: 'Non-joining letters' },
        { t: 'word', ref: [1, 4, 3], caption: 'ad-dīni: see how د does not join forward' },
        { t: 'link', to: '/learn/letters', label: 'Practise forms (Forms tab)' },
      ],
      exercises: [
        { t: 'mcq', q: 'Which letter never joins to the letter after it?', options: ['ب', 'ر', 'م', 'ك'], answer: 1, arabic: true },
        { t: 'mcq', q: 'What is the middle form of ع?', options: ['عـ', 'ـعـ', 'ـع', 'ع'], answer: 1, arabic: true },
        { t: 'tf', q: 'و joins to the letter after it.', answer: false, explain: 'و is one of the six non-joining letters.' },
        { t: 'mcq', q: 'Which is the START form of ه?', options: ['ـه', 'هـ', 'ـهـ', 'ة'], answer: 1, arabic: true },
      ],
    }),
    L({
      id: 'harakat', title: 'Short vowels', emoji: '🎵', xp: 15, minutes: 6, summary: 'Fatḥah, kasrah and ḍammah.',
      blocks: [
        { t: 'text', text: 'Letters are consonants. Small marks called **ḥarakāt** add the vowel: **fatḥah** (a) above, **kasrah** (i) below, **ḍammah** (u) above like a tiny wāw.' },
        { t: 'letters', items: ['بَ', 'بِ', 'بُ'], caption: 'ba · bi · bu' },
        { t: 'letters', items: ['كَ', 'كِ', 'كُ', 'قَ', 'قِ', 'قُ'], caption: 'ka ki ku · qa qi qu' },
        { t: 'tip', text: 'Keep vowels short and pure: one quick beat. Heavy letters (like ق) colour the vowel darker; light letters keep it thin.' },
        { t: 'word', ref: [113, 2, 4], caption: 'kha-la-qa: three fatḥahs' },
        { t: 'link', to: '/learn/letters', label: 'Harakat drill (Harakat tab)' },
      ],
      exercises: [
        { t: 'mcq', q: 'How do you read بِ ?', options: ['ba', 'bi', 'bu', 'b'], answer: 1 },
        { t: 'mcq', q: 'How do you read كُ ?', options: ['ka', 'ki', 'ku', 'kan'], answer: 2 },
        { t: 'mcq', q: 'Which mark makes the sound "a"?', options: ['Kasrah', 'Fatḥah', 'Ḍammah', 'Sukūn'], answer: 1 },
        { t: 'listen', q: 'Listen: kha-la-qa. How many fatḥahs?', ref: [113, 2, 4], options: ['1', '2', '3'], answer: 2 },
      ],
    }),
    L({
      id: 'tanween', title: 'Tanwīn', emoji: '〰️', xp: 15, minutes: 5, summary: 'Double vowels: an, in, un.',
      blocks: [
        { t: 'text', text: '**Tanwīn** is a doubled vowel at the end of a word. It adds an "n" sound: **-an**, **-in**, **-un**. It is really a hidden nūn sākinah.' },
        { t: 'letters', items: ['بً', 'بٍ', 'بٌ'], caption: 'ban · bin · bun' },
        { t: 'tip', text: 'Tanwīn fatḥ is usually written with an extra alif: ـًا. When you stop on it you say a long "ā" instead of "an".' },
        { t: 'word', ref: [112, 1, 4], caption: 'aḥadun ends in tanwīn ḍamm' },
        { t: 'word', ref: [97, 5, 1], caption: 'salāmun' },
      ],
      exercises: [
        { t: 'mcq', q: 'How do you read بٍ ?', options: ['ban', 'bin', 'bun', 'bi'], answer: 1 },
        { t: 'mcq', q: 'Tanwīn adds which sound?', options: ['m', 'n', 'h', 'ā'], answer: 1 },
        { t: 'tf', q: 'When stopping on tanwīn fatḥ (ـًا) you say "ā".', answer: true },
        { t: 'listen', q: 'Which tanwīn ends this word?', ref: [112, 1, 4], options: ['-an', '-in', '-un'], answer: 2 },
      ],
    }),
    L({
      id: 'sukun-shadda', title: 'Sukūn & shaddah', emoji: '⭕', xp: 20, minutes: 7, summary: 'Stopping a letter and doubling it.',
      blocks: [
        { t: 'text', text: '**Sukūn** ( ْ ) means the letter has no vowel: join it to the vowel before it. **Shaddah** ( ّ ) doubles a letter: say it once with sukūn, then again with its vowel.' },
        { t: 'letters', items: ['أَبْ', 'أَبَّ'], caption: 'ab · abba' },
        { t: 'word', ref: [112, 1, 1], caption: 'qul: lām with sukūn' },
        { t: 'word', ref: [111, 1, 1], caption: 'tab-bat: shaddah on bā, sukūn on the last tā' },
        { t: 'tip', text: 'A shaddah on نّ or مّ also brings a 2-beat ghunnah (nasal sound), as in "an-nās".' },
        { t: 'word', ref: [114, 1, 4], caption: 'an-nāsi: shaddah on nūn with ghunnah' },
      ],
      exercises: [
        { t: 'mcq', q: 'What does a sukūn mean?', options: ['Double the letter', 'No vowel', 'Long vowel', 'Silent letter'], answer: 1 },
        { t: 'mcq', q: 'How do you read أَمَّ ?', options: ['ama', 'amma', 'am', 'amā'], answer: 1 },
        { t: 'listen', q: 'Listen: which letter has the shaddah?', ref: [111, 1, 1], options: ['ت', 'ب'], answer: 1, arabic: true },
        { t: 'tf', q: 'A shaddah on nūn comes with a nasal ghunnah.', answer: true },
      ],
    }),
    L({
      id: 'madd-letters', title: 'Long vowels', emoji: '📏', xp: 20, minutes: 7, summary: 'Alif, wāw and yāʾ stretch the vowel.',
      blocks: [
        { t: 'text', text: 'The three **madd letters** stretch a vowel to **2 beats**: **ا** after fatḥah (ā), **و** with sukūn after ḍammah (ū), **ي** with sukūn after kasrah (ī).' },
        { t: 'letters', items: ['بَا', 'بُو', 'بِي'], caption: 'bā · bū · bī' },
        { t: 'tip', text: 'The Quran also uses a small "dagger alif" ( ٰ ) above a letter. It is read as a long ā too.' },
        { t: 'word', ref: [114, 1, 4], caption: 'an-nās: long ā' },
        { t: 'word', ref: [112, 3, 4], caption: 'yūlad: long ū' },
        { t: 'word', ref: [1, 4, 3], caption: 'ad-dīni: long ī' },
        { t: 'word', ref: [1, 4, 1], caption: 'māliki: dagger alif' },
      ],
      exercises: [
        { t: 'mcq', q: 'How long is a natural madd?', options: ['1 beat', '2 beats', '4 beats', '6 beats'], answer: 1 },
        { t: 'mcq', q: 'Which makes "ū"?', options: ['ـَا', 'ـُو', 'ـِي', 'ـْ'], answer: 1, arabic: true },
        { t: 'listen', q: 'Which long vowel do you hear in this word?', ref: [1, 4, 3], options: ['ā', 'ī', 'ū'], answer: 1 },
        { t: 'tf', q: 'The small dagger alif ( ٰ ) is read as a long ā.', answer: true },
      ],
    }),
    L({
      id: 'short-words', title: 'Reading short words', emoji: '🧩', xp: 20, minutes: 8, summary: 'Put it together with real Quran words.',
      blocks: [
        { t: 'text', text: 'Read each word slowly, letter by letter, then listen to the qari. Tap the 🐌 button to hear it slower.' },
        { t: 'word', ref: [112, 1, 2], caption: 'hu-wa' },
        { t: 'word', ref: [112, 3, 1], caption: 'lam' },
        { t: 'word', ref: [112, 3, 2], caption: 'ya-lid' },
        { t: 'word', ref: [113, 1, 2], caption: 'a-ʿū-dhu' },
        { t: 'word', ref: [113, 2, 2], caption: 'shar-ri' },
      ],
      exercises: [
        { t: 'listen', q: 'Which word did you hear?', ref: [112, 1, 2], options: ['lam', 'huwa', 'qul'], answer: 1 },
        { t: 'listen', q: 'Which word did you hear?', ref: [113, 1, 2], options: ['aʿūdhu', 'aḥadun', 'yalid'], answer: 0 },
        { t: 'listen', q: 'Which word did you hear?', ref: [113, 2, 2], options: ['sharri', 'shāniʾaka', 'salāmun'], answer: 0 },
        { t: 'tf', q: 'In "yalid" the dāl has a sukūn when you stop, so it bounces (qalqalah).', answer: true },
      ],
    }),
    L({
      id: 'fatiha', title: 'Al-Fātiḥah', emoji: '🌟', xp: 30, minutes: 10, summary: 'Read the Opening, ayah by ayah.',
      blocks: [
        { t: 'text', text: 'Al-Fātiḥah (The Opening) is recited in every rakʿah of ṣalāh. Listen to each ayah, then read along. Tajweed colours are on.' },
        { t: 'ayah', key: '1:1', tajweed: true }, { t: 'ayah', key: '1:2', tajweed: true }, { t: 'ayah', key: '1:3', tajweed: true },
        { t: 'ayah', key: '1:4', tajweed: true }, { t: 'ayah', key: '1:5', tajweed: true }, { t: 'ayah', key: '1:6', tajweed: true }, { t: 'ayah', key: '1:7', tajweed: true },
        { t: 'tip', text: 'Watch for ح in "al-ḥamdu", ع in "al-ʿālamīn", ص in "aṣ-ṣirāṭ" and ض in "aḍ-ḍāllīn": these are where most learners slip.' },
      ],
      exercises: [
        { t: 'listen', q: 'Which word is this?', ref: [1, 2, 1], options: ['al-ḥamdu', 'ar-raḥmān', 'al-ʿālamīn'], answer: 0 },
        { t: 'listen', q: 'Which word is this?', ref: [1, 5, 4], options: ['naʿbudu', 'nastaʿīnu', 'ihdinā'], answer: 1 },
        { t: 'mcq', q: 'How many ayahs does Al-Fātiḥah have?', options: ['5', '6', '7', '8'], answer: 2 },
        { t: 'rule', key: '1:7', rule: 'madd6', explain: 'aḍ-ḍāllīn has a necessary madd: 6 counts.' },
      ],
    }),
    L({
      id: 'short-surahs', title: 'The three Quls', emoji: '🛡️', xp: 30, minutes: 10, summary: 'Al-Ikhlāṣ, Al-Falaq and An-Nās.',
      blocks: [
        { t: 'text', text: 'These short surahs are recited often, including in the morning and evening adhkār. Listen and read along.' },
        { t: 'ayah', key: '112:1', tajweed: true }, { t: 'ayah', key: '112:2', tajweed: true }, { t: 'ayah', key: '112:3', tajweed: true }, { t: 'ayah', key: '112:4', tajweed: true },
        { t: 'ayah', key: '113:1', tajweed: true }, { t: 'ayah', key: '114:1', tajweed: true },
        { t: 'link', to: '/recite', label: 'Recite them to the AI tutor' },
      ],
      exercises: [
        { t: 'listen', q: 'Which word is this?', ref: [112, 2, 2], options: ['aṣ-ṣamadu', 'aḥadun', 'kufuwan'], answer: 0 },
        { t: 'rule', key: '112:1', rule: 'qalqalah', explain: 'Stopping on aḥad: the dāl bounces (qalqalah kubrā).' },
        { t: 'rule', key: '114:1', rule: 'ghunnah', explain: 'an-nās: nūn with shaddah has a 2-count ghunnah.' },
        { t: 'tf', q: 'Surah An-Nās begins with "qul".', answer: true },
      ],
    }),
  ],
}

const intermediate: Course = {
  id: 'tajweed-core', track: 'intermediate', title: 'Tajweed Essentials', subtitle: 'Makharij, ṣifāt and the core rules', emoji: '🌿', color: 'teal',
  lessons: [
    L({
      id: 'makharij', title: 'Where letters come from', emoji: '👄', xp: 20, minutes: 8, summary: 'The 5 areas and 17 points.',
      blocks: [
        { t: 'text', text: 'Ibn al-Jazarī lists **17 articulation points (makhārij)** in **5 areas**: the empty space (al-jawf), the throat (al-ḥalq), the tongue (al-lisān), the lips (ash-shafatān) and the nasal cavity (al-khayshūm).' },
        { t: 'table', head: ['Area', 'Points', 'Letters'], rows: [['Jawf', '1', 'ا و ي (madd)'], ['Throat', '3', 'ء ه · ع ح · غ خ'], ['Tongue', '10', '18 letters'], ['Lips', '2', 'ف · ب م و'], ['Nose', '1', 'ghunnah']] },
        { t: 'tip', text: 'To find any letter\'s point, put a voweled hamzah before it and give it a sukūn (أَبْ، أَغْ). Where the sound stops is its makhraj.' },
        { t: 'link', to: '/learn/makharij', label: 'Open the interactive makharij map' },
      ],
      exercises: [
        { t: 'mcq', q: 'How many makhārij are there (al-Jazariyyah)?', options: ['5', '14', '17', '29'], answer: 2 },
        { t: 'mcq', q: 'غ and خ come from…', options: ['the deepest throat', 'the middle of the throat', 'the top of the throat', 'the back of the tongue'], answer: 2 },
        { t: 'mcq', q: 'ث ذ ظ are made with the tongue tip and…', options: ['the gum', 'the edges of the upper front teeth', 'the lower lip', 'the soft palate'], answer: 1 },
        { t: 'match', q: 'Match the letters to their area', pairs: [['ء ه', 'Deepest throat'], ['ع ح', 'Middle throat'], ['ب م', 'Lips'], ['ا و ي', 'Jawf']] },
      ],
    }),
    L({
      id: 'sifat', title: 'Letter attributes', emoji: '✨', xp: 20, minutes: 8, summary: 'How a letter is made: ṣifāt.',
      blocks: [
        { t: 'text', text: 'Two letters from the same point differ by their **ṣifāt**. Five pairs of opposites apply to every letter: **hams/jahr** (breath or not), **shiddah/tawassuṭ/rikhwah** (sound blocked, between, or flowing), **istiʿlāʾ/istifāl** (tongue up = heavy, down = light), **iṭbāq/infitāḥ**, **idhlāq/iṣmāt**.' },
        { t: 'tip', text: 'Hams letters: "فَحَثَّهُ شَخْصٌ سَكَتَ". Shiddah letters: "أَجِدْ قَطٍ بَكَتْ". Heavy (istiʿlāʾ) letters: "خُصَّ ضَغْطٍ قِظْ".' },
        { t: 'text', text: 'Single attributes: **ṣafīr** (whistle: ص ز س), **qalqalah** (ق ط ب ج د), **līn**, **inḥirāf** (ل ر), **takrīr** (ر), **tafashshī** (ش), **istiṭālah** (ض), **ghunnah** (ن م).' },
        { t: 'link', to: '/learn/makharij', label: 'Attributes explorer' },
      ],
      exercises: [
        { t: 'mcq', q: 'ت and ط come from the same point. What makes ط different?', options: ['Ghunnah', 'Istiʿlāʾ and iṭbāq (heavy)', 'Ṣafīr', 'Nothing'], answer: 1 },
        { t: 'mcq', q: 'Which group has hams (breath flows)?', options: ['ق ط ب ج د', 'ف ح ث ه ش خ ص س ك ت', 'ل ن ع م ر', 'ص ض ط ظ'], answer: 1, arabic: true },
        { t: 'tf', q: 'All seven istiʿlāʾ letters are always pronounced heavy.', answer: true },
        { t: 'mcq', q: 'Which letter has istiṭālah (elongation)?', options: ['ظ', 'ض', 'ش', 'ر'], answer: 1, arabic: true },
      ],
    }),
    L({
      id: 'noon-1', title: 'Nūn sākinah: iẓhār & idghām', emoji: '🔵', xp: 25, minutes: 9, summary: 'Clear and merged nūn.',
      blocks: [
        { t: 'text', text: 'Nūn sākinah (نْ) and tanwīn follow **4 rules** depending on the next letter (Tuḥfat al-Aṭfāl). First two:' },
        { t: 'text', text: '**Iẓhār (clear)** before the 6 throat letters ء ه ع ح غ خ: say the nūn clearly, no extra ghunnah.' },
        { t: 'ayah', key: '1:7', caption: 'anʿamta: nūn sākinah before ع → clear', tajweed: true },
        { t: 'text', text: '**Idghām (merging)** across two words: with ghunnah into **ي ن م و**, without ghunnah into **ل ر**.' },
        { t: 'ayah', key: '109:4', caption: 'ʿābidun mā: tanwīn merges into mīm with ghunnah', tajweed: true },
        { t: 'ayah', key: '112:4', caption: 'yakun lahu → yakul-lahu: merges into lām, no ghunnah', tajweed: true },
      ],
      exercises: [
        { t: 'mcq', q: 'Nūn sākinah before ح is…', options: ['Iẓhār', 'Idghām', 'Iqlāb', 'Ikhfāʾ'], answer: 0 },
        { t: 'mcq', q: 'Idghām WITH ghunnah happens before…', options: ['ل ر', 'ي ن م و', 'ب', 'ء ه ع ح غ خ'], answer: 1, arabic: true },
        { t: 'rule', key: '109:4', rule: 'idghamG' },
        { t: 'rule', key: '112:4', rule: 'idgham' },
      ],
    }),
    L({
      id: 'noon-2', title: 'Nūn sākinah: iqlāb & ikhfāʾ', emoji: '🟣', xp: 25, minutes: 9, summary: 'Turning and hiding the nūn.',
      blocks: [
        { t: 'text', text: '**Iqlāb** before **ب**: the nūn turns into a hidden mīm with ghunnah (lips close lightly). The mushaf shows a small mīm.' },
        { t: 'ayah', key: '91:12', caption: 'inbaʿatha is read imbaʿatha', tajweed: true },
        { t: 'text', text: '**Ikhfāʾ** before the remaining **15 letters**: hide the nūn, keep the ghunnah 2 counts, and move the tongue toward the next letter.' },
        { t: 'ayah', key: '97:1', caption: 'anzalnāhu: nūn hidden before ز', tajweed: true },
      ],
      exercises: [
        { t: 'mcq', q: 'Nūn sākinah before ب is…', options: ['Ikhfāʾ', 'Iqlāb', 'Iẓhār', 'Idghām'], answer: 1 },
        { t: 'mcq', q: 'How many letters of ikhfāʾ are there?', options: ['6', '4', '15', '1'], answer: 2 },
        { t: 'rule', key: '91:12', rule: 'iqlab' },
        { t: 'rule', key: '97:1', rule: 'ikhfa' },
        { t: 'tf', q: 'In iqlāb you press the lips together hard.', answer: false, explain: 'Close them lightly.' },
      ],
    }),
    L({
      id: 'meem', title: 'Mīm sākinah', emoji: '🟢', xp: 20, minutes: 7, summary: 'Three rules for مْ.',
      blocks: [
        { t: 'text', text: '**Ikhfāʾ shafawī**: mīm sākinah before **ب** → light lip closure + ghunnah.' },
        { t: 'ayah', key: '100:11', caption: 'rabbahum bihim', tajweed: true },
        { t: 'text', text: '**Idghām shafawī**: mīm sākinah before **م** → one doubled mīm with ghunnah.' },
        { t: 'ayah', key: '106:4', caption: 'aṭʿamahum min', tajweed: true },
        { t: 'text', text: '**Iẓhār shafawī**: before every other letter → a clear mīm. Be extra careful before **و** and **ف**.' },
      ],
      exercises: [
        { t: 'mcq', q: 'Mīm sākinah before ب is…', options: ['Iẓhār shafawī', 'Ikhfāʾ shafawī', 'Idghām shafawī', 'Iqlāb'], answer: 1 },
        { t: 'rule', key: '100:11', rule: 'ikhfa' },
        { t: 'rule', key: '106:4', rule: 'idghamG' },
        { t: 'tf', q: 'Mīm sākinah before و should be hidden.', answer: false, explain: 'It is iẓhār: pronounce it clearly.' },
      ],
    }),
    L({
      id: 'ghunnah-qalqalah', title: 'Ghunnah & qalqalah', emoji: '🔔', xp: 20, minutes: 7, summary: 'Nasal sound and echo.',
      blocks: [
        { t: 'text', text: '**Ghunnah**: every نّ and مّ has a 2-count nasal sound.' },
        { t: 'ayah', key: '114:1', tajweed: true, caption: 'an-nās' },
        { t: 'text', text: '**Qalqalah**: the letters **ق ط ب ج د** ("quṭbu jad") bounce when they have sukūn: lightly mid-word (ṣughrā), strongly when you stop (kubrā).' },
        { t: 'ayah', key: '113:1', tajweed: true, caption: 'stopping on al-falaq' },
        { t: 'word', ref: [97, 1, 5], caption: 'al-qadr: qalqalah on the dāl' },
      ],
      exercises: [
        { t: 'mcq', q: 'Which letters have qalqalah?', options: ['ق ط ب ج د', 'ي ن م و', 'ص ز س', 'ل ر'], answer: 0, arabic: true },
        { t: 'mcq', q: 'How long is ghunnah on نّ ?', options: ['1 count', '2 counts', '4 counts', 'none'], answer: 1 },
        { t: 'rule', key: '113:1', rule: 'qalqalah' },
        { t: 'rule', key: '78:1', rule: 'ghunnah' },
      ],
    }),
    L({
      id: 'madd', title: 'Madd basics', emoji: '📐', xp: 25, minutes: 9, summary: 'Natural, joined, separated, stopping, necessary.',
      blocks: [
        { t: 'table', head: ['Madd', 'Cause', 'Counts'], rows: [['Ṭabīʿī (natural)', 'nothing after', '2'], ['Muttaṣil', 'hamzah, same word', '4–5'], ['Munfaṣil', 'hamzah, next word', '4–5'], ['ʿĀriḍ lis-sukūn', 'stopping', '2, 4, 6'], ['Lāzim', 'permanent sukūn/shaddah', '6']] },
        { t: 'ayah', key: '110:1', tajweed: true, caption: 'jāʾa: madd muttaṣil' },
        { t: 'ayah', key: '1:2', tajweed: true, caption: 'stop on al-ʿālamīn: madd ʿāriḍ' },
        { t: 'tip', text: 'Be consistent: if you choose 4 counts for muttaṣil, keep it 4 throughout the recitation.' },
        { t: 'link', to: '/learn/tajweed', label: 'All madd rules with examples' },
      ],
      exercises: [
        { t: 'mcq', q: 'Madd lāzim is always…', options: ['2 counts', '4 counts', '6 counts', 'optional'], answer: 2 },
        { t: 'rule', key: '110:1', rule: 'madd45' },
        { t: 'rule', key: '1:4', rule: 'madd2' },
        { t: 'rule', key: '1:5', rule: 'madd246' },
        { t: 'tf', q: 'Madd ʿāriḍ lis-sukūn only applies when you stop.', answer: true },
      ],
    }),
    L({
      id: 'ra-lam', title: 'Rāʾ and the lām of Allah', emoji: '🎚️', xp: 20, minutes: 8, summary: 'Heavy or light?',
      blocks: [
        { t: 'text', text: '**Rāʾ** is heavy with fatḥah or ḍammah (and sākinah after them); light with kasrah (and sākinah after an original kasrah).' },
        { t: 'word', ref: [1, 2, 3], caption: 'rabbi: heavy' },
        { t: 'word', ref: [1, 7, 5], caption: 'ghayri: light' },
        { t: 'text', text: '**Lām of Allah**: heavy after fatḥah or ḍammah, light after kasrah. Every other lām is light.' },
        { t: 'ayah', key: '112:2', caption: 'Allāhu: starting the name, heavy' },
        { t: 'ayah', key: '1:1', caption: 'bismi-llāh: after kasrah, light' },
      ],
      exercises: [
        { t: 'mcq', q: 'Rāʾ with kasrah (رِ) is…', options: ['Heavy', 'Light', 'Either'], answer: 1 },
        { t: 'mcq', q: 'The lām in "bismi-llāh" is…', options: ['Heavy', 'Light'], answer: 1, explain: 'It follows a kasrah.' },
        { t: 'listen', q: 'Listen: is this rāʾ heavy or light?', ref: [1, 2, 3], options: ['Heavy', 'Light'], answer: 0 },
        { t: 'tf', q: 'All lāms in the Quran are heavy.', answer: false },
      ],
    }),
    L({
      id: 'waqf', title: 'Stopping well (waqf)', emoji: '🛑', xp: 20, minutes: 7, summary: 'Signs and how to stop.',
      blocks: [
        { t: 'table', head: ['Sign', 'Meaning'], rows: [['ۘ', 'Must stop (lāzim)'], ['ۙ', 'Do not stop'], ['ۚ', 'Stopping allowed'], ['ۖ', 'Continuing is better'], ['ۗ', 'Stopping is better'], ['ۛ … ۛ', 'Stop at one of the two only']] },
        { t: 'text', text: 'When you stop: the last letter becomes sākin, tanwīn drops (tanwīn fatḥ becomes ā), and tāʾ marbūṭah (ة) becomes "h".' },
        { t: 'ayah', key: '2:2', caption: 'the paired ۛ signs (muʿānaqah)' },
        { t: 'tip', text: 'If you run out of breath in a bad place, go back a few words and continue from a sensible start.' },
      ],
      exercises: [
        { t: 'mcq', q: 'The sign ۘ means…', options: ['Do not stop', 'Must stop', 'Continuing better', 'Stopping better'], answer: 1 },
        { t: 'mcq', q: 'Stopping on ة sounds like…', options: ['t', 'h', 'n', 'ā'], answer: 1 },
        { t: 'tf', q: 'With ۛ … ۛ you may stop at both places.', answer: false },
        { t: 'mcq', q: 'The sign ۖ means…', options: ['Must stop', 'Continuing is better', 'Stopping is better', 'Do not stop'], answer: 1 },
      ],
    }),
  ],
}

const advanced: Course = {
  id: 'tajweed-advanced', track: 'advanced', title: 'Advanced Tajweed', subtitle: 'Precision for fluent reciters', emoji: '🌳', color: 'purple',
  lessons: [
    L({
      id: 'madd-ranks', title: 'Ranks of madd', emoji: '🏆', xp: 30, minutes: 10, summary: 'Which madd wins when two meet.',
      blocks: [
        { t: 'text', text: 'Madd causes have a strength order: **lāzim (6) > muttaṣil (4–5) > ʿāriḍ lis-sukūn (2/4/6) > munfaṣil (4–5, or 2 via aṭ-Ṭayyibah) > badal (2)**. When two causes meet on one madd letter, the stronger one rules (e.g. a madd badal that is also ʿāriḍ when stopping follows ʿāriḍ).' },
        { t: 'text', text: '**Madd badal**: hamzah BEFORE a madd letter (āmanū, īmān, ūtū): 2 counts in Ḥafṣ.' },
        { t: 'ayah', key: '103:3', caption: 'āmanū: madd badal', tajweed: true },
        { t: 'tip', text: 'Consistency rule: the length you pick for munfaṣil must not exceed your muttaṣil, and your ʿāriḍ choices should be consistent within one sitting.' },
      ],
      exercises: [
        { t: 'mcq', q: 'Strongest madd?', options: ['Badal', 'Munfaṣil', 'Muttaṣil', 'Lāzim'], answer: 3 },
        { t: 'mcq', q: 'Madd badal in Ḥafṣ is…', options: ['2', '4', '6', '4–5'], answer: 0 },
        { t: 'tf', q: 'Munfaṣil may be longer than muttaṣil.', answer: false },
        { t: 'rule', key: '1:7', rule: 'madd6' },
      ],
    }),
    L({
      id: 'madd-lazim', title: 'The four lāzim madds', emoji: '6️⃣', xp: 30, minutes: 10, summary: 'Kalimī/ḥarfī × muthaqqal/mukhaffaf.',
      blocks: [
        { t: 'table', head: ['Type', 'Description'], rows: [['Kalimī muthaqqal', 'madd + shaddah in one word (aḍ-ḍāllīn)'], ['Kalimī mukhaffaf', 'madd + plain sukūn in one word (āl-āna, 2 places in Yūnus)'], ['Ḥarfī muthaqqal', 'letter name merged into the next (lām in Alif-Lām-Mīm)'], ['Ḥarfī mukhaffaf', 'letter name with plain sukūn (mīm in Alif-Lām-Mīm, Qāf)']] },
        { t: 'text', text: 'The ḥarfī madd letters are gathered in "**نَقَصَ عَسَلُكُمْ**": ن ق ص ع س ل ك م. ʿAyn may be 4 or 6. Letters in "حَيٌّ طَهُرَ" are 2 counts, and alif has no madd.' },
        { t: 'ayah', key: '2:1', tajweed: true, caption: 'Alif Lām Mīm' },
        { t: 'ayah', key: '19:1', tajweed: true, caption: 'Kāf Hā Yā ʿAyn Ṣād' },
      ],
      exercises: [
        { t: 'mcq', q: 'In Alif-Lām-Mīm, the alif is stretched…', options: ['0 (no madd)', '2', '4', '6'], answer: 0 },
        { t: 'mcq', q: 'ʿAyn in Kāf-Hā-Yā-ʿAyn-Ṣād may be…', options: ['2 only', '4 or 6', '6 only', '2 or 4'], answer: 1 },
        { t: 'listen', q: 'Listen to the qari. How many letter names?', ref: [2, 1, 1], options: ['2', '3', '4'], answer: 1 },
        { t: 'rule', key: '2:1', rule: 'madd6' },
      ],
    }),
    L({
      id: 'idgham-types', title: 'Mithlayn, mutajānisayn, mutaqāribayn', emoji: '🧬', xp: 30, minutes: 10, summary: 'When two letters meet.',
      blocks: [
        { t: 'text', text: '**Mithlayn**: identical letters (first sākin) → merge (e.g. idghām shafawī). **Mutajānisayn**: same point, different attributes: د→ت, ت→د, ت→ط, ط→ت (incomplete, ṭāʾ heaviness stays), ث→ذ, ذ→ظ, ب→م. **Mutaqāribayn**: close points/attributes: ل→ر, ق→ك.' },
        { t: 'ayah', key: '109:4', caption: 'ʿabattum: د into ت', tajweed: true },
        { t: 'ayah', key: '77:20', caption: 'nakhluqkum: ق into ك', tajweed: true },
        { t: 'tip', text: 'Lām of the definite article into sun letters is also a mutaqāribayn/mithlayn idghām: that is why it is silent.' },
      ],
      exercises: [
        { t: 'mcq', q: 'د followed by ت is…', options: ['Mithlayn', 'Mutajānisayn', 'Mutaqāribayn', 'No idghām'], answer: 1 },
        { t: 'mcq', q: 'In "basaṭta" the idghām is…', options: ['Complete', 'Incomplete: heaviness of ṭāʾ remains'], answer: 1 },
        { t: 'rule', key: '109:4', rule: 'idgham', explain: 'Shown with the "merge without ghunnah" colour family.' },
        { t: 'rule', key: '77:20', rule: 'idgham' },
      ],
    }),
    L({
      id: 'sifat-strength', title: 'Strong and weak letters', emoji: '💪', xp: 25, minutes: 8, summary: 'Why ط is the strongest letter.',
      blocks: [
        { t: 'text', text: 'Counting strong attributes ranks letters. **ط** has jahr, shiddah, istiʿlāʾ, iṭbāq, iṣmāt and qalqalah: the strongest letter. **ه** has hams, rikhwah, istifāl, infitāḥ and iṣmāt: among the weakest, so it is easily lost.' },
        { t: 'text', text: 'Weak letters need care so they are not swallowed: ه at the end of words, ح next to ه, ث and ف with their breath.' },
        { t: 'word', ref: [105, 3, 3], caption: 'ṭayran: the strongest letter' },
        { t: 'word', ref: [1, 6, 1], caption: 'ihdinā: protect the weak ه sākinah' },
      ],
      exercises: [
        { t: 'mcq', q: 'The strongest letter is…', options: ['ق', 'ط', 'ض', 'ب'], answer: 1, arabic: true },
        { t: 'mcq', q: 'Which letter is weak and easily dropped?', options: ['ه', 'ق', 'ط', 'ج'], answer: 0, arabic: true },
        { t: 'tf', q: 'Iṭbāq is a strong attribute.', answer: true },
      ],
    }),
    L({
      id: 'ibtida-waqf', title: 'Starting and stopping', emoji: '🚦', xp: 30, minutes: 10, summary: 'Types of waqf and ibtidāʾ.',
      blocks: [
        { t: 'table', head: ['Waqf', 'Meaning'], rows: [['Tāmm (complete)', 'Meaning and grammar complete: stop and start after'], ['Kāfī (sufficient)', 'Grammar complete, meaning linked: stop and start after'], ['Ḥasan (good)', 'Meaning complete but next words attached: stop, then go back to start'], ['Qabīḥ (bad)', 'Meaning incomplete or distorted: avoid']] },
        { t: 'text', text: '**Ibtidāʾ** (starting) must also make sense: never start on a word that changes the meaning. Hamzat al-waṣl gets a vowel only when you start with it.' },
        { t: 'tip', text: 'The types of stop: ikhtiyārī (by choice), iḍṭirārī (forced, e.g. breath), intiẓārī (to join narrations), ikhtibārī (for testing/teaching).' },
        { t: 'ayah', key: '2:255', caption: 'many stop signs in Āyat al-Kursī' },
      ],
      exercises: [
        { t: 'mcq', q: 'A stop that distorts the meaning is…', options: ['Tāmm', 'Kāfī', 'Ḥasan', 'Qabīḥ'], answer: 3 },
        { t: 'mcq', q: 'After a waqf ḥasan in the middle of an ayah you should…', options: ['Continue from the next word', 'Go back and restart', 'Stop the recitation'], answer: 1 },
        { t: 'tf', q: 'Hamzat al-waṣl is pronounced when you start with it.', answer: true },
      ],
    }),
    L({
      id: 'lahn', title: 'Hidden mistakes (laḥn khafī)', emoji: '🔍', xp: 30, minutes: 10, summary: 'What good reciters still get wrong.',
      blocks: [
        { t: 'text', text: '**Laḥn jalī** (clear mistakes) change a letter, vowel or meaning: forbidden. **Laḥn khafī** (hidden mistakes) break the perfection of tajweed without changing meaning: disliked, and what teachers polish.' },
        { t: 'table', head: ['Common hidden mistakes'], rows: [['Uneven madd lengths'], ['Ghunnah shorter or longer than 2 counts'], ['Rolling the rāʾ (takrīr)'], ['Weak qalqalah, or adding a vowel to it'], ['Making light letters heavy near heavy ones'], ['Rounding lips on heavy letters (ṣo instead of ṣa)'], ['Dropping hamzah or the breath of hams letters'], ['Over-pressing shaddah or stretching vowels']] },
        { t: 'tip', text: 'Record yourself on the Recite page and compare with the teacher reciter (Al-Ḥuṣarī muʿallim) to catch these.' },
        { t: 'link', to: '/recite', label: 'Recite with the AI tutor' },
      ],
      exercises: [
        { t: 'mcq', q: 'Changing a vowel so the meaning changes is…', options: ['Laḥn khafī', 'Laḥn jalī'], answer: 1 },
        { t: 'tf', q: 'Rolling the rāʾ is a hidden mistake.', answer: true },
        { t: 'tf', q: 'Laḥn khafī changes the meaning.', answer: false },
        { t: 'mcq', q: 'A ghunnah of 4 counts on نّ is…', options: ['Correct', 'A hidden mistake'], answer: 1 },
      ],
    }),
    L({
      id: 'riwayah', title: 'Qirāʾāt and riwāyāt', emoji: '📜', xp: 25, minutes: 8, summary: 'Why other mushafs look different.',
      blocks: [
        { t: 'text', text: 'The Quran was transmitted in **ten canonical qirāʾāt**, each through two main narrators (**riwāyāt**). This app follows **Ḥafṣ ʿan ʿĀṣim**, the most widespread today. **Warsh ʿan Nāfiʿ** is common in North and West Africa, **Qālūn ʿan Nāfiʿ** in Libya and Tunisia, and **ad-Dūrī ʿan Abī ʿAmr** in parts of Sudan.' },
        { t: 'text', text: 'Differences include madd lengths, imālah (tilting ā toward ē), softening hamzahs, and a few vowel or letter differences, all transmitted from the Prophet ﷺ with authentic chains.' },
        { t: 'tip', text: 'Do not mix riwāyāt within one recitation. Learn one thoroughly with a qualified teacher first.' },
      ],
      exercises: [
        { t: 'mcq', q: 'How many canonical qirāʾāt are commonly taught?', options: ['3', '7', '10', '20'], answer: 2 },
        { t: 'mcq', q: 'This app follows…', options: ['Warsh ʿan Nāfiʿ', 'Ḥafṣ ʿan ʿĀṣim', 'Qālūn ʿan Nāfiʿ', 'Shuʿbah ʿan ʿĀṣim'], answer: 1 },
        { t: 'tf', q: 'It is fine to switch riwāyah in the middle of an ayah.', answer: false },
      ],
    }),
  ],
}

const basics: Course = {
  id: 'islam-basics', track: 'basics', title: 'Islamic Basics', subtitle: 'The foundations every Muslim learns', emoji: '🕌', color: 'gold',
  lessons: [
    L({
      id: 'pillars-islam', title: 'The five pillars of Islam', emoji: '🏛️', xp: 15, minutes: 6, summary: 'What Islam is built upon.',
      blocks: [
        { t: 'text', text: 'Islam is built on **five pillars** (from the well-known ḥadīth of Ibn ʿUmar in al-Bukhārī and Muslim):' },
        { t: 'table', head: ['#', 'Pillar'], rows: [['1', 'Shahādah: testifying there is no god but Allah and Muhammad ﷺ is His Messenger'], ['2', 'Ṣalāh: the five daily prayers'], ['3', 'Zakāh: obligatory charity'], ['4', 'Ṣawm: fasting in Ramaḍān'], ['5', 'Ḥajj: pilgrimage to Makkah for those able']] },
        { t: 'ayah', key: '2:43', caption: 'establish prayer and give zakāh' },
      ],
      exercises: [
        { t: 'mcq', q: 'How many pillars of Islam are there?', options: ['3', '5', '6', '7'], answer: 1 },
        { t: 'mcq', q: 'Which is the FIRST pillar?', options: ['Ṣalāh', 'Shahādah', 'Zakāh', 'Ḥajj'], answer: 1 },
        { t: 'match', q: 'Match the pillar', pairs: [['Ṣawm', 'Fasting'], ['Zakāh', 'Charity'], ['Ḥajj', 'Pilgrimage'], ['Ṣalāh', 'Prayer']] },
        { t: 'tf', q: 'Ḥajj is required of every Muslim even if they cannot afford it.', answer: false, explain: 'Only for those who are able.' },
      ],
    }),
    L({
      id: 'pillars-iman', title: 'The six pillars of īmān', emoji: '💎', xp: 15, minutes: 6, summary: 'What a Muslim believes.',
      blocks: [
        { t: 'text', text: 'Īmān (faith) has **six pillars** (ḥadīth of Jibrīl, Ṣaḥīḥ Muslim): belief in **Allah**, His **angels**, His **books**, His **messengers**, the **Last Day**, and **qadar** (divine decree), its good and its bad.' },
        { t: 'ayah', key: '2:285', caption: 'the believers believe in Allah, His angels, His books and His messengers' },
      ],
      exercises: [
        { t: 'mcq', q: 'How many pillars of īmān are there?', options: ['4', '5', '6', '7'], answer: 2 },
        { t: 'mcq', q: 'Which is NOT a pillar of īmān?', options: ['Angels', 'Books', 'Fasting', 'The Last Day'], answer: 2 },
        { t: 'tf', q: 'Belief in qadar (divine decree) is a pillar of īmān.', answer: true },
      ],
    }),
    L({
      id: 'wudu', title: 'Wuḍūʾ (ablution)', emoji: '💧', xp: 20, minutes: 8, summary: 'Purity before prayer.',
      blocks: [
        { t: 'text', text: 'The obligatory parts of wuḍūʾ come from the Quran: wash the **face**, the **arms to the elbows**, wipe the **head**, wash the **feet to the ankles**.' },
        { t: 'ayah', key: '5:6' },
        { t: 'text', text: 'The Sunnah way: intention, "bismillāh", wash hands ×3, rinse mouth ×3, nose ×3, face ×3, arms ×3 (right first), wipe head once, ears, feet ×3 (right first), then the duʿāʾ after wuḍūʾ.' },
        { t: 'link', to: '/pray/wudu', label: 'Step-by-step illustrated wuḍūʾ' },
      ],
      exercises: [
        { t: 'mcq', q: 'Up to where are the arms washed?', options: ['Wrists', 'Elbows', 'Shoulders'], answer: 1 },
        { t: 'mcq', q: 'The head is…', options: ['Washed 3 times', 'Wiped', 'Not included'], answer: 1 },
        { t: 'tf', q: 'We start with the right side.', answer: true },
        { t: 'mcq', q: 'Which breaks wuḍūʾ?', options: ['Drinking water', 'Using the toilet', 'Reading Quran', 'Smiling'], answer: 1 },
      ],
    }),
    L({
      id: 'salah', title: 'Ṣalāh basics', emoji: '🤲', xp: 20, minutes: 8, summary: 'The five prayers and their rakʿahs.',
      blocks: [
        { t: 'table', head: ['Prayer', 'Farḍ rakʿahs'], rows: [['Fajr', '2'], ['Ẓuhr', '4'], ['ʿAṣr', '4'], ['Maghrib', '3'], ['ʿIshāʾ', '4']] },
        { t: 'text', text: 'Each rakʿah includes standing (qiyām) with Al-Fātiḥah, bowing (rukūʿ), rising, two prostrations (sujūd) and sitting. Prayer starts with "Allāhu akbar" and ends with salām.' },
        { t: 'link', to: '/pray', label: 'Learn to pray, step by step' },
      ],
      exercises: [
        { t: 'mcq', q: 'How many farḍ rakʿahs is Maghrib?', options: ['2', '3', '4'], answer: 1 },
        { t: 'mcq', q: 'Which prayer has 2 farḍ rakʿahs?', options: ['Fajr', 'Ẓuhr', 'ʿIshāʾ'], answer: 0 },
        { t: 'tf', q: 'Al-Fātiḥah is recited in every rakʿah.', answer: true },
        { t: 'mcq', q: 'How many total farḍ rakʿahs in a day?', options: ['15', '17', '20'], answer: 1 },
      ],
    }),
    L({
      id: 'sawm', title: 'Fasting (ṣawm)', emoji: '🌙', xp: 15, minutes: 6, summary: 'Ramaḍān and its rules.',
      blocks: [
        { t: 'ayah', key: '2:183', caption: 'fasting is prescribed for you' },
        { t: 'text', text: 'From **dawn (Fajr) to sunset (Maghrib)** a fasting person avoids food, drink and marital relations, with the intention of fasting for Allah. The sick, travellers, the elderly, and pregnant or nursing women have concessions.' },
        { t: 'tip', text: 'Eating suḥūr before dawn and breaking the fast promptly at sunset are Sunnah.' },
      ],
      exercises: [
        { t: 'mcq', q: 'The fast lasts from…', options: ['Sunrise to sunset', 'Dawn to sunset', 'Dawn to ʿIshāʾ'], answer: 1 },
        { t: 'tf', q: 'A traveller may delay the fast and make it up later.', answer: true },
        { t: 'mcq', q: 'The pre-dawn meal is called…', options: ['Ifṭār', 'Suḥūr', 'Walīmah'], answer: 1 },
      ],
    }),
    L({
      id: 'zakah', title: 'Zakāh', emoji: '💰', xp: 15, minutes: 6, summary: 'Purifying wealth.',
      blocks: [
        { t: 'text', text: 'Zakāh is due once a lunar year on savings above the **niṣāb** (the value of 85 g of gold, or 595 g of silver per many scholars). The rate on money and trade goods is **2.5%**.' },
        { t: 'table', head: ['Example'], rows: [['Savings held for a year: 10,000'], ['Above niṣāb? Yes'], ['Zakāh = 10,000 × 2.5% = 250']] },
        { t: 'text', text: 'It goes to the eight categories named in the Quran (9:60), such as the poor, the needy and those in debt.' },
      ],
      exercises: [
        { t: 'mcq', q: 'The zakāh rate on money is…', options: ['1%', '2.5%', '5%', '10%'], answer: 1 },
        { t: 'mcq', q: 'Zakāh on 4,000 in savings (above niṣāb) is…', options: ['40', '100', '400'], answer: 1 },
        { t: 'tf', q: 'Zakāh is due on wealth below the niṣāb.', answer: false },
      ],
    }),
    L({
      id: 'hajj', title: 'Ḥajj overview', emoji: '🕋', xp: 15, minutes: 7, summary: 'The journey of a lifetime.',
      blocks: [
        { t: 'ayah', key: '3:97', caption: 'pilgrimage to the House is a duty for those able' },
        { t: 'table', head: ['Day', 'Main acts'], rows: [['8 Dhul-Ḥijjah', 'Iḥrām, go to Minā'], ['9th', 'ʿArafah (the heart of Ḥajj), night at Muzdalifah'], ['10th (ʿEid)', 'Stone Jamrat al-ʿAqabah, sacrifice, shave/trim, ṭawāf al-ifāḍah'], ['11–13th', 'Stone the three jamarāt in Minā'], ['Leaving', 'Farewell ṭawāf']] },
        { t: 'text', text: '**ʿUmrah** (the lesser pilgrimage) can be done any time: iḥrām, ṭawāf, saʿī between Ṣafā and Marwah, then shaving or trimming.' },
      ],
      exercises: [
        { t: 'mcq', q: 'The most important day of Ḥajj is…', options: ['Day of ʿArafah', 'Day of ʿEid', 'Day of Tarwiyah'], answer: 0 },
        { t: 'mcq', q: 'Saʿī is walking between…', options: ['Minā and ʿArafah', 'Ṣafā and Marwah', 'Makkah and Madinah'], answer: 1 },
        { t: 'tf', q: 'ʿUmrah can be performed at any time of the year.', answer: true },
      ],
    }),
    L({
      id: 'adab', title: 'Adab: beautiful manners', emoji: '🌸', xp: 15, minutes: 6, summary: 'Everyday Islamic etiquette.',
      blocks: [
        { t: 'ayah', key: '17:23', caption: 'kindness to parents' },
        { t: 'table', head: ['Adab'], rows: [['Say "bismillāh" before eating and eat with the right hand'], ['Greet with "as-salāmu ʿalaykum" and reply with better'], ['Honour parents, neighbours and guests'], ['Speak good or stay silent'], ['Keep clean; enter with the right foot, leave the toilet with the left'], ['Handle the muṣḥaf with respect and purity']] },
      ],
      exercises: [
        { t: 'mcq', q: 'Which hand do we eat with?', options: ['Left', 'Right', 'Either'], answer: 1 },
        { t: 'tf', q: 'We should reply to a greeting with an equal or better one.', answer: true },
        { t: 'mcq', q: 'Before eating we say…', options: ['Bismillāh', 'Subḥānallāh', 'Allāhu akbar'], answer: 0 },
      ],
    }),
  ],
}

const arabic: Course = {
  id: 'quranic-arabic', track: 'arabic', title: 'Quranic Arabic', subtitle: 'Understand what you recite', emoji: '📖', color: 'blue',
  lessons: [
    L({
      id: 'frequent', title: 'Ten frequent words', emoji: '🔟', xp: 20, minutes: 8, summary: 'Words you hear in every surah.',
      blocks: [
        { t: 'text', text: 'A small set of words covers a large part of the Quran. Learn these and you will recognise them everywhere.' },
        { t: 'word', ref: [1, 1, 2], caption: 'Allah' }, { t: 'word', ref: [1, 2, 3], caption: 'rabb: Lord' },
        { t: 'word', ref: [113, 2, 1], caption: 'min: from' }, { t: 'word', ref: [114, 5, 3], caption: 'fī: in' },
        { t: 'word', ref: [67, 1, 6], caption: 'ʿalā: on, over' }, { t: 'word', ref: [114, 5, 1], caption: 'alladhī: the one who' },
        { t: 'word', ref: [112, 3, 1], caption: 'lam: did not' }, { t: 'word', ref: [113, 2, 3], caption: 'mā: what / not' },
        { t: 'word', ref: [112, 1, 1], caption: 'qul: say!' }, { t: 'word', ref: [67, 1, 7], caption: 'kull: every' },
      ],
      exercises: [
        { t: 'listen', q: 'What does this word mean?', ref: [1, 2, 3], options: ['Lord', 'King', 'Day'], answer: 0 },
        { t: 'listen', q: 'What does this word mean?', ref: [114, 5, 3], options: ['from', 'in', 'on'], answer: 1 },
        { t: 'match', q: 'Match the meaning', pairs: [['qul', 'say'], ['min', 'from'], ['kull', 'every'], ['alladhī', 'the one who']] },
        { t: 'mcq', q: '"ʿalā" means…', options: ['in', 'on / over', 'from', 'to'], answer: 1 },
      ],
    }),
    L({
      id: 'roots', title: 'Roots: the 3-letter key', emoji: '🌳', xp: 20, minutes: 8, summary: 'One root, many words.',
      blocks: [
        { t: 'text', text: 'Most Arabic words grow from a **3-letter root** that carries the core meaning. Patterns of extra letters build related words.' },
        { t: 'table', head: ['Root', 'Meaning', 'Words'], rows: [['ر ح م', 'mercy', 'raḥmān, raḥīm, raḥmah'], ['ع ل م', 'knowledge', 'ʿilm, ʿālim, ʿalīm, yaʿlamu, ʿālamīn'], ['خ ل ق', 'create', 'khalaqa, khāliq, khalq'], ['ك ت ب', 'write', 'kitāb, kataba, kutiba']] },
        { t: 'word', ref: [1, 1, 3], caption: 'ar-raḥmān (r-ḥ-m)' }, { t: 'word', ref: [1, 1, 4], caption: 'ar-raḥīm (r-ḥ-m)' },
        { t: 'word', ref: [2, 255, 27], caption: 'yaʿlamu: He knows (ʿ-l-m)' }, { t: 'word', ref: [113, 2, 4], caption: 'khalaqa: He created (kh-l-q)' },
        { t: 'word', ref: [2, 2, 2], caption: 'al-kitābu: the Book (k-t-b)' },
      ],
      exercises: [
        { t: 'mcq', q: 'ar-Raḥmān and ar-Raḥīm share the root meaning…', options: ['knowledge', 'mercy', 'creation', 'writing'], answer: 1 },
        { t: 'mcq', q: 'Which word comes from ك ت ب ?', options: ['kitāb', 'ʿilm', 'khalq', 'raḥmah'], answer: 0 },
        { t: 'listen', q: 'Which root does this word come from?', ref: [113, 2, 4], options: ['kh-l-q', 'ʿ-l-m', 'r-ḥ-m'], answer: 0 },
        { t: 'tf', q: 'Most Arabic words come from a 3-letter root.', answer: true },
      ],
    }),
    L({
      id: 'pronouns', title: 'Pronouns', emoji: '👥', xp: 20, minutes: 8, summary: 'He, they, you, we, I.',
      blocks: [
        { t: 'table', head: ['Arabic', 'Meaning'], rows: [['huwa', 'he'], ['hiya', 'she'], ['hum', 'they'], ['anta', 'you (m.)'], ['antum', 'you (pl.)'], ['anā', 'I'], ['naḥnu', 'we']] },
        { t: 'text', text: 'Pronouns also attach to the END of words: **-hu** (him/his), **-hum** (them/their), **-ka** (you/your), **-nā** (us/our), **-ī** (me/my).' },
        { t: 'word', ref: [112, 1, 2], caption: 'huwa: He' },
        { t: 'word', ref: [1, 7, 4], caption: 'ʿalayhim: on THEM (-him)' },
        { t: 'word', ref: [1, 5, 1], caption: 'iyyāka: You alone (-ka)' },
        { t: 'word', ref: [1, 6, 1], caption: 'ihdinā: guide US (-nā)' },
      ],
      exercises: [
        { t: 'mcq', q: '"hum" means…', options: ['he', 'they', 'we', 'you'], answer: 1 },
        { t: 'mcq', q: 'In "ihdinā" the ending -nā means…', options: ['me', 'us', 'them', 'you'], answer: 1 },
        { t: 'listen', q: 'What does this word mean?', ref: [112, 1, 2], options: ['He', 'We', 'You'], answer: 0 },
        { t: 'match', q: 'Match the suffix', pairs: [['-hu', 'him / his'], ['-ka', 'you / your'], ['-nā', 'us / our'], ['-hum', 'them / their']] },
      ],
    }),
    L({
      id: 'prepositions', title: 'Prepositions', emoji: '📍', xp: 15, minutes: 6, summary: 'Small words, big meaning.',
      blocks: [
        { t: 'table', head: ['Arabic', 'Meaning'], rows: [['min', 'from'], ['ilā', 'to'], ['fī', 'in'], ['ʿalā', 'on'], ['bi- (prefix)', 'with / by / in'], ['li- (prefix)', 'for / to'], ['ʿan', 'about / from'], ['maʿa', 'with']] },
        { t: 'word', ref: [1, 1, 1], caption: 'bi-smi: IN the name' }, { t: 'word', ref: [1, 2, 2], caption: 'li-llāhi: FOR Allah' },
        { t: 'word', ref: [113, 1, 3], caption: 'bi-rabbi: IN the Lord' },
      ],
      exercises: [
        { t: 'mcq', q: 'The prefix "li-" in "lillāhi" means…', options: ['in', 'for / to', 'from', 'on'], answer: 1 },
        { t: 'mcq', q: '"ilā" means…', options: ['to', 'in', 'from', 'with'], answer: 0 },
        { t: 'match', q: 'Match', pairs: [['min', 'from'], ['fī', 'in'], ['ʿalā', 'on'], ['maʿa', 'with']] },
      ],
    }),
    L({
      id: 'verbs', title: 'Verb patterns', emoji: '⚙️', xp: 25, minutes: 9, summary: 'Past, present and doer.',
      blocks: [
        { t: 'text', text: 'Arabic verbs follow patterns built on the root letters (shown with ف ع ل): **faʿala** = he did (past), **yafʿalu** = he does (present), **fāʿil** = doer, **mafʿūl** = the thing done.' },
        { t: 'table', head: ['Pattern', 'k-t-b', 'ʿ-b-d'], rows: [['faʿala (past)', 'kataba', 'ʿabada'], ['yafʿalu (present)', 'yaktubu', 'yaʿbudu'], ['fāʿil (doer)', 'kātib', 'ʿābid'], ['mafʿūl (done)', 'maktūb', 'maʿbūd']] },
        { t: 'word', ref: [1, 5, 2], caption: 'naʿbudu: WE worship (present, "na-" = we)' },
        { t: 'word', ref: [109, 2, 4], caption: 'taʿbudūna: YOU worship' },
        { t: 'word', ref: [113, 2, 4], caption: 'khalaqa: He created (past)' },
      ],
      exercises: [
        { t: 'mcq', q: '"kātib" means…', options: ['he wrote', 'writer', 'written', 'he writes'], answer: 1 },
        { t: 'mcq', q: 'The prefix "na-" in "naʿbudu" means…', options: ['I', 'we', 'they', 'you'], answer: 1 },
        { t: 'mcq', q: 'Which is past tense?', options: ['yaʿbudu', 'khalaqa', 'naʿbudu'], answer: 1 },
        { t: 'tf', q: '"maʿbūd" means "the one who is worshipped".', answer: true },
      ],
    }),
    L({
      id: 'fatiha-wbw', title: 'Al-Fātiḥah word by word', emoji: '🔎', xp: 30, minutes: 10, summary: 'Understand every word you pray.',
      blocks: [
        { t: 'text', text: 'Now put it together. Tap each word to hear it; the meaning is shown underneath.' },
        { t: 'word', ref: [1, 2, 1] }, { t: 'word', ref: [1, 2, 4] }, { t: 'word', ref: [1, 4, 1] }, { t: 'word', ref: [1, 4, 2] }, { t: 'word', ref: [1, 4, 3] },
        { t: 'word', ref: [1, 5, 4] }, { t: 'word', ref: [1, 6, 3] }, { t: 'word', ref: [1, 7, 3] }, { t: 'word', ref: [1, 7, 6] },
      ],
      exercises: [
        { t: 'listen', q: 'Meaning?', ref: [1, 4, 2], options: ['Day', 'Lord', 'Path'], answer: 0 },
        { t: 'listen', q: 'Meaning?', ref: [1, 6, 3], options: ['the straight', 'the worlds', 'the religion'], answer: 0 },
        { t: 'match', q: 'Match', pairs: [['al-ḥamdu', 'praise'], ['ad-dīn', 'judgment / religion'], ['ṣirāṭ', 'path'], ['rabb', 'Lord']] },
        { t: 'listen', q: 'Meaning?', ref: [1, 5, 4], options: ['we ask for help', 'we worship', 'guide us'], answer: 0 },
      ],
    }),
  ],
}

export const COURSES: Course[] = [beginner, intermediate, advanced, basics, arabic]

export const courseById = (id: string) => COURSES.find((c) => c.id === id) ?? null
export const lessonKey = (courseId: string, lessonId: string) => `${courseId}/${lessonId}`

export interface LessonProgress { done: boolean; score: number }
export type ProgressMap = Record<string, LessonProgress>

export function isUnlocked(c: Course, idx: number, p: ProgressMap) {
  return idx === 0 || !!p[lessonKey(c.id, c.lessons[idx - 1].id)]?.done
}

export function courseProgress(c: Course, p: ProgressMap) {
  const done = c.lessons.filter((l) => p[lessonKey(c.id, l.id)]?.done).length
  return { done, total: c.lessons.length, pct: done / c.lessons.length }
}

export function questionBank(tracks: Track[]) {
  return COURSES.filter((c) => tracks.includes(c.track)).flatMap((c) =>
    c.lessons.flatMap((l) => l.exercises.filter((e): e is Extract<Exercise, { t: 'mcq' }> => e.t === 'mcq')),
  )
}
