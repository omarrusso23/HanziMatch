import { createTopicId } from './topics.js'

export function parseVocabularyImport(text) {
  let entries
  try {
    entries = JSON.parse(text)
  } catch {
    return { error: 'El archivo no contiene JSON válido.' }
  }

  if (!Array.isArray(entries) || entries.length === 0) {
    return { error: 'El archivo debe contener una lista de palabras que no esté vacía.' }
  }

  const seen = new Set()
  const words = []
  for (const [index, entry] of entries.entries()) {
    if (
      !entry || typeof entry !== 'object' || Array.isArray(entry) ||
      !['hanzi', 'pinyin', 'meaning'].every((field) =>
        typeof entry[field] === 'string' && entry[field].trim(),
      )
    ) {
      return { error: `La palabra ${index + 1} necesita hanzi, pinyin y meaning como textos no vacíos.` }
    }
    if ('topic' in entry && (typeof entry.topic !== 'string' || !entry.topic.trim())) {
      return { error: `El tema de la palabra ${index + 1} debe ser un texto no vacío.` }
    }

    const word = {
      hanzi: entry.hanzi.trim(),
      pinyin: entry.pinyin.trim(),
      meaning: entry.meaning.trim(),
    }
    if ('topic' in entry) word.topic = entry.topic.trim()
    if (seen.has(word.hanzi)) {
      return { error: `La palabra ${index + 1} (${word.hanzi}) está duplicada en el archivo.` }
    }
    seen.add(word.hanzi)
    words.push(word)
  }

  return { words, error: '' }
}

export function prepareVocabularyImport(entries, existingWords, topics, defaultTopicId) {
  const nextTopics = [...topics]
  const topicIds = new Map(topics.map((topic) => [topic.name.trim().toLocaleLowerCase(), topic.id]))
  const existingByHanzi = new Map(existingWords.map((word) => [word.hanzi, word]))
  const updates = new Map()
  const addedWords = []

  for (const entry of entries) {
    let topicId = defaultTopicId
    if (entry.topic) {
      const key = entry.topic.toLocaleLowerCase()
      topicId = topicIds.get(key)
      if (!topicId) {
        topicId = createTopicId()
        nextTopics.push({ id: topicId, name: entry.topic })
        topicIds.set(key, topicId)
      }
    }

    const existing = existingByHanzi.get(entry.hanzi)
    const word = {
      ...(existing || { id: `${Date.now()}-${Math.random()}` }),
      hanzi: entry.hanzi,
      pinyin: entry.pinyin,
      meaning: entry.meaning,
      topicId,
    }
    if (existing) updates.set(entry.hanzi, word)
    else addedWords.push(word)
  }

  return {
    words: [...addedWords, ...existingWords.map((word) => updates.get(word.hanzi) || word)],
    topics: nextTopics,
    added: addedWords.length,
    updated: updates.size,
  }
}
