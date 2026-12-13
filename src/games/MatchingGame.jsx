import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from '../components/Icon'
import SpeechButton from '../components/SpeechButton'
import { shuffle } from './utils'

function createSession(words) {
  const shuffledWords = shuffle(words)
  return {
    roundWords: shuffledWords.slice(0, 5),
    remainingWords: shuffledWords.slice(5),
  }
}

export default function MatchingGame({ words, title, onExit }) {
  const [session, setSession] = useState(() => createSession(words))
  const [matchedIds, setMatchedIds] = useState([])
  const [selectedHanziId, setSelectedHanziId] = useState(null)
  const [incorrectPair, setIncorrectPair] = useState(null)
  const [isComplete, setIsComplete] = useState(false)
  const feedbackTimer = useRef(null)
  const { roundWords, remainingWords } = session

  const hanziCards = useMemo(() => shuffle(roundWords), [roundWords])
  const meaningCards = useMemo(() => shuffle(roundWords), [roundWords])
  const progress = roundWords.length
    ? Math.round((matchedIds.length / roundWords.length) * 100)
    : 0

  useEffect(() => () => window.clearTimeout(feedbackTimer.current), [])

  function startRound() {
    window.clearTimeout(feedbackTimer.current)
    if (remainingWords.length) {
      const nextRound = remainingWords.slice(0, 5)
      setSession({
        roundWords: nextRound,
        remainingWords: remainingWords.slice(nextRound.length),
      })
    } else {
      setSession(createSession(words))
    }
    setMatchedIds([])
    setSelectedHanziId(null)
    setIncorrectPair(null)
    setIsComplete(false)
  }

  function selectHanzi(id) {
    if (matchedIds.includes(id) || incorrectPair) return
    setSelectedHanziId(id)
  }

  function selectMeaning(id) {
    if (matchedIds.includes(id) || !selectedHanziId || incorrectPair) return

    if (selectedHanziId === id) {
      const nextMatchedIds = [...matchedIds, id]
      setMatchedIds(nextMatchedIds)
      setSelectedHanziId(null)
      if (nextMatchedIds.length === roundWords.length) setIsComplete(true)
      return
    }

    setIncorrectPair({ hanzi: selectedHanziId, meaning: id })
    feedbackTimer.current = window.setTimeout(() => {
      setIncorrectPair(null)
      setSelectedHanziId(null)
    }, 650)
  }

  if (roundWords.length < 2) {
    return (
      <div className="page-content game-page">
        <button className="back-link" onClick={onExit}>← {title ? 'Volver a tus juegos' : 'Volver al inicio'}</button>
        <div className="empty-state game-empty">
          <span className="empty-hanzi">学</span>
          <h3>Añade un par de palabras</h3>
          <p>Necesitas al menos dos palabras para jugar.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="page-content game-page">
      <button className="back-link" onClick={onExit}>← {title ? 'Volver a tus juegos' : 'Volver al inicio'}</button>
      <div className="game-header">
        <div className="eyebrow"><span className="eyebrow-line" /> PRÁCTICA RÁPIDA</div>
        <h1>{title || <>Encuentra su <em>significado.</em></>}</h1>
        <p>{title ? 'Une cada palabra en chino con su significado.' : 'Elige una palabra en chino y únela con su significado.'}</p>
      </div>

      {isComplete ? (
        <div className="completion-card">
          <span className="completion-check"><Icon name="check" size={32} /></span>
          <div className="eyebrow">{remainingWords.length ? 'RONDA COMPLETADA' : '¡MUY BIEN!'}</div>
          <h2>{remainingWords.length ? 'Sigue con la siguiente.' : 'Has encontrado todas.'}</h2>
          <p>
            {remainingWords.length
              ? `Has unido ${roundWords.length} palabras. Quedan ${remainingWords.length} por practicar.`
              : `Has practicado las ${words.length} palabras. ¡Cada paso cuenta!`}
          </p>
          <button className="primary-button" onClick={startRound}>
            {remainingWords.length ? 'Siguiente ronda' : 'Practicar todas otra vez'} <Icon name="arrow" size={18} />
          </button>
          <button className="completion-link" onClick={onExit}>{title ? 'Volver a tus juegos' : 'Volver al inicio'}</button>
        </div>
      ) : (
        <>
          <div className="game-progress">
            <div className="progress-copy">
              <span>TU PROGRESO</span>
              <strong>{matchedIds.length} <small>/ {roundWords.length} parejas</small></strong>
            </div>
            <div className="progress-track"><span style={{ width: `${progress}%` }} /></div>
          </div>

          <div className="match-board">
            <div className="match-column">
              <div className="match-column-label"><span>01</span> CHINO</div>
              {hanziCards.map((word) => (
                <div className="match-card-group" key={word.id}>
                  <button
                    className={`match-card hanzi-card ${matchedIds.includes(word.id) ? 'matched' : ''} ${selectedHanziId === word.id ? 'selected' : ''} ${incorrectPair?.hanzi === word.id ? 'incorrect' : ''}`}
                    onClick={() => selectHanzi(word.id)}
                    disabled={matchedIds.includes(word.id)}
                  >
                    <span className="match-hanzi">{word.hanzi}</span>
                    <span className="match-pinyin">{word.pinyin}</span>
                    {matchedIds.includes(word.id) && (
                      <span className="matched-check"><Icon name="check" size={16} /></span>
                    )}
                  </button>
                  <SpeechButton className="match-speech" text={word.hanzi} />
                </div>
              ))}
            </div>

            <div className="match-divider"><span>↔</span></div>

            <div className="match-column">
              <div className="match-column-label"><span>02</span> SIGNIFICADO</div>
              {meaningCards.map((word) => (
                <button
                  key={word.id}
                  className={`match-card meaning-card ${matchedIds.includes(word.id) ? 'matched' : ''} ${incorrectPair?.meaning === word.id ? 'incorrect' : ''}`}
                  onClick={() => selectMeaning(word.id)}
                  disabled={matchedIds.includes(word.id) || !selectedHanziId}
                >
                  <span>{word.meaning}</span>
                  {matchedIds.includes(word.id) && (
                    <span className="matched-check"><Icon name="check" size={16} /></span>
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="game-hint"><span className="hint-dot" /> Consejo: fíjate en el tono y la pronunciación.</div>
          <button className="restart-link" onClick={startRound}>Empezar otra ronda ↻</button>
        </>
      )}
    </div>
  )
}
