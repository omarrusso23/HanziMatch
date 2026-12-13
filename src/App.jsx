import { useMemo, useState } from 'react'
import './App.css'

const starterWords = [
  { id: 'nihao', hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'hola' },
  { id: 'xiexie', hanzi: '谢谢', pinyin: 'xiè xie', meaning: 'gracias' },
  { id: 'pengyou', hanzi: '朋友', pinyin: 'péng you', meaning: 'amigo' },
  { id: 'shu', hanzi: '书', pinyin: 'shū', meaning: 'libro' },
  { id: 'shui', hanzi: '水', pinyin: 'shuǐ', meaning: 'agua' },
  { id: 'mao', hanzi: '猫', pinyin: 'māo', meaning: 'gato' },
  { id: 'jia', hanzi: '家', pinyin: 'jiā', meaning: 'casa' },
  { id: 'xuexi', hanzi: '学习', pinyin: 'xué xí', meaning: 'estudiar' },
]

const navigation = [
  { id: 'learn', label: 'Aprender', icon: 'sparkle' },
  { id: 'vocabulary', label: 'Mi vocabulario', icon: 'book' },
]

const oldStarterMeanings = {
  nihao: ['hello', 'hola'],
  xiexie: ['thank you', 'gracias'],
  pengyou: ['friend', 'amigo'],
  shu: ['book', 'libro'],
  shui: ['water', 'agua'],
  mao: ['cat', 'gato'],
  jia: ['home', 'casa'],
  xuexi: ['to study', 'estudiar'],
}

function getSavedWords() {
  try {
    const saved = window.localStorage.getItem('hanzi-match-words')
    if (!saved) return { words: starterWords, error: '' }
    const parsed = JSON.parse(saved)
    if (!Array.isArray(parsed)) throw new Error('El vocabulario guardado no es una lista.')
    const words = parsed.map((word) => {
      const legacyMeaning = oldStarterMeanings[word.id]
      if (legacyMeaning && word.meaning === legacyMeaning[0]) {
        return { ...word, meaning: legacyMeaning[1] }
      }
      return word
    })
    return { words, error: '' }
  } catch {
    return {
      words: starterWords,
      error: 'No se pudo cargar tu vocabulario guardado. Se muestran las palabras de ejemplo.',
    }
  }
}

function shuffle(items) {
  const shuffled = [...items]
  for (let index = shuffled.length - 1; index > 0; index -= 1) {
    const otherIndex = Math.floor(Math.random() * (index + 1))
    ;[shuffled[index], shuffled[otherIndex]] = [shuffled[otherIndex], shuffled[index]]
  }
  return shuffled
}

function Icon({ name, size = 20 }) {
  const paths = {
    sparkle: <><path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z" /><path d="m19 14 .9 2.1L22 17l-2.1.9L19 20l-.9-2.1L16 17l2.1-.9L19 14Z" /></>,
    book: <><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z" /><path d="M4 17.5A2.5 2.5 0 0 1 6.5 15H20M8 7h7" /></>,
    plus: <><path d="M12 5v14M5 12h14" /></>,
    arrow: <><path d="M5 12h14M13 6l6 6-6 6" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.8" /><path d="m16 16 4 4" /></>,
    trash: <><path d="M4 7h16M10 11v6M14 11v6M5 7l1 14h12l1-14M9 7V4h6v3" /></>,
    close: <><path d="m6 6 12 12M18 6 6 18" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    bookOpen: <><path d="M12 7v14M3 18V5a2 2 0 0 1 2-2h3a4 4 0 0 1 4 4 4 4 0 0 1 4-4h3a2 2 0 0 1 2 2v13h-5a4 4 0 0 0-4 3 4 4 0 0 0-4-3H3Z" /></>,
  }

  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  )
}

