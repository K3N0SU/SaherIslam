import type { TajweedRule } from '../lib/quran/tajweed'

export type RuleGroup = 'noon' | 'meem' | 'ghunnah' | 'qalqalah' | 'madd' | 'lam' | 'ra' | 'wasl' | 'idgham' | 'waqf'

export interface RuleExample { key: string; words?: number[]; note: string }

export interface TajweedRuleDoc {
  id: string
  group: RuleGroup
  name: string
  arabic: string
  colorKey?: string
  classes?: TajweedRule[]
  definition: string
  letters?: string
  how: string[]
  counts?: string
  examples: RuleExample[]
}

export const RULE_GROUPS: { id: RuleGroup; name: string; arabic: string; desc: string }[] = [
  { id: 'noon', name: 'Noon sakinah & tanween', arabic: 'أحكام النون الساكنة والتنوين', desc: 'Four rules decided by the letter that comes next. Source: Tuḥfat al-Aṭfāl.' },
  { id: 'meem', name: 'Meem sakinah', arabic: 'أحكام الميم الساكنة', desc: 'Three rules for a meem with sukoon.' },
  { id: 'ghunnah', name: 'Ghunnah', arabic: 'الغنة', desc: 'The nasal sound of noon and meem.' },
  { id: 'qalqalah', name: 'Qalqalah', arabic: 'القلقلة', desc: 'The echo of ق ط ب ج د with sukoon.' },
  { id: 'madd', name: 'Madd (lengthening)', arabic: 'المدود', desc: 'How long to stretch the madd letters, counted in "harakat" (beats).' },
  { id: 'lam', name: 'The lams', arabic: 'اللامات', desc: 'The lam of "al-", and the lam of the name Allah.' },
  { id: 'ra', name: 'Ra: heavy or light', arabic: 'التفخيم والترقيق في الراء', desc: 'When ra is full (tafkhīm) and when it is thin (tarqīq).' },
  { id: 'wasl', name: 'Hamzat al-waṣl & silent letters', arabic: 'همزة الوصل', desc: 'Letters that are written but dropped when joining.' },
  { id: 'idgham', name: 'Merging two letters', arabic: 'الإدغام', desc: 'Identical, close and related letters meeting.' },
  { id: 'waqf', name: 'Stopping signs', arabic: 'علامات الوقف', desc: 'The small marks above the text that tell you where to stop or continue.' },
]

