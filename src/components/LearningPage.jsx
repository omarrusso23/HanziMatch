import Icon from './Icon'
import SpeechButton from './SpeechButton'

export default function LearningPage({
  games,
  words,
  onAddWord,
  onCreateGame,
  onStartGame,
  onViewVocabulary,
}) {
  const firstGame = games[0]

  return (
    <div className="page-content">
      <section className="welcome-row">
        <div>
          <div className="eyebrow"><span className="eyebrow-line" /> TU PRÁCTICA DIARIA</div>
          <h1>Aprende chino,<br /><em>por María de las Mercedes.</em></h1>
          <button
            className="primary-button"
            onClick={() => firstGame && onStartGame(firstGame.id)}
            disabled={!firstGame}
          >
            Empezar a jugar <Icon name="arrow" size={18} />
          </button>
        </div>
        <div className="hero-art" aria-hidden="true">
          <div className="hero-stamp">学</div>
          <div className="hero-orbit orbit-one" />
          <div className="hero-orbit orbit-two" />
          <div className="hero-word word-one">山</div>
          <div className="hero-word word-two">水</div>
          <div className="hero-word word-three">木</div>
          <div className="hero-caption">PALABRAS QUE<br />SE QUEDAN CONTIGO</div>
          <div className="hero-sun" />
        </div>
      </section>

      <section className="stats-row" aria-label="Tu progreso de aprendizaje">
        <div className="stat-card">
          <span className="stat-icon green"><Icon name="bookOpen" size={19} /></span>
          <div>
            <span className="stat-label">PALABRAS EN TU LISTA</span>
            <strong>{words.length.toString().padStart(2, '0')}<small> palabras</small></strong>
          </div>
          <span className="stat-decoration">文</span>
        </div>
        <div className="stat-card">
          <span className="stat-icon peach"><Icon name="sparkle" size={19} /></span>
          <div>
            <span className="stat-label">LISTAS PARA PRACTICAR</span>
            <strong>{words.length.toString().padStart(2, '0')}<small> palabras</small></strong>
          </div>
          <span className="stat-decoration peach-text">练</span>
        </div>
        <button className="stat-card stat-link" onClick={onViewVocabulary}>
          <span className="stat-icon blue"><Icon name="arrow" size={19} /></span>
          <div>
            <span className="stat-label">TU PRÓXIMO PASO</span>
            <strong>Sigue avanzando<small> →</small></strong>
          </div>
          <span className="stat-decoration blue-text">进</span>
        </button>
      </section>

      <section className="games-section">
        <div className="section-heading">
          <div><div className="eyebrow">PRACTICA A TU MANERA</div><h2>Tus juegos</h2></div>
          <button className="text-link" onClick={onCreateGame}>
            Crear juego <Icon name="plus" size={16} />
          </button>
        </div>
        <div className="game-catalog">
          {games.map((game) => {
            const canPlay = words.length >= game.minWords

            return (
              <article className="game-option" key={game.id}>
                <span className="game-option-icon"><Icon name={game.icon} size={20} /></span>
                <div className="game-option-copy">
                  <h3>{game.title}</h3>
                  <p>{game.description}</p>
                  <small>
                    {canPlay ? `${Math.min(words.length, game.roundSize)} palabras disponibles` : `Añade ${game.minWords - words.length} palabras más para jugar`}
                  </small>
                </div>
                <button
                  className="game-option-button"
                  disabled={!canPlay}
                  onClick={() => onStartGame(game.id)}
                >
                  Jugar <Icon name="arrow" size={15} />
                </button>
              </article>
            )
          })}
        </div>
      </section>

      <section className="section-heading vocabulary-heading">
        <div><div className="eyebrow">UN BUEN LUGAR PARA EMPEZAR</div><h2>Tu vocabulario</h2></div>
        <button className="text-link" onClick={onViewVocabulary}>
          Ver todas <Icon name="arrow" size={16} />
        </button>
      </section>

      <section className="word-preview">
        {words.length === 0 ? (
          <div className="empty-state">
            <span className="empty-hanzi">字</span>
            <h3>Tu lista está lista para empezar</h3>
            <p>Añade algunas palabras en chino y crea tu propio juego para practicar.</p>
            <button className="secondary-button" onClick={onAddWord}>
              <Icon name="plus" size={17} /> Añadir primera palabra
            </button>
          </div>
        ) : (
          <>
            {words.slice(0, 4).map((word, index) => (
              <article className="preview-word" key={word.id}>
                <span className={`word-number number-${index + 1}`}>0{index + 1}</span>
                <div className="preview-hanzi">{word.hanzi}</div>
                <div className="preview-details"><strong>{word.meaning}</strong><span>{word.pinyin}</span></div>
                <SpeechButton className="preview-speech" text={word.hanzi} />
                <span className="word-arrow">↗</span>
              </article>
            ))}
            <button className="add-word-card" onClick={onAddWord}>
              <span><Icon name="plus" size={19} /></span>
              <strong>Añadir palabra</strong>
              <small>Amplía tu colección</small>
            </button>
          </>
        )}
      </section>
    </div>
  )
}
