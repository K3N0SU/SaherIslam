
export type Posture =
  | 'stand' | 'takbir' | 'qiyam' | 'ruku' | 'itidal' | 'sujood' | 'jalsah' | 'tashahhud' | 'salamR' | 'salamL' | 'dua' | 'none'

export type BodyPart = 'hands' | 'mouth' | 'nose' | 'face' | 'arms' | 'head' | 'ears' | 'feet' | 'body'

export type Madhab = 'hanafi' | 'shafii' | 'maliki' | 'hanbali'
export const MADHABS: { id: Madhab; name: string }[] = [
  { id: 'hanafi', name: 'Ḥanafī' }, { id: 'shafii', name: 'Shāfiʿī' }, { id: 'maliki', name: 'Mālikī' }, { id: 'hanbali', name: 'Ḥanbalī' },
]

export type Dhikr =
  | { hisn: number; ids?: number[] }
  | { quran: number; from?: number; to?: number }
  | { takbir: true }
  | { say: string; meaning: string }

export interface Step {
  id: string
  title: string
  posture: Posture
  highlight?: BodyPart[]
  text: string
  kids: string
  dhikr?: Dhikr[]
  times?: number
  seconds?: number
  madhab?: Partial<Record<Madhab, string>>
  note?: string
}

export interface Guide { id: string; title: string; emoji: string; desc: string; intro: string; steps: Step[]; sources?: string; prayAlong?: boolean }

