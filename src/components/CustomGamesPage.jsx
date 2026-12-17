import { useState } from 'react'
import Icon from './Icon'
import SpeechButton from './SpeechButton'

export default function CustomGamesPage({
  words,
  topics,
  games,
  customGames,
  error,
  onCreate,
  onDelete,
  onPlay,
  onPlayDefault,
}) {
  const [title, setTitle] = useState('')
  const [gameType, setGameType] = useState(games[0]?.id ?? '')
  const [selectionMode, setSelectionMode] = useState('topic')
  const [selectedTopicId, setSelectedTopicId] = useState(topics[0]?.id ?? '')
  const [selectedIds, setSelectedIds] = useState([])
  const [formError, setFormError] = useState('')
  const selectedGameType = games.find((game) => game.id === gameType)
  const defaultGame = games[0]
  const maxWords = selectedGameType?.roundSize ?? 5
  const minWords = selectedGameType?.minWords ?? 2
  const selectedTopicWords = words.filter((word) => word.topicId === selectedTopicId)
  const selectedWords = selectionMode === 'topic'
    ? selectedTopicWords
    : selectedIds.map((id) => words.find((word) => word.id === id)).filter(Boolean)

  function toggleWord(id) {
    if (!selectedIds.includes(id) && selectedIds.length >= maxWords) {
      setFormError(`Elige como máximo ${maxWords} palabras para esta ronda.`)
      return
    }

    setFormError('')
    setSelectedIds((currentIds) =>
      currentIds.includes(id)
        ? currentIds.filter((wordId) => wordId !== id)
        : [...currentIds, id],
    )
  }

  function changeGameType(event) {
    const nextGameType = event.target.value
    const nextGame = games.find((game) => game.id === nextGameType)
    const nextMaxWords = nextGame?.roundSize ?? 5
    setGameType(nextGameType)
    setSelectedIds((currentIds) => currentIds.slice(0, nextMaxWords))
    setFormError('')
  }

  function handleSubmit(event) {
    event.preventDefault()
    if (selectedWords.length < minWords) {
      setFormError(`Selecciona al menos ${minWords} palabras para crear el juego.`)
      return
    }

    const creationError = onCreate({
      title,
      gameType,
      wordIds: selectedWords.map((word) => word.id),
      topicId: selectionMode === 'topic' ? selectedTopicId : null,
    })
    if (creationError) {
      setFormError(creationError)
      return
    }

    setTitle('')
    setSelectedIds([])
    setFormError('')
  }

  return (
    <div className="page-content custom-games-page">
      <div className="eyebrow"><span className="eyebrow-line" /> DISEÑA TU PRÁCTICA</div>
      <div className="list-title-row">
        <div>
          <h1>Crear juegos</h1>
          <p>Elige tus palabras favoritas y crea una ronda a tu medida.</p>
        </div>
      </div>

      {error && <div className="storage-alert" role="status">{error}</div>}

      {defaultGame && (
        <section className="default-game-section" aria-labelledby="default-game-heading">
          <div className="section-heading">
            <div><div className="eyebrow">LISTO PARA JUGAR</div><h2 id="default-game-heading">Juego predeterminado</h2></div>
          </div>
          <article className="saved-game-card">
            <span className="game-option-icon"><Icon name={defaultGame.icon} size={19} /></span>
            <div className="saved-game-copy">
              <h3>Práctica de vocabulario</h3>
              <p>{defaultGame.title} · Todo tu vocabulario · {words.length} {words.length === 1 ? 'palabra' : 'palabras'}</p>
              {words.length < defaultGame.minWords && (
                <span className="saved-game-warning">
                  Añade al menos {defaultGame.minWords} palabras para jugar.
                </span>
              )}
            </div>
            <button
              className="game-option-button"
              type="button"
              disabled={words.length < defaultGame.minWords}
              onClick={onPlayDefault}
            >
              Jugar <Icon name="arrow" size={15} />
            </button>
          </article>
        </section>
      )}

      <form className="game-builder" onSubmit={handleSubmit}>
        <div className="builder-heading">
          <span className="builder-number">01</span>
          <div><h2>Prepara una ronda</h2><p>Elige un nombre, un juego y el vocabulario que quieres estudiar.</p></div>
        </div>

        <div className="builder-fields">
          <label>
            Nombre del juego
            <input
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Por ejemplo: Saludos"
              maxLength={40}
            />
          </label>
          <label>
            Tipo de juego
            <select value={gameType} onChange={changeGameType}>
              {games.map((game) => <option value={game.id} key={game.id}>{game.title}</option>)}
            </select>
          </label>
        </div>

        <div className="word-picker-heading">
          <div>
            <h3>Selecciona el vocabulario</h3>
            <span>
              {selectionMode === 'topic'
                ? 'Se incluirán todas las palabras del tema, también las que añadas después.'
                : `Elige de ${minWords} a ${maxWords} palabras.`}
            </span>
          </div>
          <strong>
            {selectedWords.length}
            {selectionMode === 'manual' && <small> / {maxWords}</small>}
          </strong>
        </div>

        <fieldset className="word-source-options">
          <legend className="visually-hidden">Origen del vocabulario</legend>
          <label className={selectionMode === 'topic' ? 'selected' : ''}>
            <input
              type="radio"
              name="word-source"
              value="topic"
              checked={selectionMode === 'topic'}
              onChange={() => { setSelectionMode('topic'); setFormError('') }}
            />
            Usar un tema completo
          </label>
          <label className={selectionMode === 'manual' ? 'selected' : ''}>
            <input
              type="radio"
              name="word-source"
              value="manual"
              checked={selectionMode === 'manual'}
              onChange={() => { setSelectionMode('manual'); setFormError('') }}
            />
            Elegir palabras
          </label>
        </fieldset>

        {selectionMode === 'topic' ? (
          <>
            <label className="topic-select-label">
              Tema de vocabulario
              <select
                value={selectedTopicId}
                onChange={(event) => { setSelectedTopicId(event.target.value); setFormError('') }}
              >
                {topics.map((topic) => <option value={topic.id} key={topic.id}>{topic.name}</option>)}
              </select>
            </label>
            {selectedTopicWords.length === 0 && (
              <div className="picker-empty">
                Este tema aún no tiene palabras. Añade vocabulario desde «Mi vocabulario».
              </div>
            )}
          </>
        ) : words.length === 0 ? (
          <div className="picker-empty">Añade palabras a tu vocabulario antes de crear un juego.</div>
        ) : (
          <div className="word-picker-list">
            {words.map((word) => (
              <div className={`word-choice ${selectedIds.includes(word.id) ? 'selected' : ''}`} key={word.id}>
                <label>
                  <input
                    type="checkbox"
                    checked={selectedIds.includes(word.id)}
                    onChange={() => toggleWord(word.id)}
                  />
                  <span className="choice-hanzi">{word.hanzi}</span>
                  <span className="choice-copy"><strong>{word.meaning}</strong><small>{word.pinyin}</small></span>
                </label>
                <SpeechButton text={word.hanzi} />
              </div>
            ))}
          </div>
        )}

        {formError && <p className="form-error" role="alert">{formError}</p>}
        <button
          className="primary-button builder-submit"
          type="submit"
          disabled={selectedWords.length < minWords || !selectedGameType}
        >
          <Icon name="plus" size={17} /> Crear juego
        </button>
      </form>

      <section className="saved-games-section">
        <div className="section-heading">
          <div><div className="eyebrow">TUS CREACIONES</div><h2>Juegos guardados</h2></div>
          <span className="word-total">{customGames.length} {customGames.length === 1 ? 'JUEGO' : 'JUEGOS'}</span>
        </div>

        {customGames.length === 0 ? (
          <div className="saved-games-empty">Tus juegos aparecerán aquí cuando crees el primero.</div>
        ) : (
          <div className="saved-games-list">
            {customGames.map((game) => {
              const definition = games.find((item) => item.id === game.gameType)
              const topicStillExists = topics.some((topic) => topic.id === game.topicId)
              const availableWords = game.topicId && topicStillExists
                ? words.filter((word) => word.topicId === game.topicId)
                : game.wordIds.map((id) => words.find((word) => word.id === id)).filter(Boolean)
              const canPlay = definition && availableWords.length >= definition.minWords
              const topicName = topicStillExists
                ? topics.find((topic) => topic.id === game.topicId)?.name
                : ''

              return (
                <article className="saved-game-card" key={game.id}>
                  <span className="game-option-icon"><Icon name={definition?.icon ?? 'cards'} size={19} /></span>
                  <div className="saved-game-copy">
                    <h3>{game.title}</h3>
                    <p>
                      {definition?.title ?? 'Tipo de juego no disponible'}
                      {topicName && ` · ${topicName}`} · {availableWords.length}{' '}
                      {availableWords.length === 1 ? 'palabra' : 'palabras'}
                    </p>
                    {!canPlay && (
                      <span className="saved-game-warning">
                        Faltan palabras disponibles. Crea una nueva ronda con tu vocabulario actual.
                      </span>
                    )}
                  </div>
                  <button
                    className="game-option-button"
                    disabled={!canPlay}
                    title={!canPlay ? 'Este juego no tiene suficientes palabras disponibles.' : undefined}
                    onClick={() => onPlay(game)}
                  >
                    Jugar <Icon name="arrow" size={15} />
                  </button>
                  <button
                    className="delete-button"
                    onClick={() => onDelete(game.id)}
                    aria-label={`Eliminar juego ${game.title}`}
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </article>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
