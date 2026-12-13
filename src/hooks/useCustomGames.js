import { useState } from 'react'

const storageKey = 'hanzi-match-custom-games'

function readSavedGames() {
  try {
    const saved = window.localStorage.getItem(storageKey)
    if (!saved) return { games: [], error: '' }

    const parsed = JSON.parse(saved)
    const validGames = Array.isArray(parsed) && parsed.every((game) =>
      game &&
      typeof game.id === 'string' &&
      typeof game.title === 'string' &&
      typeof game.gameType === 'string' &&
      Array.isArray(game.wordIds) &&
      game.wordIds.every((id) => typeof id === 'string') &&
      (game.topicId === undefined || game.topicId === null || typeof game.topicId === 'string'),
    )
    if (!validGames) throw new Error('La lista de juegos guardada no es válida.')

    return { games: parsed, error: '' }
  } catch {
    return {
      games: [],
      error: 'No se pudieron cargar tus juegos guardados en este navegador.',
    }
  }
}

export default function useCustomGames() {
  const [initialData] = useState(readSavedGames)
  const [customGames, setCustomGames] = useState(initialData.games)
  const [storageError, setStorageError] = useState(initialData.error)

  function saveGames(nextGames) {
    setCustomGames(nextGames)
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(nextGames))
      setStorageError('')
    } catch {
      setStorageError('No se pudieron guardar tus juegos en este navegador.')
    }
  }

  function createGame({ title, gameType, wordIds, topicId = null }) {
    if (typeof title !== 'string' || !title.trim()) return 'Escribe un nombre para tu juego.'
    if (typeof gameType !== 'string' || !gameType) return 'Elige un tipo de juego.'
    if (!Array.isArray(wordIds) || wordIds.length < 1) {
      return 'Selecciona al menos una palabra.'
    }
    if (!wordIds.every((id) => typeof id === 'string')) {
      return 'La selección de palabras no es válida.'
    }
    if (topicId !== null && typeof topicId !== 'string') {
      return 'El tema seleccionado no es válido.'
    }

    const game = {
      id: `${Date.now()}-${Math.random()}`,
      title: title.trim(),
      gameType,
      wordIds,
      topicId,
    }
    saveGames([game, ...customGames])
    return ''
  }

  function deleteGame(id) {
    saveGames(customGames.filter((game) => game.id !== id))
  }

  return { customGames, storageError, createGame, deleteGame }
}
