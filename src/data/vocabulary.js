export const starterWords = [
  { id: 'tiaowu', hanzi: '跳舞', pinyin: 'tiàowǔ', meaning: 'bailar', topicId: 'danzas' },
  { id: 'wudao', hanzi: '舞蹈', pinyin: 'wǔdǎo', meaning: 'baile, danza (como arte o disciplina)', topicId: 'danzas' },
  { id: 'niu-yangge', hanzi: '扭秧歌', pinyin: 'niǔ yāngge', meaning: 'bailar el yangge (danza folclórica tradicional)', topicId: 'danzas' },
  { id: 'taijijian', hanzi: '太极剑', pinyin: 'tàijíjiàn', meaning: 'taijijian (esgrima tradicional con espada de taichí)', topicId: 'danzas' },
  { id: 'wushu', hanzi: '武术', pinyin: 'wǔshù', meaning: 'artes marciales', topicId: 'danzas' },
  { id: 'qiao-luo-da-gu', hanzi: '敲锣打鼓', pinyin: 'qiāo luó dǎ gǔ', meaning: 'golpear tambores y gongs', topicId: 'danzas' },
  { id: 'tiao', hanzi: '跳', pinyin: 'tiào', meaning: 'saltar, brincar', topicId: 'ejercicio' },
  { id: 'paobu', hanzi: '跑步', pinyin: 'pǎobù', meaning: 'correr', topicId: 'ejercicio' },
  { id: 'zuocao', hanzi: '做操', pinyin: 'zuòcāo', meaning: 'hacer gimnasia', topicId: 'ejercicio' },
  { id: 'xiaqi', hanzi: '下棋', pinyin: 'xiàqí', meaning: 'jugar al ajedrez o a juegos de tablero', topicId: 'ejercicio' },
  { id: 'huodong', hanzi: '活动', pinyin: 'huódòng', meaning: 'moverse, hacer ejercicio o actividad', topicId: 'ejercicio' },
  { id: 'xiuxian', hanzi: '休闲', pinyin: 'xiūxián', meaning: 'disfrutar del ocio, relajarse', topicId: 'ejercicio' },
  { id: 'jie', hanzi: '街', pinyin: 'jiē', meaning: 'calle', topicId: 'calle' },
  { id: 'jiexin-huayuan', hanzi: '街心花园', pinyin: 'jiēxīn huāyuán', meaning: 'zona ajardinada en el centro o cruce de una calle', topicId: 'calle' },
  { id: 'lijiaoqiao', hanzi: '立交桥', pinyin: 'lìjiāoqiáo', meaning: 'paso elevado', topicId: 'calle' },
  { id: 'duimian', hanzi: '对面', pinyin: 'duìmiàn', meaning: 'el lado opuesto, enfrente', topicId: 'calle' },
  { id: 'menkou', hanzi: '门口', pinyin: 'ménkǒu', meaning: 'entrada, puerta', topicId: 'calle' },
  { id: 'wuting', hanzi: '舞厅', pinyin: 'wǔtīng', meaning: 'sala de baile', topicId: 'calle' },
  { id: 'wangba', hanzi: '网吧', pinyin: 'wǎngbā', meaning: 'cibercafé', topicId: 'calle' },
  { id: 'laoren', hanzi: '老人', pinyin: 'lǎorén', meaning: 'anciano, persona mayor', topicId: 'personas' },
  { id: 'shou', hanzi: '手', pinyin: 'shǒu', meaning: 'mano', topicId: 'personas' },
  { id: 'aihaozhe', hanzi: '爱好者', pinyin: 'àihàozhě', meaning: 'amante de algo, aficionado', topicId: 'personas' },
  { id: 'shengbing', hanzi: '生病', pinyin: 'shēngbìng', meaning: 'caer enfermo, ponerse enfermo', topicId: 'personas' },
  { id: 'chuhan', hanzi: '出汗', pinyin: 'chūhàn', meaning: 'sudar', topicId: 'personas' },
  { id: 'tuixiu', hanzi: '退休', pinyin: 'tuìxiū', meaning: 'jubilarse', topicId: 'personas' },
  { id: 'wei', hanzi: '围', pinyin: 'wéi', meaning: 'rodear, cercar', topicId: 'verbos' },
  { id: 'dongzuo', hanzi: '动作', pinyin: 'dòngzuò', meaning: 'movimiento, acción', topicId: 'verbos' },
  { id: 'fangshi', hanzi: '方式', pinyin: 'fāngshì', meaning: 'modo, manera, forma', topicId: 'verbos' },
  { id: 'jiaozuo', hanzi: '叫做', pinyin: 'jiàozuò', meaning: 'llamarse, denominarse', topicId: 'verbos' },
  { id: 'tingjian', hanzi: '听见', pinyin: 'tīngjiàn', meaning: 'oír, llegar a oír', topicId: 'verbos' },
  { id: 'shangban', hanzi: '上班', pinyin: 'shàngbān', meaning: 'ir a trabajar', topicId: 'verbos' },
  { id: 'jiandan', hanzi: '简单', pinyin: 'jiǎndān', meaning: 'simple, sencillo', topicId: 'comodin' },
  { id: 'zuijin', hanzi: '最近', pinyin: 'zuìjìn', meaning: 'últimamente, recientemente', topicId: 'comodin' },
  { id: 'yaobu', hanzi: '要不', pinyin: 'yàobù', meaning: 'si no, de otro modo', topicId: 'comodin' },
  { id: 'houlai', hanzi: '后来', pinyin: 'hòulái', meaning: 'luego, después', topicId: 'comodin' },
  { id: 'zaoshang', hanzi: '早上', pinyin: 'zǎoshang', meaning: 'mañana (a primera hora)', topicId: 'comodin' },
  { id: 'minjian', hanzi: '民间', pinyin: 'mínjiān', meaning: 'folklore', topicId: 'comodin' },
]

