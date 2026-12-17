import { lazy, Suspense, useEffect, useState } from 'react'
import AddWordModal from './components/AddWordModal'
import CustomGamesPage from './components/CustomGamesPage'
import LearningPage from './components/LearningPage'
import Sidebar from './components/Sidebar'
import StudyPage from './components/StudyPage'
import VocabularyPage from './components/VocabularyPage'
import useVocabulary from './hooks/useVocabulary'
import useCustomGames from './hooks/useCustomGames'
import games from './games/registry'
import './App.css'
import './theme.css'

const BlobCursor = lazy(() => import('./components/BlobCursor'))

export default function App() {
  const {
    words,
    topics,
    storageError,
    addWord,
    importWords,
    addTopic,
    deleteTopic,
    deleteWord,
  } = useVocabulary()
  const {
    customGames,
    storageError: customGamesStorageError,
    createGame,
    deleteGame,
  } = useCustomGames()
  const [page, setPage] = useState('learn')
  const [activeSession, setActiveSession] = useState(null)
  const [isAddingWord, setIsAddingWord] = useState(false)
  const [initialTopicId, setInitialTopicId] = useState('general')
  const [gameLaunchError, setGameLaunchError] = useState('')
  const [cursorEnabled, setCursorEnabled] = useState(false)

  useEffect(() => {
    const pointer = window.matchMedia('(hover: hover) and (pointer: fine)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const updateCursorSupport = () => {
      setCursorEnabled(pointer.matches && !reducedMotion.matches)
    }

    updateCursorSupport()
    pointer.addEventListener('change', updateCursorSupport)
    reducedMotion.addEventListener('change', updateCursorSupport)

    return () => {
      pointer.removeEventListener('change', updateCursorSupport)
      reducedMotion.removeEventListener('change', updateCursorSupport)
    }
  }, [])

  function openAddWord(topicId = 'general') {
    setInitialTopicId(topicId)
    setIsAddingWord(true)
  }

  function startGame(gameId = games[0]?.id, selectedWords = words, options = {}) {
    const game = games.find((item) => item.id === gameId)
    if (!game) return

    if (selectedWords.length < game.minWords) {
      setPage('vocabulary')
      return
    }

    setActiveSession({
      gameType: game.id,
      title: options.title ?? '',
      wordIds: selectedWords === words ? null : selectedWords.map((word) => word.id),
      topicId: null,
      returnPage: options.returnPage,
    })
    setGameLaunchError('')
    setPage('game')
  }

  function startCustomGame(customGame) {
    const game = games.find((item) => item.id === customGame.gameType)
    const topicStillExists = topics.some((topic) => topic.id === customGame.topicId)
    const selectedWords = customGame.topicId && topicStillExists
      ? words.filter((word) => word.topicId === customGame.topicId)
      : customGame.wordIds
        .map((id) => words.find((word) => word.id === id))
        .filter(Boolean)

    if (!game || selectedWords.length < game.minWords) {
      setGameLaunchError('Faltan palabras para iniciar esta ronda. Crea un juego con vocabulario disponible.')
      setPage('games')
      return
    }

    setActiveSession({
      gameType: game.id,
      title: customGame.title,
      wordIds: customGame.wordIds,
      topicId: customGame.topicId ?? null,
    })
    setGameLaunchError('')
    setPage('game')
  }

  const activeGame = games.find((game) => game.id === activeSession?.gameType)
  const ActiveGame = activeGame?.Component
  const activeTopicExists = topics.some((topic) => topic.id === activeSession?.topicId)
  const activeWords = activeSession?.topicId && activeTopicExists
    ? words.filter((word) => word.topicId === activeSession.topicId)
    : activeSession?.wordIds
      ? activeSession.wordIds.map((id) => words.find((word) => word.id === id)).filter(Boolean)
      : words

  return (
    <>
      {cursorEnabled && (
        <Suspense fallback={null}>
          <BlobCursor
            material="ink"
            color="#E62E25"
            size={220}
            morph={0.28}
            morphSpeed={0.25}
            depth={0.15}
            trail={16}
            lag={0.62}
            goo={0.85}
            stretch={0.72}
            wobble={0.7}
            drip={0.12}
            splash={false}
            shadow={false}
            blend="screen"
            hideCursor={false}
            style={{ position: 'fixed', inset: 0, zIndex: 0 }}
          />
        </Suspense>
      )}

      <div className="app-shell">
        <Sidebar page={page} wordCount={words.length} onNavigate={setPage} />

        <main className="main-content">
          <div className="main-content-body">
            {storageError && <div className="storage-alert" role="status">{storageError}</div>}

            {page === 'learn' && (
              <LearningPage
                games={games}
                words={words}
                onAddWord={() => openAddWord()}
                onCreateGame={() => setPage('games')}
                onStartGame={startGame}
                onViewVocabulary={() => setPage('vocabulary')}
              />
            )}

            {page === 'vocabulary' && (
              <VocabularyPage
                words={words}
                topics={topics}
                onAddWord={openAddWord}
                onImportWords={importWords}
                onAddTopic={addTopic}
                onDeleteTopic={deleteTopic}
                onDeleteWord={deleteWord}
                onStartGame={(selectedWords) => startGame(undefined, selectedWords)}
              />
            )}

            {page === 'study' && (
              <StudyPage
                words={words}
                topics={topics}
                onViewVocabulary={() => setPage('vocabulary')}
              />
            )}

            {page === 'games' && (
              <CustomGamesPage
                words={words}
                topics={topics}
                games={games}
                customGames={customGames}
                error={gameLaunchError || customGamesStorageError}
                onCreate={createGame}
                onDelete={deleteGame}
                onPlay={startCustomGame}
                onPlayDefault={() => startGame(undefined, words, {
                  title: 'Práctica de vocabulario',
                  returnPage: 'games',
                })}
              />
            )}

            {page === 'game' && ActiveGame && (
              <ActiveGame
                words={activeWords}
                title={activeSession?.title}
                onExit={() => setPage(activeSession?.returnPage ?? (activeSession?.wordIds ? 'games' : 'learn'))}
              />
            )}

            <footer className="app-credit">
              <span>Trabajo de María de las Mercedes</span>
              <span aria-hidden="true">·</span>
              <span>Desarrollador: Omar Russo Castillo</span>
            </footer>
          </div>
        </main>

        {isAddingWord && (
          <AddWordModal
            onAdd={addWord}
            topics={topics}
            initialTopicId={initialTopicId}
            onClose={() => setIsAddingWord(false)}
          />
        )}
      </div>
    </>
  )
}
