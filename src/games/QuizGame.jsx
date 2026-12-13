import { useState } from 'react'
import Icon from '../components/Icon'
import SpeechButton from '../components/SpeechButton'
import { shuffle } from './utils'
import './StudyGames.css'

function createQuestions(words) {
  return shuffle(words).map((word) => ({
    word,
    choices: shuffle([
      word,
      ...shuffle(words.filter((candidate) => candidate.id !== word.id)).slice(0, 3),
    ]),
  }))
}

export default function QuizGame({ words, title, onExit }) {
  const [questions, setQuestions] = useState(() => createQuestions(words))
  const [questionIndex, setQuestionIndex] = useState(0)
  const [selectedId, setSelectedId] = useState(null)
  const [score, setScore] = useState(0)
  const question = questions[questionIndex]
  const isComplete = questionIndex >= questions.length
  const progress = questions.length
    ? Math.round((questionIndex / questions.length) * 100)
    : 0

  function answer(id) {
    if (selectedId) return
    setSelectedId(id)
    if (id === question.word.id) setScore((currentScore) => currentScore + 1)
  }

  function nextQuestion() {
    setQuestionIndex((currentIndex) => currentIndex + 1)
    setSelectedId(null)
  }

  function restart() {
    setQuestions(createQuestions(words))
    setQuestionIndex(0)
    setSelectedId(null)
    setScore(0)
  }

  if (!question && !isComplete) {
    return (
      <div className="page-content game-page">
        <button className="back-link" onClick={onExit}>← {title ? 'Volver a tus juegos' : 'Volver al inicio'}</button>
        <div className="empty-state game-empty">
          <span className="empty-hanzi">学</span>
          <h3>Añade vocabulario para estudiar</h3>
          <p>Necesitas al menos dos palabras para jugar al reto.</p>
        </div>
      </div>
    )
  }

  return (
    <div className="page-content game-page study-game-page">
      <button className="back-link" onClick={onExit}>← {title ? 'Volver a tus juegos' : 'Volver al inicio'}</button>
      <div className="game-header">
        <div className="eyebrow"><span className="eyebrow-line" /> COMPRUEBA LO QUE SABES</div>
        <h1>{title || 'Reto de significados'}</h1>
        <p>Lee el carácter chino y elige su significado correcto.</p>
      </div>

      <div className="game-progress">
        <div className="progress-copy">
          <span>PREGUNTAS</span>
          <strong>{Math.min(questionIndex + 1, questions.length)} <small>/ {questions.length}</small></strong>
        </div>
        <div className="progress-track">
          <span style={{ width: `${isComplete ? 100 : progress}%` }} />
        </div>
      </div>

      {isComplete ? (
        <div className="completion-card">
          <span className="completion-check"><Icon name="check" size={32} /></span>
          <div className="eyebrow">RESULTADO</div>
          <h2>{score} de {questions.length} respuestas correctas</h2>
          <p>Practicar un poco cada día ayuda a fijar los caracteres y sus significados.</p>
          <button className="primary-button" onClick={restart}>
            Intentarlo otra vez <Icon name="arrow" size={18} />
          </button>
          <button className="completion-link" onClick={onExit}>
            {title ? 'Volver a tus juegos' : 'Volver al inicio'}
          </button>
        </div>
      ) : (
        <section className="quiz-card" aria-live="polite">
          <div className="quiz-prompt">
            <div className="quiz-hanzi-row">
              <strong className="quiz-hanzi">{question.word.hanzi}</strong>
              <SpeechButton text={question.word.hanzi} />
            </div>
            <span className="quiz-pinyin">{question.word.pinyin}</span>
          </div>

          <div className="quiz-choices" aria-label="Opciones de respuesta">
            {question.choices.map((choice) => {
              const isSelected = selectedId === choice.id
              const isCorrect = choice.id === question.word.id
              const choiceClass = selectedId
                ? `quiz-choice ${isCorrect ? 'correct' : ''} ${isSelected && !isCorrect ? 'incorrect' : ''}`
                : 'quiz-choice'

              return (
                <button
                  className={choiceClass}
                  key={choice.id}
                  onClick={() => answer(choice.id)}
                  disabled={Boolean(selectedId)}
                  aria-pressed={isSelected}
                >
                  {choice.meaning}
                  {selectedId && isCorrect && <Icon name="check" size={17} />}
                  {isSelected && !isCorrect && <Icon name="close" size={17} />}
                </button>
              )
            })}
          </div>

          {selectedId && (
            <div className="quiz-feedback" role="status">
              <span>{selectedId === question.word.id ? '¡Correcto!' : `La respuesta era: ${question.word.meaning}`}</span>
              <button className="primary-button" onClick={nextQuestion}>
                {questionIndex + 1 === questions.length ? 'Ver resultado' : 'Siguiente'}
                <Icon name="arrow" size={17} />
              </button>
            </div>
          )}
        </section>
      )}
    </div>
  )
}