const storageKey = 'hanzi-match-words'
const hiddenCommunityWordsStorageKey = 'hanzi-match-hidden-community-words'
const removedStarterWordIds = new Set([
  'nihao',
  'xiexie',
  'pengyou',
  'shu',
  'shui',
  'mao',
  'jia',
  'xuexi',
])

export const communityWordIds = new Set(starterWords.map((word) => word.id))

export function readVocabulary() {
  try {
    const savedHiddenCommunityWords = window.localStorage.getItem(hiddenCommunityWordsStorageKey)
    const hiddenCommunityWordIds = savedHiddenCommunityWords
      ? JSON.parse(savedHiddenCommunityWords)
      : []
    if (
      !Array.isArray(hiddenCommunityWordIds) ||
      !hiddenCommunityWordIds.every((id) => typeof id === 'string')
    ) {
      throw new Error('La lista de palabras comunitarias ocultas no es válida.')
    }

    const hiddenIds = new Set(hiddenCommunityWordIds)
    const visibleCommunityWords = starterWords.filter((word) => !hiddenIds.has(word.id))
    const saved = window.localStorage.getItem(storageKey)
    if (!saved) {
      return { words: visibleCommunityWords, hiddenCommunityWordIds, error: '' }
    }

    const parsed = JSON.parse(saved)
    if (!Array.isArray(parsed)) throw new Error('El vocabulario guardado no es una lista.')

    const savedWords = parsed
      .map((word) => ({
        ...word,
        topicId: typeof word.topicId === 'string' ? word.topicId : 'general',
      }))
      .filter((word) =>
        !hiddenIds.has(word.id) && !removedStarterWordIds.has(word.id),
      )
    const savedHanzi = new Set(savedWords.map((word) => word.hanzi))
    const words = [
      ...savedWords,
      ...visibleCommunityWords.filter((word) => !savedHanzi.has(word.hanzi)),
    ]

    return { words, hiddenCommunityWordIds, error: '' }
  } catch {
    return {
      words: starterWords,
      hiddenCommunityWordIds: [],
      error: 'No se pudo cargar tu vocabulario guardado. Se muestran las palabras de ejemplo.',
    }
  }
}

export function writeVocabulary(words) {
  window.localStorage.setItem(storageKey, JSON.stringify(words))
}

export function serializeVocabularyExport(words, topics) {
  const entries = words.map((word) => ({
    hanzi: word.hanzi,
    pinyin: word.pinyin,
    meaning: word.meaning,
    topic: topics.find((topic) => topic.id === word.topicId)?.name ?? 'General',
  }))
  return JSON.stringify(entries, null, 2)
}

export function writeHiddenCommunityWordIds(ids) {
  window.localStorage.setItem(hiddenCommunityWordsStorageKey, JSON.stringify(ids))
}