const S = {
  niyyah: { id: 'niyyah', title: 'Intention & facing the qiblah', posture: 'stand', seconds: 5,
    text: 'Stand facing the qiblah (towards the Kaʿbah) in a clean place, with your ʿawrah covered and wuḍūʾ done. Make the intention in your heart for the specific prayer (e.g. "the two rakʿahs of Fajr"). It does not need to be said aloud.',
    kids: 'Stand nicely facing the Kaʿbah direction. In your heart, decide which prayer you are praying.' },
  takbir: { id: 'takbir', title: 'Opening takbīr (takbīrat al-iḥrām)', posture: 'takbir', seconds: 4, dhikr: [{ takbir: true }],
    text: 'Raise both hands and say "Allāhu akbar". This takbīr begins the prayer: from now on you do not talk, eat or turn away.',
    kids: 'Lift your hands up and say "Allāhu akbar": Allah is the Greatest! Now the prayer has started.',
    madhab: { hanafi: 'Men raise the hands so the thumbs are near the earlobes; women to the shoulders.', shafii: 'Raise the hands so the palms are level with the shoulders (fingertips near the tops of the ears).', maliki: 'Raise the hands to the shoulders (or chest) in the opening takbīr.', hanbali: 'Raise the hands to the shoulders or the ears; both are narrated.' } },
  hands: { id: 'hands', title: 'Place the hands', posture: 'qiyam', seconds: 3,
    text: 'Place the right hand over the left. Look at the place where your forehead will go in sujūd and stand calmly.',
    kids: 'Put your right hand on top of your left hand and look down at your prayer mat.',
    madhab: { hanafi: 'Men: below the navel. Women: on the chest.', shafii: 'Below the chest and above the navel, slightly to the left.', maliki: 'The well-known position is leaving the arms at the sides (sadl); holding is also narrated, especially in voluntary prayers.', hanbali: 'Below the navel is the well-known position; under the chest is also narrated.' } },
  opening: { id: 'opening', title: 'Opening supplication (duʿāʾ al-istiftāḥ)', posture: 'qiyam', dhikr: [{ hisn: 16, ids: [28] }],
    text: 'Quietly say an opening supplication. Any of those narrated is fine; this one is short and widely used.',
    kids: 'Say a short praise to Allah quietly.',
    madhab: { maliki: 'The Mālikī school does not recite an opening supplication in obligatory prayers.' } },
  taawwudh: { id: 'taawwudh', title: 'Seek refuge, then Bismillāh', posture: 'qiyam', seconds: 6, dhikr: [{ quran: 16, from: 98, to: 98 }],
    text: 'Seek refuge in Allah from Shayṭān (as commanded in 16:98) quietly, then say "Bismillāh ir-Raḥmān ir-Raḥīm" before Al-Fātiḥah.',
    kids: 'Ask Allah to protect you from Shayṭān, then say Bismillāh.',
    madhab: { shafii: 'The basmalah is an ayah of Al-Fātiḥah and is recited aloud in loud prayers.', hanafi: 'The basmalah is said quietly.', hanbali: 'The basmalah is said quietly.', maliki: 'The well-known view is not to recite the basmalah in obligatory prayers.' } },
  fatiha: { id: 'fatiha', title: 'Recite Al-Fātiḥah', posture: 'qiyam', seconds: 40, dhikr: [{ quran: 1 }],
    text: 'Recite Al-Fātiḥah in every rakʿah, then say "Āmīn". It is recited aloud by the imam in the first two rakʿahs of Fajr, Maghrib and ʿIshāʾ, and quietly in Ẓuhr and ʿAṣr.',
    kids: 'Read Al-Fātiḥah, the Opening. You say it in every rakʿah! Then say "Āmīn".',
    madhab: { hanafi: 'Āmīn is said quietly. The follower listens and does not recite behind the imam.', shafii: 'Āmīn is said aloud in loud prayers. Al-Fātiḥah is obligatory for the follower too.', maliki: 'Āmīn is said quietly; the follower is silent in loud prayers.', hanbali: 'Āmīn is said aloud in loud prayers.' } },
  surah: { id: 'surah', title: 'Recite another surah', posture: 'qiyam', seconds: 15, dhikr: [{ quran: 112 }],
    text: 'In the first two rakʿahs, recite some more Quran after Al-Fātiḥah, for example Sūrat al-Ikhlāṣ.',
    kids: 'In the first two rakʿahs, read a short surah too, like Qul huwa Allāhu aḥad.' },
  ruku: { id: 'ruku', title: 'Rukūʿ (bowing)', posture: 'ruku', dhikr: [{ takbir: true }, { hisn: 17, ids: [33] }], times: 3,
    text: 'Say "Allāhu akbar" and bow, hands on knees, back straight and level with the head. Stay calm and say the dhikr (at least once; three times is Sunnah).',
    kids: 'Say "Allāhu akbar" and bow down with your hands on your knees and a flat back like a table.',
    madhab: { shafii: 'Raise the hands when going into rukūʿ.', hanbali: 'Raise the hands when going into rukūʿ.', hanafi: 'Hands are not raised here.', maliki: 'The well-known view is not to raise the hands here.' } },
  rise: { id: 'rise', title: 'Rising from rukūʿ (iʿtidāl)', posture: 'itidal', dhikr: [{ hisn: 18, ids: [38, 39] }],
    text: 'Rise to standing while saying "Samiʿa Allāhu liman ḥamidah", then once upright: "Rabbanā wa lakal-ḥamd…". Stand straight and still for a moment.',
    kids: 'Stand back up straight and praise Allah.',
    madhab: { shafii: 'Raise the hands while rising.', hanbali: 'Raise the hands while rising.', hanafi: 'Hands are not raised.', maliki: 'Hands are not raised (well-known view).' } },
  sujood: { id: 'sujood', title: 'Sujūd (prostration)', posture: 'sujood', dhikr: [{ takbir: true }, { hisn: 19, ids: [41] }], times: 3,
    text: 'Say "Allāhu akbar" and prostrate on seven parts: forehead with nose, both palms, both knees and the toes of both feet. Keep the elbows off the ground and away from the sides. Say the dhikr (three times is Sunnah).',
    kids: 'Say "Allāhu akbar" and put your forehead and nose on the floor. This is when you are closest to Allah!',
    madhab: { hanafi: 'Knees first, then hands, when going down.', maliki: 'Hands first, then knees.', shafii: 'Knees first, then hands.', hanbali: 'Knees first, then hands.' } },
  jalsah: { id: 'jalsah', title: 'Sitting between the two sujūd', posture: 'jalsah', dhikr: [{ takbir: true }, { hisn: 20, ids: [48] }],
    text: 'Say "Allāhu akbar" and sit up, resting on the left foot with the right foot upright, hands on the thighs. Pause calmly and ask for forgiveness.',
    kids: 'Sit up for a moment and ask Allah to forgive you.' },
  sujood2: { id: 'sujood2', title: 'Second sujūd', posture: 'sujood', dhikr: [{ takbir: true }, { hisn: 19, ids: [41] }], times: 3,
    text: 'Say "Allāhu akbar" and prostrate again exactly as before. This completes the rakʿah.',
    kids: 'Go down into sujūd again. One rakʿah finished!' },
  standUp: { id: 'stand-up', title: 'Stand for the next rakʿah', posture: 'stand', dhikr: [{ takbir: true }], seconds: 4,
    text: 'Say "Allāhu akbar" and stand up for the next rakʿah. It is the same, without the opening supplication.',
    kids: 'Stand up for the next rakʿah, saying "Allāhu akbar".' },
  tashahhud: { id: 'tashahhud', title: 'Tashahhud', posture: 'tashahhud', dhikr: [{ hisn: 22, ids: [52] }],
    text: 'After the second sujūd of the second rakʿah (and of the last rakʿah) sit and recite the tashahhud, pointing the right index finger.',
    kids: 'Sit and read the tashahhud. Point your finger to show Allah is One.',
    madhab: { hanafi: 'Sit on the left foot (iftirāsh) in both sittings. Raise the finger at "lā ilāha" and lower it at "illā Allāh".', shafii: 'Iftirāsh in the middle sitting, tawarruk (left hip on the ground) in the final one. Raise the finger at "illā Allāh".', maliki: 'Tawarruk in both sittings; the finger is moved gently side to side.', hanbali: 'Iftirāsh in the middle sitting, tawarruk in the final sitting of a prayer with two tashahhuds. Point when mentioning Allah.' } },
  salawat: { id: 'salawat', title: 'Ṣalāh upon the Prophet ﷺ', posture: 'tashahhud', dhikr: [{ hisn: 23, ids: [53] }],
    text: 'In the final sitting, after the tashahhud, send blessings upon the Prophet ﷺ (al-ṣalāt al-Ibrāhīmiyyah).',
    kids: 'Send blessings on our Prophet Muhammad ﷺ.' },
  beforeSalam: { id: 'before-salam', title: 'Supplication before salām', posture: 'tashahhud', dhikr: [{ hisn: 24, ids: [55] }],
    text: 'Ask Allah for protection and anything good before ending the prayer. This duʿāʾ is especially recommended.',
    kids: 'Make a duʿāʾ: ask Allah for good things.' },
  salamR: { id: 'salam-r', title: 'Salām to the right', posture: 'salamR', seconds: 4, dhikr: [{ say: 'As-salāmu ʿalaykum wa raḥmatullāh', meaning: 'Peace be upon you and the mercy of Allah' }],
    text: 'Turn your head to the right and say the salām.',
    kids: 'Turn your head to the right and say salām.' },
  salamL: { id: 'salam-l', title: 'Salām to the left', posture: 'salamL', seconds: 4, dhikr: [{ say: 'As-salāmu ʿalaykum wa raḥmatullāh', meaning: 'Peace be upon you and the mercy of Allah' }],
    text: 'Turn to the left and say it again. The prayer is complete.',
    kids: 'Now to the left. You finished your prayer! 🎉',
    madhab: { maliki: 'One salām to the right is the obligatory part; the second is Sunnah for a follower.', shafii: 'The first salām is obligatory, the second Sunnah.', hanbali: 'Both salāms are counted as required in the well-known view.', hanafi: 'The salām is wājib; both are said.' } },
  after: { id: 'after', title: 'Remembrance after the prayer', posture: 'dua', dhikr: [{ hisn: 25, ids: [66, 69] }],
    text: 'Stay seated a little and remember Allah: seek forgiveness three times, then the tasbīḥ (33 + 33 + 33 + 1).',
    kids: 'Say "Astaghfirullāh" and count your tasbīḥ on your fingers.' },
} satisfies Record<string, Step>