export const TAJWEED_RULES: TajweedRuleDoc[] = [
  {
    id: 'izhar', group: 'noon', name: 'Iẓhār ḥalqī (clear)', arabic: 'الإظهار الحلقي', letters: 'ء ه ع ح غ خ',
    definition: 'When noon sakinah or tanween is followed by one of the six throat letters, the noon is pronounced clearly from its own point with no extra ghunnah.',
    how: ['Pronounce the noon fully with the tongue tip on the gum.', 'Move straight to the throat letter: no pause, no nasal stretch.', 'The throat letters are far from the noon, so the noon stays clear.'],
    examples: [{ key: '1:7', words: [3], note: 'anʿamta: noon sakinah before ع' }, { key: '79:40', words: [2, 3], note: 'man khāfa: noon sakinah before خ' }],
  },
  {
    id: 'idgham-g', group: 'noon', name: 'Idghām with ghunnah', arabic: 'الإدغام بغنة', colorKey: 'idghamG', classes: ['idgham_ghunnah'], letters: 'ي ن م و (يَنمُو)',
    definition: 'Noon sakinah or tanween at the end of a word, followed by ي ن م و at the start of the next word, merges into that letter with a nasal sound.',
    how: ['Drop the noon and go straight into the next letter as if it had a shaddah.', 'Hold the ghunnah for 2 counts.', 'Inside one word (e.g. "dunyā") the noon is pronounced clearly instead.'],
    counts: 'Ghunnah: 2 counts',
    examples: [{ key: '109:4', note: 'ʿābidun mā: tanween into meem' }, { key: '106:4', note: 'jūʿin wa-āmanahum: tanween into waw' }],
  },
  {
    id: 'idgham', group: 'noon', name: 'Idghām without ghunnah', arabic: 'الإدغام بلا غنة', colorKey: 'idgham', classes: ['idgham_wo_ghunnah'], letters: 'ل ر',
    definition: 'Noon sakinah or tanween followed by ل or ر merges completely into it with no nasal sound.',
    how: ['Skip the noon entirely.', 'Pronounce the ل or ر with a shaddah.', 'Do not add any ghunnah.'],
    examples: [{ key: '112:4', note: 'yakul lahu: noon into lam' }, { key: '100:11', note: 'yawmaʾidhil lakhabīr: tanween into lam' }],
  },
  {
    id: 'iqlab', group: 'noon', name: 'Iqlāb (conversion)', arabic: 'الإقلاب', colorKey: 'iqlab', classes: ['iqlab'], letters: 'ب',
    definition: 'Noon sakinah or tanween followed by ب changes into a meem, hidden with ghunnah. The mushaf marks it with a small meem.',
    how: ['Turn the noon sound into a meem.', 'Close the lips lightly (do not press).', 'Hold the ghunnah for 2 counts, then release into the ب.'],
    counts: 'Ghunnah: 2 counts',
    examples: [{ key: '91:12', note: 'inbaʿatha → imbaʿatha: noon before ب' }, { key: '80:27', note: 'fa-anbatnā → fa-ambatnā' }],
  },
  {
    id: 'ikhfa', group: 'noon', name: 'Ikhfāʾ ḥaqīqī (hiding)', arabic: 'الإخفاء الحقيقي', colorKey: 'ikhfa', classes: ['ikhafa'], letters: 'ت ث ج د ذ ز س ش ص ض ط ظ ف ق ك',
    definition: 'Before the remaining fifteen letters, the noon is hidden: between clear and merged, with ghunnah.',
    how: ['Do not let the tongue tip touch the gum for the noon.', 'Move the tongue toward the next letter\'s point while the sound goes through the nose.', 'Hold the ghunnah 2 counts. It is heavier before heavy letters (ق ص ض ط ظ) and lighter before light ones.'],
    counts: 'Ghunnah: 2 counts',
    examples: [{ key: '2:4', note: 'unzila, min qablika' }, { key: '97:1', note: 'anzalnāhu' }],
  },
  {
    id: 'ikhfa-shafawi', group: 'meem', name: 'Ikhfāʾ shafawī', arabic: 'الإخفاء الشفوي', colorKey: 'ikhfa', classes: ['ikhafa_shafawi'], letters: 'ب',
    definition: 'Meem sakinah followed by ب is hidden with ghunnah.',
    how: ['Bring the lips together lightly (a gentle closure, not a press).', 'Hold the ghunnah for 2 counts.', 'Then pronounce the ب.'],
    counts: 'Ghunnah: 2 counts',
    examples: [{ key: '100:11', note: 'rabbahum bihim' }, { key: '105:4', note: 'tarmīhim biḥijāratin' }],
  },
  {
    id: 'idgham-shafawi', group: 'meem', name: 'Idghām shafawī (mithlayn)', arabic: 'إدغام المثلين الصغير', colorKey: 'idghamG', classes: ['idgham_shafawi'], letters: 'م',
    definition: 'Meem sakinah followed by another meem: the two merge into one meem with shaddah and ghunnah.',
    how: ['Join the two meems into one doubled meem.', 'Hold the ghunnah 2 counts.'],
    counts: 'Ghunnah: 2 counts',
    examples: [{ key: '106:4', note: 'aṭʿamahum min' }, { key: '97:4', note: 'rabbihim min' }],
  },
  {
    id: 'izhar-shafawi', group: 'meem', name: 'Iẓhār shafawī', arabic: 'الإظهار الشفوي', letters: 'all letters except م and ب',
    definition: 'Meem sakinah before any other letter is pronounced clearly with the lips closed, without extra ghunnah. Take special care before و and ف, which are made with the lips too.',
    how: ['Close the lips for the meem and release.', 'Do not stretch the nasal sound.', 'Before و and ف, keep the meem clear: do not hide it.'],
    examples: [{ key: '1:7', words: [3], note: 'anʿamta: meem sakinah before ت' }, { key: '105:2', words: [1], note: 'alam yajʿal' }],
  },
  {
    id: 'ghunnah', group: 'ghunnah', name: 'Ghunnah mushaddadah', arabic: 'الغنة المشددة', colorKey: 'ghunnah', classes: ['ghunnah'], letters: 'نّ مّ',
    definition: 'Every noon and meem with shaddah carries a full ghunnah.',
    how: ['Hold the nasal sound for 2 counts.', 'Pinch test: with your nose pinched the sound should stop.'],
    counts: '2 counts',
    examples: [{ key: '114:1', note: 'an-nās' }, { key: '78:1', note: 'ʿamma' }],
  },
  {
    id: 'qalqalah-sughra', group: 'qalqalah', name: 'Qalqalah ṣughrā (minor)', arabic: 'القلقلة الصغرى', colorKey: 'qalqalah', classes: ['qalaqah'], letters: 'ق ط ب ج د (قُطْبُ جَدٍّ)',
    definition: 'A qalqalah letter with sukoon in the middle of a word or phrase gets a light bounce.',
    how: ['Pronounce the letter with sukoon.', 'Release it with a small echo, without adding any vowel sound.', 'The bounce follows the letter: fuller for ق and ط, lighter for the others.'],
    examples: [{ key: '97:1', note: 'al-qadr: dal sakinah mid-word' }, { key: '105:2', note: 'yajʿal: jeem sakinah' }],
  },
  {
    id: 'qalqalah-kubra', group: 'qalqalah', name: 'Qalqalah kubrā (major)', arabic: 'القلقلة الكبرى', colorKey: 'qalqalah', classes: ['qalaqah'], letters: 'ق ط ب ج د',
    definition: 'When you STOP on a qalqalah letter at the end of a word, the bounce is strongest (strongest of all when it also has shaddah, as in "al-ḥaqq").',
    how: ['Stop on the last letter, making it sakin.', 'Release with a clear echo.', 'Do not let it turn into a vowel ("aḥada" or "aḥadu").'],
    examples: [{ key: '112:1', note: 'aḥad when stopping' }, { key: '113:1', note: 'al-falaq when stopping' }],
  },
  {
    id: 'madd-tabii', group: 'madd', name: 'Madd ṭabīʿī (natural)', arabic: 'المد الطبيعي', colorKey: 'madd2', classes: ['madda_normal'], counts: '2 counts',
    definition: 'A madd letter (ا after fatha, و after dammah, ي after kasrah) with no hamzah or sukoon after it. Also the small "dagger" alif.',
    how: ['Stretch the vowel for exactly 2 counts.', 'Keep the length the same throughout your recitation.'],
    examples: [{ key: '1:4', note: 'māliki' }, { key: '114:1', note: 'an-nās' }],
  },
  {
    id: 'madd-muttasil', group: 'madd', name: 'Madd muttaṣil (joined, obligatory)', arabic: 'المد الواجب المتصل', colorKey: 'madd45', classes: ['madda_obligatory'], counts: '4 or 5 counts',
    definition: 'A madd letter followed by a hamzah in the SAME word. It must be lengthened.',
    how: ['Stretch for 4 or 5 counts (Ḥafṣ via ash-Shāṭibiyyah).', 'Choose one length and keep it consistent.'],
    examples: [{ key: '110:1', note: 'jāʾa' }, { key: '2:19', note: 'as-samāʾi' }],
  },
  {
    id: 'madd-munfasil', group: 'madd', name: 'Madd munfaṣil (separated, permissible)', arabic: 'المد الجائز المنفصل', colorKey: 'madd45', classes: ['madda_obligatory'], counts: '4 or 5 counts (2 is also narrated via aṭ-Ṭayyibah)',
    definition: 'A madd letter at the END of a word, with a hamzah at the start of the next word. (The Quran.com colours show it with the same colour as muttaṣil.)',
    how: ['Usually 4 or 5 counts in Ḥafṣ, matching your muttaṣil.', 'If you stop on the first word, it becomes a natural 2-count madd.'],
    examples: [{ key: '2:4', note: 'bimā unzila' }, { key: '109:3', note: 'wa lā antum' }],
  },
  {
    id: 'madd-arid', group: 'madd', name: 'Madd ʿāriḍ lis-sukūn', arabic: 'المد العارض للسكون', colorKey: 'madd246', classes: ['madda_permissible'], counts: '2, 4 or 6 counts',
    definition: 'A madd letter followed by a letter that becomes sakin only because you stop on it, usually at the end of an ayah.',
    how: ['When stopping, choose 2, 4 or 6 counts.', 'Be consistent across similar stops.', 'When continuing (not stopping), it is just a natural 2-count madd.'],
    examples: [{ key: '1:2', note: 'al-ʿālamīn when stopping' }, { key: '1:5', note: 'nastaʿīn when stopping' }],
  },
  {
    id: 'madd-leen', group: 'madd', name: 'Madd līn', arabic: 'مد اللين', colorKey: 'madd246', classes: ['madda_permissible'], counts: '2, 4 or 6 counts when stopping',
    definition: 'Waw or ya sakinah after a fatha (aw / ay), when you stop on the letter after it.',
    how: ['Only stretched when stopping.', 'Glide smoothly; keep it no longer than your madd ʿāriḍ.'],
    examples: [{ key: '106:4', note: 'khawf when stopping' }, { key: '106:1', note: 'quraysh when stopping' }],
  },
  {
    id: 'madd-lazim-kalimi', group: 'madd', name: 'Madd lāzim kalimī', arabic: 'المد اللازم الكلمي', colorKey: 'madd6', classes: ['madda_necessary'], counts: '6 counts',
    definition: 'A madd letter followed by a permanent sukoon or shaddah in the same word.',
    how: ['Always 6 counts, whether stopping or continuing.'],
    examples: [{ key: '1:7', note: 'aḍ-ḍāllīn' }],
  },
  {
    id: 'madd-lazim-harfi', group: 'madd', name: 'Madd lāzim ḥarfī', arabic: 'المد اللازم الحرفي', colorKey: 'madd6', classes: ['madda_necessary'], counts: '6 counts',
    definition: 'In the disjoined letters that open some surahs, letters whose names have three sounds with a madd in the middle (ن ق ص ع س ل ك م) are stretched 6 counts.',
    how: ['Say the letter names: "Alif, Lāāām, Mīīīm".', 'Stretch the middle madd 6 counts. (ʿAyn may be 4 or 6.)'],
    examples: [{ key: '2:1', note: 'Alif Lām Mīm' }, { key: '50:1', note: 'Qāf' }],
  },
  {
    id: 'madd-silah', group: 'madd', name: 'Madd ṣilah', arabic: 'مد الصلة', colorKey: 'madd2', classes: ['madda_normal', 'madda_obligatory'], counts: 'ṣughrā 2 · kubrā 4–5',
    definition: 'The pronoun ha (هُۥ / هِۦ) between two voweled letters is lengthened. Followed by a hamzah it becomes ṣilah kubrā, like munfaṣil.',
    how: ['Ṣughrā: 2 counts.', 'Kubrā (before a hamzah): 4 or 5 counts.', 'Not lengthened when you stop on it.'],
    examples: [{ key: '112:4', note: 'lahū (ṣughrā)' }, { key: '104:3', note: 'mālahū akhladah (kubrā)' }],
  },
  {
    id: 'lam-shamsiyyah', group: 'lam', name: 'Lām shamsiyyah (sun letters)', arabic: 'اللام الشمسية', colorKey: 'silent', classes: ['laam_shamsiyah'], letters: 'ت ث د ذ ر ز س ش ص ض ط ظ ل ن',
    definition: 'The lam of "al-" is silent before these 14 letters, which get a shaddah instead.',
    how: ['Skip the lam.', 'Double the next letter: "ash-shams", "an-nās".'],
    examples: [{ key: '1:1', note: 'ar-raḥmān' }, { key: '114:1', note: 'an-nās' }],
  },
  {
    id: 'lam-qamariyyah', group: 'lam', name: 'Lām qamariyyah (moon letters)', arabic: 'اللام القمرية', letters: 'ا ب غ ح ج ك و خ ف ع ق ي م ه (اِبْغِ حَجَّكَ وَخَفْ عَقِيمَهُ)',
    definition: 'Before these 14 letters the lam of "al-" is pronounced clearly with sukoon.',
    how: ['Pronounce the lam sakinah clearly.', 'Then the next letter normally: "al-qamar", "al-ḥamd".'],
    examples: [{ key: '1:2', words: [1], note: 'al-ḥamdu' }, { key: '113:1', words: [4], note: 'al-falaq' }],
  },
  {
    id: 'lam-allah', group: 'lam', name: 'The lam of "Allah"', arabic: 'لام لفظ الجلالة',
    definition: 'The lam of the name Allah is heavy (tafkhīm) after a fatha or dammah, and light (tarqīq) after a kasrah.',
    how: ['After fatha/dammah: raise the back of the tongue, a full "Allāh".', 'After kasrah: keep it light, "-illāh".', 'Starting with the name (hamzat al-waṣl with fatha) it is heavy.'],
    examples: [{ key: '112:1', words: [2, 3], note: 'huwa Allāhu: heavy (after dammah)' }, { key: '1:1', words: [1, 2], note: 'bismi-llāhi: light (after kasrah)' }],
  },
  {
    id: 'ra', group: 'ra', name: 'Tafkhīm and tarqīq of ra', arabic: 'تفخيم الراء وترقيقها',
    definition: 'Ra is heavy with fatha or dammah and when sakin after fatha or dammah; light with kasrah and when sakin after an original kasrah (unless a heavy letter follows in the same word).',
    how: ['Heavy: raise the back of the tongue and hollow the mouth.', 'Light: keep the tongue low and the sound thin.', 'Ra sakinah after hamzat al-waṣl ("irjiʿī") is heavy: the kasrah is temporary.', 'Stopping on ra after ya sakinah or a kasrah makes it light ("khayr").'],
    examples: [{ key: '1:2', words: [3], note: 'rabbi: heavy (fatha)' }, { key: '1:7', words: [5], note: 'ghayri: light (kasrah)' }, { key: '108:2', words: [3], note: 'wanḥar: heavy (sakin after fatha)' }],
  },
  {
    id: 'hamzat-wasl', group: 'wasl', name: 'Hamzat al-waṣl', arabic: 'همزة الوصل', colorKey: 'silent', classes: ['ham_wasl'],
    definition: 'A connecting hamzah (ٱ) that is pronounced only when you START with it. When joined to the previous word it is silent.',
    how: ['Joining: skip it and link the previous vowel to the next letter.', 'Starting a verb with it: use dammah if the third letter has dammah, otherwise kasrah ("ihdinā").', 'Starting a noun with "al-": use fatha ("al-ḥamdu").'],
    examples: [{ key: '1:6', note: 'ihdinā: start with "ih-"' }, { key: '1:2', note: 'al-ḥamdu: start with "al-"' }],
  },
  {
    id: 'silent', group: 'wasl', name: 'Silent letters', arabic: 'الحروف التي لا تُنطق', colorKey: 'silent', classes: ['slnt'],
    definition: 'Letters written in the mushaf but not pronounced, such as the alif after the plural waw (e.g. "āmanū"), marked with a small circle.',
    how: ['Do not pronounce letters carrying the small circle (۟).', 'The madd before them is a normal 2-count madd.'],
    examples: [{ key: '103:3', note: 'āmanū wa ʿamilū: the final alifs are silent' }],
  },
  {
    id: 'mutajanisayn', group: 'idgham', name: 'Idghām mutajānisayn', arabic: 'إدغام المتجانسين', colorKey: 'idgham', classes: ['idgham_mutajanisayn'],
    definition: 'Two letters from the SAME point but with different attributes (e.g. د into ت, ت into ط, ث into ذ) where the first has sukoon: the first merges into the second.',
    how: ['Skip the first letter and double the second.', 'In ت into ط (e.g. "basaṭta") the heaviness of ط remains partly (incomplete idghām).'],
    examples: [{ key: '109:4', note: 'ʿabattum: د into ت' }, { key: '7:176', note: 'yalhath dhālika: ث into ذ' }],
  },
  {
    id: 'mutaqaribayn', group: 'idgham', name: 'Idghām mutaqāribayn', arabic: 'إدغام المتقاربين', colorKey: 'idgham', classes: ['idgham_mutaqaribayn'],
    definition: 'Two letters CLOSE in point or attribute where the first has sukoon, e.g. ق into ك, ل into ر.',
    how: ['Merge the first into the second.', 'In "nakhluqkum" most reciters merge fully (complete idghām).'],
    examples: [{ key: '77:20', note: 'nakhluqkum: ق into ك' }],
  },
  {
    id: 'waqf', group: 'waqf', name: 'Waqf signs', arabic: 'علامات الوقف',
    definition: 'Small marks printed above the line tell you where you must, may, or should not stop. ۘ = must stop (lāzim). ۙ = do not stop. ۚ = stopping is allowed. ۖ = continuing is better. ۗ = stopping is better. ۛ ۛ = stop at one of the two places, not both (muʿānaqah).',
    how: ['Stop on a sakin sound: drop the final vowel (and tanween), or turn fatḥatayn into a long ā.', 'Never stop in the middle of a meaning; if you run out of breath, go back a few words and continue.', 'Ta marbūṭah (ة) becomes a "h" when you stop.'],
    examples: [{ key: '2:2', note: 'ۛ … ۛ : muʿānaqah, stop at only one' }, { key: '2:255', note: 'several ۚ ۗ ۖ signs in Āyat al-Kursī' }],
  },
]

export const ruleDoc = (id: string) => TAJWEED_RULES.find((r) => r.id === id) ?? null
