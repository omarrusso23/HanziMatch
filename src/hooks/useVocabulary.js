import { useState } from 'react'
import {
  communityWordIds,
  readVocabulary,
  writeHiddenCommunityWordIds,
  writeVocabulary,
} from '../data/vocabulary'
import {
  communityTopicIds,
  createTopicId,
  generalTopic,
  readTopics,
  writeTopics,
} from '../data/topics'
import { parseVocabularyImport, prepareVocabularyImport } from '../data/vocabularyImport'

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
      id: createTopicId(),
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

    const result = parseVocabularyImport(text)
    if (result.error) return result

    const imported = prepareVocabularyImport(result.words, words, topics, topicId)
    const hasNewTopics = imported.topics.length !== topics.length
    if (hasNewTopics) {
      try {
        writeTopics(imported.topics)
      } catch {
        const error = 'No se pudieron guardar los temas importados en este navegador.'
        setTopicsError(error)
        return { error }
      }
    }
    try {
      writeVocabulary(imported.words)
    } catch {
      let error = 'No se pudieron guardar las palabras importadas en este navegador.'
      if (hasNewTopics) {
        try {
          writeTopics(topics)
        } catch {
          setTopics(imported.topics)
          error += ' Los temas nuevos sí se guardaron, pero las palabras no se importaron.'
          setTopicsError('Se guardaron los temas nuevos, pero no se pudo revertir su creación.')
        }
      }
      setVocabularyError('No se pudieron guardar las palabras importadas en este navegador.')
      return { error }
    }
    setWords(imported.words)
    setVocabularyError('')
    if (hasNewTopics) {
      setTopics(imported.topics)
      setTopicsError('')
    }
    return { added: imported.added, updated: imported.updated, error: '' }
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
