import { useEffect, useState } from 'react'
import { Rating } from 'ts-fsrs'
import { isClockBeforeLastReview, isReviewDue, reviewDueAt, reviewOptions } from '../data/studyProgress'
import useStudyProgress from '../hooks/useStudyProgress'
import PronunciationPractice from './PronunciationPractice'
import SpeechButton from './SpeechButton'
import WritingPractice from './WritingPractice'
import './StudyPage.css'

const tabs = [
  { id: 'review', label: 'Repaso' },
  { id: 'speech', label: 'Pronunciación' },
  { id: 'writing', label: 'Escritura' },
  { id: 'progress', label: 'Progreso' },
]

const ratingLabels = {
  [Rating.Again]: 'Otra vez',
  [Rating.Hard]: 'Difícil',
  [Rating.Good]: 'Bien',
  [Rating.Easy]: 'Fácil',
}

function formatInterval(dueAt, now) {
  const minutes = Math.max(1, Math.ceil((dueAt - now) / 60000))
  if (minutes < 60) return `${minutes} min`
  if (minutes < 1440) return `${Math.ceil(minutes / 60)} h`
  return `${Math.ceil(minutes / 1440)} d`
}

export default function StudyPage({ words, topics, onViewVocabulary }) {
  const [tab, setTab] = useState('review')
  const [topicId, setTopicId] = useState('all')
  const [wordId, setWordId] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [speechConsent, setSpeechConsent] = useState(false)
  const [reviewMode, setReviewMode] = useState('due')
  const [now, setNow] = useState(Date.now)
  const { progress, error, recordActivity } = useStudyProgress()
  const topicWords = topicId === 'all' ? words : words.filter((word) => word.topicId === topicId)
  const dueWords = topicWords.filter((item) => isReviewDue(progress[item.id], now))
  const practiceWords = tab === 'review' && reviewMode === 'due' ? dueWords : topicWords
  const word = practiceWords.find((item) => item.id === wordId) || practiceWords[0]
  const clockError = tab === 'review' && word && isClockBeforeLastReview(progress[word.id], now)
  const options = tab === 'review' && revealed && word && !clockError ? reviewOptions(progress[word.id], now) : []
  const nextDueAt = topicWords.reduce((earliest, item) => {
    const dueAt = reviewDueAt(progress[item.id])
    return dueAt !== null && dueAt > now && (earliest === null || dueAt < earliest) ? dueAt : earliest
  }, null)
  const totals = topicWords.reduce((sum, item) => {
    const entry = progress[item.id]
    if (!entry) return sum
    return {
      reviewed: sum.reviewed + (entry.reviews > 0 ? 1 : 0),
      reviews: sum.reviews + entry.reviews,
      remembered: sum.remembered + entry.remembered,
      speechAttempts: sum.speechAttempts + entry.speechAttempts,
      speechMatches: sum.speechMatches + entry.speechMatches,
      writing: sum.writing + entry.writing,
    }
  }, { reviewed: 0, reviews: 0, remembered: 0, speechAttempts: 0, speechMatches: 0, writing: 0 })

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  function nextWord() {
    if (!word) return
    const index = practiceWords.findIndex((item) => item.id === word.id)
    setWordId(practiceWords[(index + 1) % practiceWords.length].id)
    setRevealed(false)
  }

  function rateReview(rating, timestamp) {
    if (recordActivity(word.id, 'review', rating, timestamp)) {
      setNow(timestamp)
      nextWord()
    }
  }

  return (
    <div className="page-content study-page">
      <div className="eyebrow"><span className="eyebrow-line" /> PRACTICA A TU RITMO</div>
      <div className="list-title-row">
        <div>
          <h1>Zona de estudio</h1>
          <p>Repasa, pronuncia y practica la escritura de tus palabras.</p>
        </div>
      </div>

      <div className="study-tabs" role="group" aria-label="Actividades de estudio">
        {tabs.map((item) => (
          <button
            key={item.id}
            className={`topic-filter-button ${tab === item.id ? 'active' : ''}`}
            type="button"
            aria-pressed={tab === item.id}
            onClick={() => { setTab(item.id); setRevealed(false) }}
          >
            {item.label}
          </button>
        ))}
      </div>

      {error && <div className="storage-alert" role="alert">{error}</div>}

      <div className="study-selectors">
        <label className="study-input-label">
          Tema
          <select value={topicId} onChange={(event) => { setTopicId(event.target.value); setWordId(''); setRevealed(false) }}>
            <option value="all">Todos los temas</option>
            {topics.map((topic) => <option value={topic.id} key={topic.id}>{topic.name}</option>)}
          </select>
        </label>
        {tab === 'review' && (
          <label className="study-input-label">
            Repaso
            <select value={reviewMode} onChange={(event) => { setReviewMode(event.target.value); setWordId(''); setRevealed(false) }}>
              <option value="due">Pendientes ({dueWords.length})</option>
              <option value="all">Todas las palabras</option>
            </select>
          </label>
        )}
        {tab !== 'progress' && practiceWords.length > 0 && (
          <label className="study-input-label">
            Palabra
            <select value={word.id} onChange={(event) => { setWordId(event.target.value); setRevealed(false) }}>
              {practiceWords.map((item) => (
                <option value={item.id} key={item.id}>
                  {item.hanzi}{tab === 'review' ? '' : ` · ${item.meaning}`}
                </option>
              ))}
            </select>
          </label>
        )}
      </div>

      {tab === 'review' && topicWords.length > 0 && (
        <p className="study-srs-summary" role="status">
          {dueWords.length} {dueWords.length === 1 ? 'palabra pendiente' : 'palabras pendientes'}.
          {reviewMode === 'all' && ' Valorar una palabra antes de tiempo también actualizará su próximo repaso.'}
        </p>
      )}

      {tab === 'progress' ? (
        <section className="study-panel" aria-labelledby="study-progress-heading">
          <h2 id="study-progress-heading">Tu progreso</h2>
          <p>Datos de las palabras actuales del tema seleccionado, guardados solo en este navegador.</p>
          <div className="study-stats">
            <div><strong>{totals.reviewed} / {topicWords.length}</strong><span>Palabras repasadas</span></div>
            <div><strong>{totals.remembered} / {totals.reviews}</strong><span>Respuestas recordadas</span></div>
            <div><strong>{totals.speechMatches} / {totals.speechAttempts}</strong><span>Textos reconocidos que coinciden</span></div>
            <div><strong>{totals.writing}</strong><span>Prácticas de escritura registradas</span></div>
          </div>
          <p>El repaso y la escritura son autoevaluaciones. Las coincidencias de voz no miden los tonos ni garantizan una pronunciación correcta.</p>
        </section>
      ) : topicWords.length === 0 ? (
        <div className="study-panel">
          <p>No hay palabras en esta selección. Añade vocabulario o elige otro tema.</p>
          <button className="secondary-button" type="button" onClick={onViewVocabulary}>Ir a mi vocabulario</button>
        </div>
      ) : !word ? (
        <div className="study-panel">
          <h2>¡Repasos al día!</h2>
          <p>
            No hay palabras pendientes en este tema.
            {nextDueAt !== null && ` Próximo repaso: ${new Date(nextDueAt).toLocaleString('es-ES')}.`}
          </p>
          <button className="secondary-button" type="button" onClick={() => setReviewMode('all')}>Practicar todas las palabras</button>
        </div>
      ) : (
        <section className="study-panel" aria-label={`Practicar ${word.hanzi}`}>
          <div className="study-word">
            <strong lang="zh-Hans">{word.hanzi}</strong>
            <SpeechButton text={word.hanzi} />
          </div>
          {tab === 'review' && !revealed ? (
            <div className="study-practice">
              <p>Recuerda la pronunciación y el significado antes de ver la respuesta.</p>
              <button className="primary-button" type="button" onClick={() => { setNow(Date.now()); setRevealed(true) }}>Mostrar respuesta</button>
            </div>
          ) : (
            <div className="study-word-answer"><span>{word.pinyin}</span><strong>{word.meaning}</strong></div>
          )}
          {tab === 'review' && revealed && (
            <>
              <p>Si no la recordabas, elige «Otra vez». «Difícil» significa que sí la recordaste, pero con esfuerzo.</p>
              {clockError && <p className="form-error" role="alert">La hora del dispositivo es anterior al último repaso. Corrige la fecha y la hora para continuar.</p>}
              <div className="study-actions">
                {options.map(({ rating, dueAt }) => (
                  <button className="secondary-button study-rating" type="button" key={rating} onClick={() => rateReview(rating, Date.now())}>
                    <span>{ratingLabels[rating]}</span>
                    <small>{formatInterval(dueAt, now)}</small>
                  </button>
                ))}
              </div>
            </>
          )}
          {tab === 'speech' && (
            <PronunciationPractice
              key={word.id}
              word={word}
              consent={speechConsent}
              onConsentChange={setSpeechConsent}
              onResult={(matches) => recordActivity(word.id, 'speech', matches)}
            />
          )}
          {tab === 'writing' && (
            <WritingPractice key={word.id} onComplete={() => recordActivity(word.id, 'writing')} />
          )}
          <button className="secondary-button study-next" type="button" onClick={nextWord}>Siguiente palabra</button>
        </section>
      )}
    </div>
  )
}