const salahSteps: Step[] = [S.niyyah, S.takbir, S.hands, S.opening, S.taawwudh, S.fatiha, S.surah, S.ruku, S.rise, S.sujood, S.jalsah, S.sujood2, S.standUp, S.tashahhud, S.salawat, S.beforeSalam, S.salamR, S.salamL, S.after]

export const PRAYERS = [
  { id: 'fajr', name: 'Fajr', rakahs: 2 },
  { id: 'dhuhr', name: 'Ẓuhr', rakahs: 4 },
  { id: 'asr', name: 'ʿAṣr', rakahs: 4 },
  { id: 'maghrib', name: 'Maghrib', rakahs: 3 },
  { id: 'isha', name: 'ʿIshāʾ', rakahs: 4 },
] as const

export interface PrayAlongStep extends Step { rakah: number }

export function prayAlong(rakahs: number): PrayAlongStep[] {
  const out: PrayAlongStep[] = []
  const add = (s: Step, r: number) => out.push({ ...s, rakah: r })
  for (let r = 1; r <= rakahs; r++) {
    if (r === 1) { add(S.niyyah, r); add(S.takbir, r); add(S.hands, r); add(S.opening, r); add(S.taawwudh, r) }
    add(S.fatiha, r)
    if (r <= 2) add(S.surah, r)
    add(S.ruku, r); add(S.rise, r); add(S.sujood, r); add(S.jalsah, r); add(S.sujood2, r)
    if (r === rakahs) { add(S.tashahhud, r); add(S.salawat, r); add(S.beforeSalam, r); add(S.salamR, r); add(S.salamL, r); add(S.after, r) }
    else if (r === 2) { add(S.tashahhud, r); add(S.standUp, r) }
    else add(S.standUp, r)
  }
  return out
}

