import { useState } from 'react'
import {
  communityWordIds,
  readVocabulary,
  writeHiddenCommunityWordIds,
  writeVocabulary,
} from '../data/vocabulary'
import {
  communityTopicIds,
  generalTopic,
  readTopics,
  writeTopics,
} from '../data/topics'
import { parseVocabularyImport } from '../data/vocabularyImport'

export default function useVocabulary() {
  const [initialData] = useState(() => {
    const vocabulary = readVocabulary()
    const savedTopics = readTopics()
    const topicIds = new Set(savedTopics.topics.map((topic) => topic.id))
    const words = vocabulary.words.map((word) => ({
      ...word,
      topicId: topicIds.has(word.topicId) ? word.topicId : generalTopic.id,
    }))

    return {
      words,
      topics: savedTopics.topics,
      hiddenCommunityWordIds: vocabulary.hiddenCommunityWordIds,
      vocabularyError: vocabulary.error,
      topicsError: savedTopics.error,
    }
  })
  const [words, setWords] = useState(initialData.words)
  const [topics, setTopics] = useState(initialData.topics)
  const [hiddenCommunityWordIds, setHiddenCommunityWordIds] = useState(
    initialData.hiddenCommunityWordIds,
  )
  const [vocabularyError, setVocabularyError] = useState(initialData.vocabularyError)
  const [topicsError, setTopicsError] = useState(initialData.topicsError)

  function saveWords(nextWords) {
    setWords(nextWords)
    try {
      writeVocabulary(nextWords)
      setVocabularyError('')
    } catch {
      setVocabularyError('No se pudieron guardar los cambios en este navegador.')
    }
  }

  function saveTopics(nextTopics) {
    setTopics(nextTopics)
    try {
      writeTopics(nextTopics)
      setTopicsError('')
    } catch {
      setTopicsError('No se pudieron guardar los temas en este navegador.')
    }
  }

  function addTopic(name) {
    const normalizedName = typeof name === 'string' ? name.trim() : ''
    if (!normalizedName) return { error: 'Escribe un nombre para el tema.' }
    if (topics.some((topic) => topic.name.toLocaleLowerCase() === normalizedName.toLocaleLowerCase())) {
      return { error: 'Ya existe un tema con ese nombre.' }
    }

    const topic = {
      id: `topic-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      name: normalizedName,
    }
    saveTopics([...topics, topic])
    return { id: topic.id, error: '' }
  }

  function deleteTopic(topicId) {
    if (topicId === generalTopic.id) return 'El tema General no se puede eliminar.'
    if (communityTopicIds.has(topicId)) return 'Las categorías comunitarias no se pueden eliminar.'
    if (!topics.some((topic) => topic.id === topicId)) return 'No se encontró el tema.'

    saveWords(words.map((word) =>
      word.topicId === topicId ? { ...word, topicId: generalTopic.id } : word,
    ))
    saveTopics(topics.filter((topic) => topic.id !== topicId))
    return ''
  }

  function addWord(word) {
    if (words.some((existingWord) => existingWord.hanzi === word.hanzi)) {
      return 'Esa palabra china ya está en tu vocabulario.'
    }

    const topicId = word.topicId || generalTopic.id
    if (!topics.some((topic) => topic.id === topicId)) {
      return 'Selecciona un tema válido para la palabra.'
    }

    saveWords([{ ...word, topicId, id: `${Date.now()}-${Math.random()}` }, ...words])
    return ''
  }

  function importWords(text, topicId) {
    if (!topics.some((topic) => topic.id === topicId)) {
      return { error: 'Selecciona un tema válido para importar las palabras.' }
    }

    const result = parseVocabularyImport(text, words)
    if (result.error) return result

    const importedWords = result.words.map((word) => ({
      ...word,
      topicId,
      id: `${Date.now()}-${Math.random()}`,
    }))
    const nextWords = [...importedWords, ...words]
    try {
      writeVocabulary(nextWords)
    } catch {
      const error = 'No se pudieron guardar las palabras importadas en este navegador.'
      setVocabularyError(error)
      return { error }
    }
    setWords(nextWords)
    setVocabularyError('')
    return { count: importedWords.length, error: '' }
  }

  function deleteWord(id) {
    if (communityWordIds.has(id) && !hiddenCommunityWordIds.includes(id)) {
      const nextHiddenIds = [...hiddenCommunityWordIds, id]
      try {
        writeHiddenCommunityWordIds(nextHiddenIds)
        setHiddenCommunityWordIds(nextHiddenIds)
      } catch {
        setVocabularyError('No se pudo guardar el cambio en este navegador.')
        return
      }
    }

    saveWords(words.filter((word) => word.id !== id))
  }

  const storageError = [vocabularyError, topicsError].filter(Boolean).join(' ')
  return { words, topics, storageError, addWord, importWords, addTopic, deleteTopic, deleteWord }
}
