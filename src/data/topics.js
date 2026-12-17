export const generalTopic = { id: 'general', name: 'General' }

export const communityTopics = [
  { id: 'danzas', name: 'Danzas y artes marciales' },
  { id: 'ejercicio', name: 'Ejercicio/juegos y descanso' },
  { id: 'calle', name: 'Calle y edificios' },
  { id: 'personas', name: 'Personas y salud' },
  { id: 'verbos', name: 'Verbos y acción' },
  { id: 'comodin', name: 'Palabras comodín' },
]

export const communityTopicIds = new Set(communityTopics.map((topic) => topic.id))

export function createTopicId() {
  return `topic-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

const storageKey = 'hanzi-match-topics'

export function readTopics() {
  try {
    const saved = window.localStorage.getItem(storageKey)
    if (!saved) return { topics: [generalTopic, ...communityTopics], error: '' }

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

    const topics = [
      generalTopic,
      ...communityTopics,
      ...parsed.filter((topic) =>
        topic.id !== generalTopic.id && !communityTopicIds.has(topic.id),
      ),
    ]
    return { topics, error: '' }
  } catch {
    return {
      topics: [generalTopic, ...communityTopics],
      error: 'No se pudieron cargar tus temas guardados en este navegador.',
    }
  }
}

export function writeTopics(topics) {
  const savedTopics = topics.filter((topic) => topic.id !== generalTopic.id)
  window.localStorage.setItem(storageKey, JSON.stringify(savedTopics))
}
