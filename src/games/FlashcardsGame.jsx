import { useState } from 'react'
import Icon from '../components/Icon'
import SpeechButton from '../components/SpeechButton'
import { shuffle } from './utils'
import './StudyGames.css'

export default function FlashcardsGame({ words, title, onExit }) {
  const [queue, setQueue] = useState(() => shuffle(words))
  const [knownIds, setKnownIds] = useState([])
  const [isRevealed, setIsRevealed] = useState(false)
  const currentWord = queue[0]
  const isComplete = knownIds.length === words.length
  const progress = words.length ? Math.round((knownIds.length / words.length) * 100) : 0

  function rateWord(remembered) {
    if (!currentWord) return

    if (remembered) {
      setKnownIds((currentIds) => [...currentIds, currentWord.id])
      setQueue((currentQueue) => currentQueue.slice(1))
    } else {
      setQueue((currentQueue) => [...currentQueue.slice(1), currentWord])
    }
    setIsRevealed(false)
  }

  function restart() {
    setQueue(shuffle(words))
    setKnownIds([])
    setIsRevealed(false)
  }

  if (!currentWord && !isComplete) {
    return (
      <div className="page-content game-page">
        <button className="back-link" onClick={onExit}>← {title ? 'Volver a tus juegos' : 'Volver al inicio'}</button>
        <div className="empty-state game-empty">
          <span className="empty-hanzi">学</span>
          <h3>Añade vocabulario para estudiar</h3>
          <p>Necesitas al menos una palabra para usar las tarjetas.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="page-content game-page study-game-page">
      <button className="back-link" onClick={onExit}>← {title ? 'Volver a tus juegos' : 'Volver al inicio'}</button>
      <div className="game-header">
        <div className="eyebrow"><span className="eyebrow-line" /> RECUERDO ACTIVO</div>
        <h1>{title || 'Tarjetas de memoria'}</h1>
        <p>Di el pinyin y el significado en voz alta. Después, comprueba tu respuesta.</p>
      </div>

      <div className="game-progress">
        <div className="progress-copy">
          <span>TARJETAS APRENDIDAS</span>
          <strong>{knownIds.length} <small>/ {words.length}</small></strong>
        </div>
        <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
      </div>

      {isComplete ? (
        <div className="completion-card">
          <span className="completion-check"><Icon name="check" size={32} /></span>
          <div className="eyebrow">¡REPASO COMPLETADO!</div>
          <h2>Has repasado todo el tema.</h2>
          <p>Reconociste las {words.length} palabras de esta selección.</p>
          <button className="primary-button" onClick={restart}>
            Empezar otra vez <Icon name="arrow" size={18} />
          </button>
          <button className="completion-link" onClick={onExit}>
            {title ? 'Volver a tus juegos' : 'Volver al inicio'}
          </button>
        </div>
      ) : (
        <section className="study-card flashcard" aria-live="polite">
          <div className="flashcard-counter">
            TARJETA {words.length - queue.length + 1} <span>/ {words.length}</span>
          </div>
          <div className="flashcard-hanzi-row">
            <strong className="flashcard-hanzi">{currentWord.hanzi}</strong>
            <SpeechButton text={currentWord.hanzi} />
          </div>
          {isRevealed ? (
            <div className="flashcard-answer">
              <span>{currentWord.pinyin}</span>
              <strong>{currentWord.meaning}</strong>
            </div>
          ) : (
            <p className="flashcard-prompt">¿Recuerdas su pronunciación y significado?</p>
          )}

          {!isRevealed ? (
            <button className="primary-button" onClick={() => setIsRevealed(true)}>
              Mostrar respuesta <Icon name="arrow" size={17} />
            </button>
          ) : (
            <div className="flashcard-rating">
              <button className="secondary-button" onClick={() => rateWord(false)}>Repasar</button>
              <button className="primary-button" onClick={() => rateWord(true)}>La sabía</button>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
