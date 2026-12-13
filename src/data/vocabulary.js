export const starterWords = [
  { id: 'nihao', hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'hola', topicId: 'general' },
  { id: 'xiexie', hanzi: '谢谢', pinyin: 'xiè xie', meaning: 'gracias', topicId: 'general' },
  { id: 'pengyou', hanzi: '朋友', pinyin: 'péng you', meaning: 'amigo', topicId: 'general' },
  { id: 'shu', hanzi: '书', pinyin: 'shū', meaning: 'libro', topicId: 'general' },
  { id: 'shui', hanzi: '水', pinyin: 'shuǐ', meaning: 'agua', topicId: 'general' },
  { id: 'mao', hanzi: '猫', pinyin: 'māo', meaning: 'gato', topicId: 'general' },
  { id: 'jia', hanzi: '家', pinyin: 'jiā', meaning: 'casa', topicId: 'general' },
  { id: 'xuexi', hanzi: '学习', pinyin: 'xué xí', meaning: 'estudiar', topicId: 'general' },
]

const storageKey = 'hanzi-match-words'

const previousStarterMeanings = {
  nihao: ['hello', 'hola'],
  xiexie: ['thank you', 'gracias'],
  pengyou: ['friend', 'amigo'],
  shu: ['book', 'libro'],
  shui: ['water', 'agua'],
  mao: ['cat', 'gato'],
  jia: ['home', 'casa'],
  xuexi: ['to study', 'estudiar'],
}

export function readVocabulary() {
  try {
    const saved = window.localStorage.getItem(storageKey)
    if (!saved) return { words: starterWords, error: '' }

    const parsed = JSON.parse(saved)
    if (!Array.isArray(parsed)) throw new Error('El vocabulario guardado no es una lista.')

    const words = parsed.map((word) => {
      const previousMeaning = previousStarterMeanings[word.id]
      const wordWithTopic = {
        ...word,
        topicId: typeof word.topicId === 'string' ? word.topicId : 'general',
      }

      if (previousMeaning && word.meaning === previousMeaning[0]) {
        return { ...wordWithTopic, meaning: previousMeaning[1] }
      }
      return wordWithTopic
    })

    return { words, error: '' }
  } catch {
    return {
      words: starterWords,
      error: 'No se pudo cargar tu vocabulario guardado. Se muestran las palabras de ejemplo.',
    }
  }
}

export function writeVocabulary(words) {
  window.localStorage.setItem(storageKey, JSON.stringify(words))
}