function App() {
  const [initialData] = useState(getSavedWords)
  const [words, setWords] = useState(initialData.words)
  const [storageError, setStorageError] = useState(initialData.error)
  const [page, setPage] = useState('learn')
  const [isAddingWord, setIsAddingWord] = useState(false)
  const [search, setSearch] = useState('')
  const [gameWords, setGameWords] = useState([])
  const [matchedIds, setMatchedIds] = useState([])
  const [selectedHanzi, setSelectedHanzi] = useState(null)
  const [gameFeedback, setGameFeedback] = useState(null)
  const [gameComplete, setGameComplete] = useState(false)
  const [formError, setFormError] = useState('')
  const [form, setForm] = useState({ hanzi: '', pinyin: '', meaning: '' })

  function saveWords(nextWords) {
    try {
      window.localStorage.setItem('hanzi-match-words', JSON.stringify(nextWords))
      setStorageError('')
    } catch {
      setStorageError('No se pudieron guardar los cambios en este navegador.')
    }
  }

  const filteredWords = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) return words
    return words.filter((word) =>
      `${word.hanzi} ${word.pinyin} ${word.meaning}`.toLowerCase().includes(query),
    )
  }, [search, words])

  function startGame() {
    if (words.length < 2) {
      setPage('vocabulary')
      return
    }
    setGameWords(shuffle(words).slice(0, Math.min(5, words.length)))
    setMatchedIds([])
    setSelectedHanzi(null)
    setGameFeedback(null)
    setGameComplete(false)
    setPage('game')
  }

  function selectHanzi(id) {
    if (matchedIds.includes(id) || gameFeedback) return
    setSelectedHanzi(id)
  }

  function selectMeaning(id) {
    if (matchedIds.includes(id) || !selectedHanzi || gameFeedback) return
    if (selectedHanzi === id) {
      const nextMatched = [...matchedIds, id]
      setMatchedIds(nextMatched)
      setSelectedHanzi(null)
      if (nextMatched.length === gameWords.length) setGameComplete(true)
      return
    }
    setGameFeedback({ hanzi: selectedHanzi, meaning: id })
    window.setTimeout(() => {
      setGameFeedback(null)
      setSelectedHanzi(null)
    }, 650)
  }

  function addWord(event) {
    event.preventDefault()
    const hanzi = form.hanzi.trim()
    const pinyin = form.pinyin.trim()
    const meaning = form.meaning.trim()
    if (!hanzi || !pinyin || !meaning) {
      setFormError('Completa los tres campos para añadir una palabra.')
      return
    }
    if (words.some((word) => word.hanzi === hanzi)) {
      setFormError('Esa palabra china ya está en tu vocabulario.')
      return
    }
    const nextWords = [{ id: `${Date.now()}-${Math.random()}`, hanzi, pinyin, meaning }, ...words]
    setWords(nextWords)
    saveWords(nextWords)
    setForm({ hanzi: '', pinyin: '', meaning: '' })
    setFormError('')
    setIsAddingWord(false)
  }

  function deleteWord(id) {
    const nextWords = words.filter((word) => word.id !== id)
    setWords(nextWords)
    saveWords(nextWords)
  }

  const gameMeanings = useMemo(() => shuffle(gameWords), [gameWords])
  const gameHanzi = useMemo(() => shuffle(gameWords), [gameWords])
  const progress = gameWords.length ? Math.round((matchedIds.length / gameWords.length) * 100) : 0

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setPage('learn') }}>
          <span className="brand-mark">文</span>
          <span className="brand-name">hanzi<span>match</span></span>
        </a>

        <div className="sidebar-label">TU ESPACIO</div>
        <nav className="side-nav" aria-label="Navegación principal">
          {navigation.map((item) => (
            <button
              className={`nav-item ${page === item.id || (page === 'game' && item.id === 'learn') ? 'active' : ''}`}
              key={item.id}
              onClick={() => setPage(item.id)}
            >
              <Icon name={item.icon} size={19} />
              <span>{item.label}</span>
              {item.id === 'vocabulary' && <span className="nav-count">{words.length}</span>}
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="sidebar-note">
            <span className="note-icon">好</span>
            <p><strong>Un poco cada día</strong><br />te acerca a la fluidez.</p>
          </div>
          <div className="profile">
            <div className="avatar">O</div>
            <div><strong>Estudiante de idiomas</strong><span>Principiante · HSK 1</span></div>
            <span className="profile-dots">···</span>
          </div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <div className="breadcrumb">TU ESPACIO DE APRENDIZAJE <span>/</span> <strong>{page === 'vocabulary' ? 'VOCABULARIO' : page === 'game' ? 'JUEGO DE PAREJAS' : 'INICIO'}</strong></div>
          <button className="top-add-button" onClick={() => { setIsAddingWord(true); setFormError('') }}>
            <Icon name="plus" size={17} /><span>Añadir palabra</span>
          </button>
        </header>

        {storageError && <div className="storage-alert" role="status">{storageError}</div>}

        {page === 'learn' && (
          <div className="page-content">
            <section className="welcome-row">
              <div>
                <div className="eyebrow"><span className="eyebrow-line" /> TU PRÁCTICA DIARIA</div>
                <h1>Aprende chino,<br /><em>pareja a pareja.</em></h1>
                <p className="welcome-copy">Amplía tu vocabulario y afianza lo aprendido con un juego rápido de parejas.</p>
                <button className="primary-button" onClick={startGame}>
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
                <div><span className="stat-label">PALABRAS EN TU LISTA</span><strong>{words.length.toString().padStart(2, '0')}<small> palabras</small></strong></div>
                <span className="stat-decoration">文</span>
              </div>
              <div className="stat-card">
                <span className="stat-icon peach"><Icon name="sparkle" size={19} /></span>
                <div><span className="stat-label">LISTAS PARA PRACTICAR</span><strong>{words.length.toString().padStart(2, '0')}<small> palabras</small></strong></div>
                <span className="stat-decoration peach-text">练</span>
              </div>
              <button className="stat-card stat-link" onClick={() => setPage('vocabulary')}>
                <span className="stat-icon blue"><Icon name="arrow" size={19} /></span>
                <div><span className="stat-label">TU PRÓXIMO PASO</span><strong>Sigue avanzando<small> →</small></strong></div>
                <span className="stat-decoration blue-text">进</span>
              </button>
            </section>

            <section className="section-heading">
              <div><div className="eyebrow">UN BUEN LUGAR PARA EMPEZAR</div><h2>Tu vocabulario</h2></div>
              <button className="text-link" onClick={() => setPage('vocabulary')}>Ver todas <Icon name="arrow" size={16} /></button>
            </section>

            <section className="word-preview">
              {words.length === 0 ? (
                <div className="empty-state">
                  <span className="empty-hanzi">字</span>
                  <h3>Tu lista está lista para empezar</h3>
                  <p>Añade algunas palabras en chino y crea tu propio juego para practicar.</p>
                  <button className="secondary-button" onClick={() => setIsAddingWord(true)}><Icon name="plus" size={17} /> Añadir primera palabra</button>
                </div>
              ) : (
                <>
                  {words.slice(0, 4).map((word, index) => (
                    <article className="preview-word" key={word.id}>
                      <span className={`word-number number-${index + 1}`}>0{index + 1}</span>
                      <div className="preview-hanzi">{word.hanzi}</div>
                      <div className="preview-details"><strong>{word.meaning}</strong><span>{word.pinyin}</span></div>
                      <span className="word-arrow">↗</span>
                    </article>
                  ))}
                  <button className="add-word-card" onClick={() => { setIsAddingWord(true); setFormError('') }}>
                    <span><Icon name="plus" size={19} /></span><strong>Añadir palabra</strong><small>Amplía tu colección</small>
                  </button>
                </>
              )}
            </section>
          </div>
        )}

        {page === 'vocabulary' && (
          <div className="page-content list-page">
            <div className="eyebrow"><span className="eyebrow-line" /> TU COLECCIÓN PERSONAL</div>
            <div className="list-title-row">
              <div><h1>Mi vocabulario<span className="title-count">{words.length}</span></h1><p>Cada palabra que añades es un paso más.</p></div>
              <button className="primary-button" onClick={() => { setIsAddingWord(true); setFormError('') }}><Icon name="plus" size={18} /> Añadir palabra</button>
            </div>
            <div className="list-toolbar">
              <div className="search-box"><Icon name="search" size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Buscar palabras..." aria-label="Buscar vocabulario" /></div>
              <span className="word-total">{filteredWords.length} {filteredWords.length === 1 ? 'PALABRA' : 'PALABRAS'}</span>
            </div>
            <div className="vocabulary-table">
              <div className="table-head"><span>CHINO</span><span>PINYIN</span><span>SIGNIFICADO</span><span /></div>
              {filteredWords.map((word) => (
                <div className="table-row" key={word.id}>
                  <span className="table-hanzi">{word.hanzi}</span>
                  <span className="table-pinyin">{word.pinyin}</span>
                  <span className="table-meaning">{word.meaning}</span>
                  <button className="delete-button" onClick={() => deleteWord(word.id)} aria-label={`Eliminar ${word.hanzi}`}><Icon name="trash" size={17} /></button>
                </div>
              ))}
              {filteredWords.length === 0 && <div className="table-empty">{words.length ? 'Ninguna palabra coincide con la búsqueda.' : 'Tu vocabulario está vacío. Añade una palabra para empezar.'}</div>}
            </div>
            {words.length >= 2 && <button className="primary-button list-play-button" onClick={startGame}>Practicar estas palabras <Icon name="arrow" size={18} /></button>}
          </div>
        )}

        {page === 'game' && (
          <div className="page-content game-page">
            <button className="back-link" onClick={() => setPage('learn')}>← Volver al inicio</button>
            <div className="game-header">
              <div className="eyebrow"><span className="eyebrow-line" /> PRÁCTICA RÁPIDA</div>
              <h1>Encuentra su <em>significado.</em></h1>
              <p>Elige una palabra en chino y únela con su significado.</p>
            </div>
            {gameWords.length < 2 ? (
              <div className="empty-state game-empty"><span className="empty-hanzi">学</span><h3>Añade un par de palabras</h3><p>Necesitas al menos dos palabras para jugar.</p><button className="primary-button" onClick={() => setPage('vocabulary')}>Ir al vocabulario <Icon name="arrow" size={18} /></button></div>
            ) : gameComplete ? (
              <div className="completion-card">
                <span className="completion-check"><Icon name="check" size={32} /></span>
                <div className="eyebrow">¡MUY BIEN!</div>
                <h2>Has encontrado todas.</h2>
                <p>Has unido las {gameWords.length} palabras. ¡Cada paso cuenta!</p>
                <button className="primary-button" onClick={startGame}>Jugar otra vez <Icon name="arrow" size={18} /></button>
                <button className="completion-link" onClick={() => setPage('learn')}>Volver al inicio</button>
              </div>
            ) : (
              <>
                <div className="game-progress"><div className="progress-copy"><span>TU PROGRESO</span><strong>{matchedIds.length} <small>/ {gameWords.length} parejas</small></strong></div><div className="progress-track"><span style={{ width: `${progress}%` }} /></div></div>
                <div className="match-board">
                  <div className="match-column">
                    <div className="match-column-label"><span>01</span> CHINO</div>
                    {gameHanzi.map((word) => (
                      <button key={word.id} className={`match-card hanzi-card ${matchedIds.includes(word.id) ? 'matched' : ''} ${selectedHanzi === word.id ? 'selected' : ''} ${gameFeedback?.hanzi === word.id ? 'incorrect' : ''}`} onClick={() => selectHanzi(word.id)} disabled={matchedIds.includes(word.id)}>
                        <span className="match-hanzi">{word.hanzi}</span><span className="match-pinyin">{word.pinyin}</span>
                        {matchedIds.includes(word.id) && <span className="matched-check"><Icon name="check" size={16} /></span>}
                      </button>
                    ))}
                  </div>
                  <div className="match-divider"><span>↔</span></div>
                  <div className="match-column">
                    <div className="match-column-label"><span>02</span> SIGNIFICADO</div>
                    {gameMeanings.map((word) => (
                      <button key={word.id} className={`match-card meaning-card ${matchedIds.includes(word.id) ? 'matched' : ''} ${gameFeedback?.meaning === word.id ? 'incorrect' : ''}`} onClick={() => selectMeaning(word.id)} disabled={matchedIds.includes(word.id) || !selectedHanzi}>
                        <span>{word.meaning}</span>
                        {matchedIds.includes(word.id) && <span className="matched-check"><Icon name="check" size={16} /></span>}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="game-hint"><span className="hint-dot" /> Consejo: fíjate en el tono y la pronunciación.</div>
                <button className="restart-link" onClick={startGame}>Empezar otra ronda ↻</button>
              </>
            )}
          </div>
        )}
      </main>

      {isAddingWord && (
        <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setIsAddingWord(false) }}>
          <section className="word-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <button className="modal-close" onClick={() => setIsAddingWord(false)} aria-label="Cerrar"><Icon name="close" size={20} /></button>
              <div className="eyebrow"><span className="eyebrow-line" /> AÑÁDELA A TU LISTA</div>
              <h2 id="modal-title">Añadir una palabra</h2>
              <p className="modal-intro">Guarda una palabra para recordarla y practicarla en tu próximo juego.</p>
            <form onSubmit={addWord}>
                <label>Caracteres chinos<input autoFocus value={form.hanzi} onChange={(event) => setForm({ ...form, hanzi: event.target.value })} placeholder="你好" /></label>
              <label>Pinyin<input value={form.pinyin} onChange={(event) => setForm({ ...form, pinyin: event.target.value })} placeholder="nǐ hǎo" /></label>
                <label>Significado<input value={form.meaning} onChange={(event) => setForm({ ...form, meaning: event.target.value })} placeholder="hola" /></label>
              {formError && <p className="form-error" role="alert">{formError}</p>}
                <button className="primary-button modal-submit" type="submit"><Icon name="plus" size={18} /> Guardar palabra</button>
            </form>
          </section>
        </div>
      )}
    </div>
  )
}

export default App
