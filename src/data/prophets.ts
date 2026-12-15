export interface Prophet {
  n: number
  en: string
  alt?: string
  ar: string
  emoji: string
  summary: string
  people?: string
  refs: string[]
  ulul?: boolean
}

export const PROPHETS: Prophet[] = [
  { n: 1, en: 'Adam', ar: 'آدَم', emoji: '🌱', summary: 'The first human and the first prophet. Allah created him, taught him the names of things and made him a khalifah on earth. He and Hawwa repented after eating from the tree and were forgiven.', refs: ['2:30', '7:11', '20:115'] },
  { n: 2, en: 'Idris', alt: 'Enoch', ar: 'إِدْرِيس', emoji: '✒️', summary: 'Described as truthful and patient, and raised to a high station by Allah.', refs: ['19:56', '21:85'] },
  { n: 3, en: 'Nuh', alt: 'Noah', ar: 'نُوح', emoji: '🚢', summary: 'Called his people to worship Allah alone for 950 years. Few believed; Allah commanded him to build the Ark and saved the believers from the flood.', people: 'His people', refs: ['71:1', '11:25', '29:14'], ulul: true },
  { n: 4, en: 'Hud', ar: 'هُود', emoji: '🌪️', summary: 'Sent to the mighty people of ‘Ad, who built great structures and grew arrogant. They rejected him and were destroyed by a furious wind.', people: '‘Ad', refs: ['11:50', '7:65', '46:21'] },
  { n: 5, en: 'Salih', ar: 'صَالِح', emoji: '🐪', summary: 'Sent to Thamud, who carved homes from mountains. Allah gave them a she-camel as a sign; they killed it and were seized by a mighty blast.', people: 'Thamud', refs: ['7:73', '11:61', '26:141'] },
  { n: 6, en: 'Ibrahim', alt: 'Abraham', ar: 'إِبْرَاهِيم', emoji: '🔥', summary: 'Khalilullah, the close friend of Allah. He rejected idol worship, was saved from the fire, and with Isma‘il raised the foundations of the Ka‘bah.', refs: ['2:124', '21:51', '14:35'], ulul: true },
  { n: 7, en: 'Lut', alt: 'Lot', ar: 'لُوط', emoji: '🏚️', summary: 'Nephew of Ibrahim, sent to a people who openly committed immorality. He was saved with the believers while the towns were overturned.', refs: ['7:80', '11:77', '26:160'] },
  { n: 8, en: 'Isma‘il', alt: 'Ishmael', ar: 'إِسْمَاعِيل', emoji: '🕋', summary: 'Son of Ibrahim, true to his promise. He submitted patiently in the great test of sacrifice and helped build the Ka‘bah.', refs: ['2:127', '19:54', '37:101'] },
  { n: 9, en: 'Ishaq', alt: 'Isaac', ar: 'إِسْحَاق', emoji: '🌾', summary: 'Son of Ibrahim and Sarah, given as glad tidings to them in old age, and father of Ya‘qub.', refs: ['11:71', '37:112'] },
  { n: 10, en: 'Ya‘qub', alt: 'Jacob', ar: 'يَعْقُوب', emoji: '🧔', summary: 'Also called Isra’il. He remained beautifully patient through the loss of his son Yusuf and advised his sons to die only as Muslims.', refs: ['2:132', '12:4', '12:84'] },
  { n: 11, en: 'Yusuf', alt: 'Joseph', ar: 'يُوسُف', emoji: '🌙', summary: 'His story, “the best of stories”, fills a whole surah: thrown in a well by his brothers, sold, imprisoned unjustly, then raised to authority in Egypt and forgiving his brothers.', refs: ['12:3', '12:4', '12:90'] },
  { n: 12, en: 'Ayyub', alt: 'Job', ar: 'أَيُّوب', emoji: '🤲', summary: 'Tested with severe illness and loss, yet remained patient and called upon his Lord, who restored him. A model of sabr.', refs: ['21:83', '38:41'] },
  { n: 13, en: 'Shu‘ayb', alt: 'Jethro (by some)', ar: 'شُعَيْب', emoji: '⚖️', summary: 'Sent to Madyan, who cheated in weights and measures. He called them to worship Allah and to be honest in trade.', people: 'Madyan', refs: ['7:85', '11:84', '26:176'] },
  { n: 14, en: 'Musa', alt: 'Moses', ar: 'مُوسَى', emoji: '🪄', summary: 'Kalimullah, to whom Allah spoke directly. He confronted Pharaoh, led the Children of Israel through the parted sea and received the Tawrah. The most-mentioned prophet in the Quran.', refs: ['20:9', '28:7', '26:10'], ulul: true },
  { n: 15, en: 'Harun', alt: 'Aaron', ar: 'هَارُون', emoji: '🗣️', summary: 'Brother of Musa and his helper, made a prophet in answer to Musa’s dua for support.', refs: ['20:29', '19:53'] },
  { n: 16, en: 'Dhul-Kifl', ar: 'ذُو الْكِفْل', emoji: '🛡️', summary: 'Mentioned among the patient and the best of people. Little detail is given in the Quran.', refs: ['21:85', '38:48'] },
  { n: 17, en: 'Dawud', alt: 'David', ar: 'دَاوُود', emoji: '🎶', summary: 'King and prophet who defeated Jalut. Allah gave him the Zabur, a beautiful voice in praise that mountains and birds echoed, and the skill of making armour.', refs: ['2:251', '38:17', '34:10'] },
  { n: 18, en: 'Sulayman', alt: 'Solomon', ar: 'سُلَيْمَان', emoji: '🐜', summary: 'Son of Dawud, given a kingdom like no other: command of the wind and jinn, and understanding of the speech of birds and ants. Always grateful to his Lord.', refs: ['27:15', '38:30', '21:81'] },
  { n: 19, en: 'Ilyas', alt: 'Elijah', ar: 'إِلْيَاس', emoji: '⛰️', summary: 'Called his people away from worshipping the idol Ba‘l to Allah, the best of creators.', refs: ['37:123', '6:85'] },
  { n: 20, en: 'Al-Yasa‘', alt: 'Elisha', ar: 'الْيَسَع', emoji: '🌿', summary: 'Named among the chosen and the best, preferred above the worlds.', refs: ['6:86', '38:48'] },
  { n: 21, en: 'Yunus', alt: 'Jonah', ar: 'يُونُس', emoji: '🐋', summary: 'Left his people in anger and was swallowed by a great fish. In the darkness he glorified Allah and repented, and was saved. His people later believed.', refs: ['37:139', '21:87', '10:98'] },
  { n: 22, en: 'Zakariyya', alt: 'Zechariah', ar: 'زَكَرِيَّا', emoji: '🕯️', summary: 'Guardian of Maryam. In old age he called on his Lord secretly for an heir and was given Yahya.', refs: ['19:2', '3:37'] },
  { n: 23, en: 'Yahya', alt: 'John', ar: 'يَحْيَى', emoji: '📜', summary: 'Son of Zakariyya, given wisdom as a child; gentle, pure and dutiful to his parents. He confirmed a word from Allah.', refs: ['19:12', '3:39'] },
  { n: 24, en: '‘Isa', alt: 'Jesus', ar: 'عِيسَى', emoji: '✨', summary: 'The Messiah, son of Maryam, born miraculously without a father. Given the Injil and miracles by Allah’s permission. He was not killed or crucified but raised up by Allah.', refs: ['19:16', '3:45', '4:157'], ulul: true },
  { n: 25, en: 'Muhammad ﷺ', ar: 'مُحَمَّد ﷺ', emoji: '🌟', summary: 'The final messenger and seal of the prophets, sent as a mercy to all the worlds with the Quran.', refs: ['33:40', '21:107', '48:29'], ulul: true },
]
