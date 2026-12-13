export const generalTopic = { id: 'general', name: 'General' }

const storageKey = 'hanzi-match-topics'

export function readTopics() {
  try {
    const saved = window.localStorage.getItem(storageKey)
    if (!saved) return { topics: [generalTopic], error: '' }

    const parsed = JSON.parse(saved)
    if (
      !Array.isArray(parsed) ||
      !parsed.every((topic) =>
        topic &&
        typeof topic.id === 'string' &&
        topic.id &&
        typeof topic.name === 'string' &&
        topic.name.trim(),
      )
    ) {
      throw new Error('La lista de temas guardada no es válida.')
    }

    const topics = [generalTopic, ...parsed.filter((topic) => topic.id !== generalTopic.id)]
    return { topics, error: '' }
  } catch {
    return {
      topics: [generalTopic],
      error: 'No se pudieron cargar tus temas guardados en este navegador.',
    }
  }
}

export function writeTopics(topics) {
  const savedTopics = topics.filter((topic) => topic.id !== generalTopic.id)
  window.localStorage.setItem(storageKey, JSON.stringify(savedTopics))
}