export const RAKAH_TABLE = [
  { prayer: 'Fajr', before: '2 (muʾakkadah)', fard: 2, after: '—', note: 'The 2 sunnah before Fajr are the most emphasised of all.' },
  { prayer: 'Ẓuhr', before: '4 (Ḥanafī) · 2 or 4 (others)', fard: 4, after: '2', note: 'Shāfiʿī/Ḥanbalī count 2 before as muʾakkadah; Ḥanafī count 4.' },
  { prayer: 'ʿAṣr', before: '4 (not muʾakkadah)', fard: 4, after: '—', note: 'No voluntary prayer after ʿAṣr until sunset.' },
  { prayer: 'Maghrib', before: '—', fard: 3, after: '2', note: '' },
  { prayer: 'ʿIshāʾ', before: '4 (not muʾakkadah)', fard: 4, after: '2 + witr', note: 'Witr: Ḥanafī 3 rakʿahs (wājib); others 1, 3 or more (Sunnah muʾakkadah).' },
  { prayer: 'Jumuʿah', before: '—', fard: 2, after: '2 or 4', note: 'Replaces Ẓuhr on Friday, after two khuṭbahs.' },
]

export const GUIDES: Guide[] = [
  {
    id: 'salah', title: 'How to pray', emoji: '🤲', prayAlong: true,
    desc: 'Every step of a two-rakʿah prayer, with the words to say.',
    intro: 'This walks through a 2-rakʿah prayer such as Fajr. Longer prayers repeat the rakʿah, with a tashahhud after the second rakʿah. Use "Pray along" to follow any of the five prayers step by step.',
    sources: 'Dhikr: Ḥiṣn al-Muslim (chapters 16–25). Quran: Quran.com.',
    steps: salahSteps,
  },
  {
    id: 'wudu', title: 'Wuḍūʾ (ablution)', emoji: '💧',
    desc: 'Washing for prayer, step by step.',
    intro: 'Wuḍūʾ is required for ṣalāh. The four obligatory acts are in Quran 5:6: washing the face, the arms to the elbows, wiping the head, and washing the feet to the ankles. The rest is the Sunnah way.',
    sources: 'Quran 5:6. Dhikr: Ḥiṣn al-Muslim chapters 8 and 9.',
    steps: [
      { id: 'w-niyyah', title: 'Intention', posture: 'stand', seconds: 4, text: 'Intend in your heart to make wuḍūʾ for prayer.', kids: 'Think: "I am making wuḍūʾ to pray."', madhab: { hanafi: 'Intention is Sunnah (the wuḍūʾ is valid without it, but without reward).', shafii: 'Intention is obligatory.', maliki: 'Intention is obligatory.', hanbali: 'Intention is obligatory.' } },
      { id: 'w-bismillah', title: 'Say Bismillāh', posture: 'stand', seconds: 3, dhikr: [{ hisn: 8 }], text: 'Begin with the name of Allah.', kids: 'Say "Bismillāh".', madhab: { hanbali: 'Saying it is obligatory when remembered (well-known view).' } },
      { id: 'w-hands', title: 'Wash the hands', posture: 'stand', highlight: ['hands'], times: 3, seconds: 6, text: 'Wash both hands up to the wrists three times, between the fingers too.', kids: 'Wash your hands 3 times. Don\'t forget between your fingers!' },
      { id: 'w-mouth', title: 'Rinse the mouth', posture: 'stand', highlight: ['mouth'], times: 3, seconds: 6, text: 'Take water into the mouth with the right hand, swirl it and spit it out, three times.', kids: 'Swish water in your mouth and spit it out, 3 times.' },
      { id: 'w-nose', title: 'Rinse the nose', posture: 'stand', highlight: ['nose'], times: 3, seconds: 6, text: 'Sniff water gently into the nose with the right hand and blow it out with the left, three times.', kids: 'Sniff a little water into your nose and blow it out, 3 times.' },
      { id: 'w-face', title: 'Wash the face', posture: 'stand', highlight: ['face'], times: 3, seconds: 6, text: 'Wash the whole face from the hairline to the chin and from ear to ear, three times.', kids: 'Wash your whole face, 3 times.' },
      { id: 'w-arms', title: 'Wash the arms', posture: 'stand', highlight: ['arms'], times: 3, seconds: 8, text: 'Wash the right arm from the fingertips up to and including the elbow three times, then the left.', kids: 'Wash your right arm up to the elbow 3 times, then your left arm.' },
      { id: 'w-head', title: 'Wipe the head', posture: 'stand', highlight: ['head'], seconds: 5, text: 'With wet hands, wipe from the front of the head to the back and return, once.', kids: 'Wipe your wet hands over your head, front to back and back again.', madhab: { hanafi: 'At least a quarter of the head is obligatory.', shafii: 'Wiping any part of the head fulfils the obligation; the whole head is Sunnah.', maliki: 'The whole head is obligatory.', hanbali: 'The whole head, with the ears, is obligatory.' } },
      { id: 'w-ears', title: 'Wipe the ears', posture: 'stand', highlight: ['ears'], seconds: 4, text: 'Wipe inside the ears with the index fingers and behind them with the thumbs.', kids: 'Clean your ears with your wet fingers.' },
      { id: 'w-feet', title: 'Wash the feet', posture: 'stand', highlight: ['feet'], times: 3, seconds: 8, text: 'Wash the right foot up to and including the ankle three times, between the toes too, then the left.', kids: 'Wash your right foot 3 times, then your left foot. Get between the toes!' },
      { id: 'w-dua', title: 'Supplication after wuḍūʾ', posture: 'dua', dhikr: [{ hisn: 9, ids: [13] }], text: 'Finish with the testimony.', kids: 'Say the shahādah. Your wuḍūʾ is done! ✨', madhab: { shafii: 'Order (tartīb) of the four obligatory acts is required.', hanbali: 'Order and continuity (muwālāh) are required.', maliki: 'Continuity is required; order is Sunnah.', hanafi: 'Order and continuity are Sunnah.' } },
    ],
  },
  {
    id: 'ghusl', title: 'Ghusl (full bath)', emoji: '🚿',
    desc: 'The ritual bath after major impurity.',
    intro: 'Ghusl is required after major ritual impurity (janābah), and after menstruation and post-natal bleeding end. It is Sunnah for Jumuʿah and the two Eids.',
    sources: 'Quran 5:6. Method summarised from the narrations of ʿĀʾishah and Maymūnah (al-Bukhārī, Muslim).',
    steps: [
      { id: 'g-niyyah', title: 'Intention & Bismillāh', posture: 'stand', seconds: 4, dhikr: [{ hisn: 8 }], text: 'Intend ghusl in your heart and say Bismillāh.', kids: 'Decide in your heart you are doing ghusl and say Bismillāh.' },
      { id: 'g-hands', title: 'Wash hands and private parts', posture: 'stand', highlight: ['hands'], seconds: 6, text: 'Wash the hands, then wash away any impurity from the private parts with the left hand.', kids: 'Wash your hands and clean yourself.' },
      { id: 'g-wudu', title: 'Make wuḍūʾ', posture: 'stand', highlight: ['face', 'arms'], seconds: 10, text: 'Perform wuḍūʾ as for prayer. The feet may be washed at the end.', kids: 'Do your wuḍūʾ like before prayer.' },
      { id: 'g-head', title: 'Pour water over the head', posture: 'stand', highlight: ['head'], times: 3, seconds: 8, text: 'Pour water over the head three times, working it into the roots of the hair.', kids: 'Pour water on your head 3 times.' },
      { id: 'g-body', title: 'Wash the whole body', posture: 'stand', highlight: ['body'], seconds: 10, text: 'Wash the whole body, the right side then the left, making sure water reaches every part, including the navel, armpits and behind the ears.', kids: 'Wash your whole body: right side, then left side.', madhab: { hanafi: 'Obligatory: rinsing the mouth, the nose, and washing the whole body.', shafii: 'Obligatory: intention and washing the whole body.', maliki: 'Obligatory: intention, the whole body, rubbing (dalk) and continuity.', hanbali: 'Obligatory: the whole body including the mouth and nose.' } },
    ],
  },
  {
    id: 'tayammum', title: 'Tayammum (dry ablution)', emoji: '🪨',
    desc: 'Purifying with clean earth when water is unavailable.',
    intro: 'When there is no water, or using it would cause harm (illness, extreme cold with no means to warm it), tayammum with clean earth replaces wuḍūʾ or ghusl (Quran 4:43, 5:6).',
    sources: 'Quran 4:43 and 5:6.',
    steps: [
      { id: 't-niyyah', title: 'Intention & Bismillāh', posture: 'stand', seconds: 4, dhikr: [{ hisn: 8 }], text: 'Intend tayammum for prayer and say Bismillāh.', kids: 'Decide in your heart and say Bismillāh.' },
      { id: 't-strike', title: 'Strike clean earth', posture: 'stand', highlight: ['hands'], seconds: 4, text: 'Strike clean earth, sand or stone lightly with both palms, then blow or shake off the excess.', kids: 'Pat clean earth with both hands and blow off the extra dust.' },
      { id: 't-face', title: 'Wipe the face', posture: 'stand', highlight: ['face'], seconds: 4, text: 'Wipe the whole face once with both palms.', kids: 'Wipe your face once.' },
      { id: 't-hands', title: 'Wipe the hands', posture: 'stand', highlight: ['hands', 'arms'], seconds: 5, text: 'Wipe the back of the right hand with the left palm, then the left with the right.', kids: 'Wipe your hands, right then left.', madhab: { hanafi: 'Two strikes: one for the face, one for the arms up to the elbows.', shafii: 'Two strikes: face, then arms up to the elbows.', maliki: 'One strike for face and hands to the wrists is obligatory; wiping to the elbows is recommended.', hanbali: 'One strike for the face and the hands up to the wrists.' } },
    ],
  },
  {
    id: 'sahw', title: 'Sujūd as-sahw', emoji: '🔄',
    desc: 'The prostrations of forgetfulness.',
    intro: 'If you forget part of the prayer, add something by mistake, or are unsure how many rakʿahs you prayed, two extra prostrations make up for it.',
    sources: 'Based on the narrations of Ibn Masʿūd, Abū Saʿīd and Dhul-Yadayn (al-Bukhārī, Muslim).',
    steps: [
      { id: 'sh-when', title: 'When it is needed', posture: 'none', text: 'Three causes: (1) adding something (e.g. an extra rakʿah or sujūd), (2) omitting a required act such as the first tashahhud, (3) doubt about how many rakʿahs: build on the number you are sure of (the lower one) and complete the prayer.', kids: 'If you forget something in your prayer or do something extra, you do two special sujūd at the end.' },
      { id: 'sh-pillar', title: 'If a pillar was missed', posture: 'none', text: 'A missed pillar (like rukūʿ or a sujūd) cannot be replaced by sujūd as-sahw: go back and do it, or make up the rakʿah, then do sujūd as-sahw.', kids: 'If you missed a big part, you need to do it again first.' },
      { id: 'sh-how', title: 'How to do it', posture: 'sujood', dhikr: [{ takbir: true }, { hisn: 19, ids: [41] }], text: 'In the final sitting, say "Allāhu akbar" and make two prostrations with a sitting between them, exactly like the normal sujūd.', kids: 'Do two sujūd, just like normal, with a sit in between.', madhab: { hanafi: 'After one salām to the right: two sujūd, then the tashahhud again, then salām.', shafii: 'Before the salām in all cases.', maliki: 'Before the salām for an omission, after the salām for an addition.', hanbali: 'Before the salām generally, after it in the cases where the Prophet ﷺ did so.' } },
      { id: 'sh-salam', title: 'Finish with salām', posture: 'salamR', seconds: 4, text: 'End the prayer with the salām as usual.', kids: 'Say salām to finish.' },
    ],
  },
  {
    id: 'jumuah', title: 'Jumuʿah prayer', emoji: '🕌',
    desc: 'The Friday congregational prayer.',
    intro: 'Jumuʿah replaces Ẓuhr on Friday. It is obligatory on adult, resident Muslim men; women, children, travellers and the sick may attend, and it counts for them (Quran 62:9).',
    sources: 'Quran 62:9–10.',
    steps: [
      { id: 'j-prep', title: 'Prepare', posture: 'stand', highlight: ['body'], seconds: 5, text: 'Take a ghusl, wear clean clothes and perfume (men), go early, and recite Sūrat al-Kahf on Friday (a Sunnah).', kids: 'Have a bath, wear nice clean clothes and go to the masjid early.' },
      { id: 'j-khutbah', title: 'Listen to the khuṭbah', posture: 'jalsah', seconds: 5, text: 'The imam gives two sermons with a short sitting between them. Listen silently; do not talk, even to tell someone to be quiet.', kids: 'Sit quietly and listen to the imam\'s talk.' },
      { id: 'j-pray', title: 'Pray two rakʿahs', posture: 'qiyam', dhikr: [{ quran: 1 }], text: 'After the khuṭbah, pray two rakʿahs behind the imam, who recites aloud.', kids: 'Pray two rakʿahs with everyone.' },
      { id: 'j-after', title: 'After Jumuʿah', posture: 'dua', seconds: 4, text: 'Pray the sunnah after Jumuʿah (2 or 4 rakʿahs), make duʿāʾ (there is an hour on Friday when duʿāʾ is answered) and send blessings on the Prophet ﷺ often.', kids: 'Make lots of duʿāʾ on Friday!' },
    ],
  },
  {
    id: 'eid', title: 'ʿEid prayer', emoji: '🌙',
    desc: 'The prayer of ʿEid al-Fiṭr and ʿEid al-Aḍḥā.',
    intro: 'Two rakʿahs prayed after sunrise on the morning of ʿEid, in congregation, with extra takbīrs. There is no adhān or iqāmah, and the khuṭbah comes after the prayer.',
    steps: [
      { id: 'e-prep', title: 'Morning of ʿEid', posture: 'stand', seconds: 5, text: 'Take a ghusl, wear your best clothes, say the takbīrs of ʿEid on the way. Eat an odd number of dates before ʿEid al-Fiṭr; delay eating until after the prayer on ʿEid al-Aḍḥā. Pay zakāt al-fiṭr before the ʿEid al-Fiṭr prayer.', kids: 'Bath, best clothes, a few dates (on ʿEid al-Fiṭr), and say "Allāhu akbar" on the way!' },
      { id: 'e-r1', title: 'First rakʿah: extra takbīrs', posture: 'takbir', dhikr: [{ takbir: true }], text: 'After the opening takbīr (and opening supplication), say the extra takbīrs, raising the hands each time, then recite Al-Fātiḥah and a surah.', kids: 'Say "Allāhu akbar" a few extra times, then read Al-Fātiḥah.', madhab: { hanafi: '3 extra takbīrs in the first rakʿah, before the recitation.', shafii: '7 extra takbīrs in the first rakʿah.', maliki: '6 extra after the opening takbīr (7 with it).', hanbali: '6 extra after the opening takbīr.' } },
      { id: 'e-r2', title: 'Second rakʿah', posture: 'qiyam', text: 'Rising for the second rakʿah, say the extra takbīrs, then recite and complete the prayer as normal.', kids: 'More takbīrs, then finish your prayer.', madhab: { hanafi: '3 extra takbīrs after the recitation, before rukūʿ.', shafii: '5 extra takbīrs before the recitation.', maliki: '5 extra takbīrs after the takbīr of standing.', hanbali: '5 extra takbīrs before the recitation.' } },
      { id: 'e-khutbah', title: 'Khuṭbah', posture: 'jalsah', seconds: 4, text: 'Stay for the khuṭbah after the prayer. Return home by a different route (Sunnah).', kids: 'Listen to the khuṭbah, then say ʿEid Mubārak! 🎉' },
    ],
  },
  {
    id: 'janazah', title: 'Janāzah (funeral) prayer', emoji: '🕊️',
    desc: 'Praying for a deceased Muslim.',
    intro: 'A communal obligation (farḍ kifāyah). It is prayed standing, with four takbīrs and no rukūʿ or sujūd.',
    sources: 'Dhikr: Ḥiṣn al-Muslim chapters 23 and 55.',
    steps: [
      { id: 'jz-1', title: 'First takbīr', posture: 'takbir', dhikr: [{ takbir: true }], text: 'Intend the funeral prayer, say the takbīr, then recite Al-Fātiḥah quietly.', kids: 'Say "Allāhu akbar" and read Al-Fātiḥah.', madhab: { hanafi: 'Praise Allah (thanāʾ) instead of Al-Fātiḥah.', shafii: 'Al-Fātiḥah is obligatory.', maliki: 'Praise and duʿāʾ; Al-Fātiḥah is not required.', hanbali: 'Al-Fātiḥah is obligatory.' } },
      { id: 'jz-2', title: 'Second takbīr', posture: 'qiyam', dhikr: [{ takbir: true }, { hisn: 23, ids: [53] }], text: 'Say the takbīr and send blessings on the Prophet ﷺ.', kids: 'Say "Allāhu akbar" and send blessings on the Prophet ﷺ.' },
      { id: 'jz-3', title: 'Third takbīr', posture: 'qiyam', dhikr: [{ takbir: true }, { hisn: 55, ids: [156] }], text: 'Say the takbīr and supplicate sincerely for the deceased. (Ḥiṣn al-Muslim chapter 56 has the supplication for a child.)', kids: 'Ask Allah to forgive and have mercy on the person who died.' },
      { id: 'jz-4', title: 'Fourth takbīr and salām', posture: 'salamR', dhikr: [{ takbir: true }], text: 'Say the fourth takbīr, pause briefly (a short duʿāʾ may be said), then give salām.', kids: 'Say the last "Allāhu akbar", then salām.', madhab: { hanafi: 'Two salāms.', shafii: 'One or two salāms.', maliki: 'One salām.', hanbali: 'One salām to the right.' } },
    ],
  },
  {
    id: 'conditions', title: 'Conditions & pillars of ṣalāh', emoji: '📋',
    desc: 'What makes a prayer valid.',
    intro: 'Conditions (shurūṭ) must be in place before and throughout the prayer. Pillars (arkān) are parts that cannot be skipped. Lists follow the common Shāfiʿī/Ḥanbalī presentation, with Ḥanafī terminology noted.',
    steps: [
      { id: 'c-shurut', title: 'Conditions (shurūṭ)', posture: 'none', text: '1. Being Muslim, sane and discerning. 2. Purity from minor and major impurity (wuḍūʾ/ghusl). 3. Clean body, clothes and place. 4. Covering the ʿawrah. 5. The prayer\'s time has entered. 6. Facing the qiblah. 7. Intention.', kids: 'Before you pray: wuḍūʾ, clean clothes and place, covered properly, right time, facing the Kaʿbah, and knowing which prayer.' },
      { id: 'c-arkan', title: 'Pillars (arkān)', posture: 'none', text: '1. Standing (if able). 2. The opening takbīr. 3. Al-Fātiḥah in every rakʿah. 4. Rukūʿ. 5. Rising from rukūʿ. 6. Sujūd on the seven parts. 7. Sitting between the sujūd. 8. Calmness (ṭumaʾnīnah) in each position. 9. The final tashahhud and its sitting. 10. Ṣalāh on the Prophet ﷺ in it. 11. The salām. 12. Doing them in order.', kids: 'The must-do parts: stand, Allāhu akbar, Al-Fātiḥah, bow, stand up, two sujūd, sit, tashahhud, salām. And never rush!', madhab: { hanafi: 'Ḥanafīs separate farḍ (e.g. standing, takbīr, recitation, rukūʿ, sujūd, final sitting) from wājib acts (e.g. Al-Fātiḥah specifically, ṭumaʾnīnah, the tashahhud, the salām), whose omission by mistake is repaired by sujūd as-sahw.' } },
      { id: 'c-break', title: 'What breaks the prayer', posture: 'none', text: 'Talking deliberately, eating or drinking, laughing aloud, excessive unnecessary movement, turning the chest away from the qiblah, losing wuḍūʾ, or deliberately omitting a pillar.', kids: 'Don\'t talk, eat, laugh out loud or play during prayer.' },
    ],
  },
]

export const guideById = (id: string) => GUIDES.find((g) => g.id === id) ?? null
