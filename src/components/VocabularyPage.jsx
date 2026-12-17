import { useEffect, useMemo, useRef, useState } from 'react'
import Icon from './Icon'
import SpeechButton from './SpeechButton'
import TopicModal from './TopicModal'
import DeleteTopicModal from './DeleteTopicModal'
import ImportVocabularyModal from './ImportVocabularyModal'
import { communityTopicIds } from '../data/topics'
import { serializeVocabularyExport } from '../data/vocabulary'

export default function VocabularyPage({
  words,
  topics,
  onAddWord,
  onImportWords,
  onAddTopic,
  onDeleteTopic,
  onDeleteWord,
  onStartGame,
}) {
  const [search, setSearch] = useState('')
  const [selectedTopicId, setSelectedTopicId] = useState('all')
  const [isAddingTopic, setIsAddingTopic] = useState(false)
  const [isImportModalOpen, setIsImportModalOpen] = useState(false)
  const [topicToDelete, setTopicToDelete] = useState(null)
  const [importMessage, setImportMessage] = useState(null)
  const [exportError, setExportError] = useState('')
  const [isImporting, setIsImporting] = useState(false)
  const importButtonRef = useRef(null)
  const importWordsRef = useRef(onImportWords)
  const mountedRef = useRef(false)

  useEffect(() => {
    importWordsRef.current = onImportWords
  }, [onImportWords])

  useEffect(() => {
    mountedRef.current = true
    return () => { mountedRef.current = false }
  }, [])

  const filteredWords = useMemo(() => {
    const query = search.trim().toLowerCase()
    const topicWords = selectedTopicId === 'all'
      ? words
      : words.filter((word) => word.topicId === selectedTopicId)
    if (!query) return topicWords

    return topicWords.filter((word) =>
      `${word.hanzi} ${word.pinyin} ${word.meaning}`.toLowerCase().includes(query),
    )
  }, [search, selectedTopicId, words])

  function handleTopicCreated(topicId) {
    setSelectedTopicId(topicId)
    setIsAddingTopic(false)
  }

  function handleTopicDeleted() {
    if (selectedTopicId === topicToDelete?.id) setSelectedTopicId('all')
    setTopicToDelete(null)
  }

  function closeImportModal() {
    setIsImportModalOpen(false)
    requestAnimationFrame(() => importButtonRef.current?.focus())
  }

  function exportVocabulary() {
    setExportError('')
    let url
    let link
    try {
      const file = new Blob([serializeVocabularyExport(words, topics)], { type: 'application/json;charset=utf-8' })
      url = URL.createObjectURL(file)
      link = document.createElement('a')
      link.href = url
      link.download = 'vocabulario-hanzimatch.json'
      link.hidden = true
      document.body.appendChild(link)
      link.click()
    } catch {
      setExportError('No se pudo iniciar la descarga del vocabulario.')
    } finally {
      link?.remove()
      if (url) window.setTimeout(() => URL.revokeObjectURL(url), 60_000)
    }
  }

  async function handleImport(event) {
    const file = event.target.files[0]
    event.target.value = ''
    if (!file) return

    setImportMessage(null)
    setIsImporting(true)
    let text
    try {
      text = await file.text()
    } catch {
      if (mountedRef.current) {
        setImportMessage({ error: 'No se pudo leer el archivo seleccionado.' })
        setIsImporting(false)
      }
      return
    }
    if (!mountedRef.current) return
    const result = importWordsRef.current(text, selectedTopicId === 'all' ? 'general' : selectedTopicId)
    setImportMessage(result.error
      ? { error: result.error }
      : { success: `Importación completada: ${result.added} ${result.added === 1 ? 'palabra nueva' : 'palabras nuevas'} y ${result.updated} ${result.updated === 1 ? 'actualizada' : 'actualizadas'}.` })
    if (!result.error) closeImportModal()
    setIsImporting(false)
  }

  return (
    <div className="page-content list-page">
      <div className="eyebrow"><span className="eyebrow-line" /> TU COLECCIÓN PERSONAL</div>
      <div className="list-title-row">
        <div>
          <h1>Mi vocabulario<span className="title-count">{words.length}</span></h1>
          <p>Cada palabra que añades es un paso más.</p>
        </div>
        <div className="vocabulary-actions">
          <button ref={importButtonRef} className="secondary-button topic-add-button" type="button" onClick={() => { setImportMessage(null); setIsImportModalOpen(true) }}>
            Importar JSON
          </button>
          <button className="secondary-button topic-add-button" type="button" onClick={exportVocabulary} disabled={!words.length} title="Descargar todo el vocabulario">
            Exportar JSON
          </button>
          <button className="secondary-button topic-add-button" onClick={() => setIsAddingTopic(true)}>
            <Icon name="plus" size={16} /> Crear tema
          </button>
          <button className="primary-button" onClick={() => onAddWord(selectedTopicId === 'all' ? 'general' : selectedTopicId)}>
            <Icon name="plus" size={18} /> Añadir palabra
          </button>
        </div>
      </div>

      {importMessage?.success && <p className="import-success" role="status">{importMessage.success}</p>}
      {exportError && <p className="form-error" role="alert">{exportError}</p>}

      <details className="speech-help">
        <summary>¿No escuchas la pronunciación?</summary>
        <p>Sube el volumen multimedia. En Android, busca «Texto a voz» en Ajustes, instala una voz de chino mandarín y pruébala allí. Después, vuelve a abrir la aplicación o prueba otro navegador actualizado.</p>
      </details>

      <div className="topic-filter" role="group" aria-label="Filtrar vocabulario por tema">
        <button
          className={`topic-filter-button ${selectedTopicId === 'all' ? 'active' : ''}`}
          onClick={() => setSelectedTopicId('all')}
          aria-pressed={selectedTopicId === 'all'}
        >
          Todos <span>{words.length}</span>
        </button>
        {topics.map((topic) => {
          const count = words.filter((word) => word.topicId === topic.id).length
          return (
            <div className="topic-filter-item" key={topic.id}>
              <button
                className={`topic-filter-button ${selectedTopicId === topic.id ? 'active' : ''}`}
                onClick={() => setSelectedTopicId(topic.id)}
                aria-pressed={selectedTopicId === topic.id}
              >
                {topic.name} <span>{count}</span>
              </button>
              {topic.id !== 'general' && !communityTopicIds.has(topic.id) && (
                <button
                  className="topic-delete-button"
                  type="button"
                  onClick={() => setTopicToDelete(topic)}
                  aria-label={`Eliminar tema ${topic.name}`}
                  title={`Eliminar tema ${topic.name}`}
                >
                  <Icon name="trash" size={14} />
                </button>
              )}
            </div>
          )
        })}
      </div>

      <div className="list-toolbar">
        <div className="search-box">
          <Icon name="search" size={18} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Buscar palabras..."
            aria-label="Buscar vocabulario"
          />
        </div>
        <span className="word-total">
          {filteredWords.length} {filteredWords.length === 1 ? 'PALABRA' : 'PALABRAS'}
        </span>
      </div>

      <div className="vocabulary-table">
        <div className="table-head">
          <span>CHINO</span><span>PINYIN</span><span>SIGNIFICADO</span><span />
        </div>
        {filteredWords.map((word) => (
          <div className="table-row" key={word.id}>
            <div className="vocab-chinese-cell">
              <span className="table-hanzi">{word.hanzi}</span>
              <SpeechButton text={word.hanzi} />
            </div>
            <span className="table-pinyin">{word.pinyin}</span>
            <span className="table-meaning">
              {word.meaning}
              <small className="word-topic-name">
                {topics.find((topic) => topic.id === word.topicId)?.name ?? 'General'}
              </small>
            </span>
            <button
              className="delete-button"
              onClick={() => onDeleteWord(word.id)}
              aria-label={`Eliminar ${word.hanzi}`}
            >
              <Icon name="trash" size={17} />
            </button>
          </div>
        ))}
        {filteredWords.length === 0 && (
          <div className="table-empty">
            {words.length
              ? 'Ninguna palabra coincide con la búsqueda.'
              : 'Tu vocabulario está vacío. Añade una palabra para empezar.'}
          </div>
        )}
      </div>

      {filteredWords.length >= 2 && (
        <button className="primary-button list-play-button" onClick={() => onStartGame(filteredWords)}>
          Practicar esta selección <Icon name="arrow" size={18} />
        </button>
      )}

      {isAddingTopic && (
        <TopicModal
          onCreateTopic={onAddTopic}
          onClose={() => setIsAddingTopic(false)}
          onCreated={handleTopicCreated}
        />
      )}
      {isImportModalOpen && (
        <ImportVocabularyModal
          topicName={topics.find((topic) => topic.id === selectedTopicId)?.name ?? 'General'}
          error={importMessage?.error}
          isImporting={isImporting}
          onImport={handleImport}
          onClose={closeImportModal}
        />
      )}
      {topicToDelete && (
        <DeleteTopicModal
          topic={topicToDelete}
          wordCount={words.filter((word) => word.topicId === topicToDelete.id).length}
          onDelete={onDeleteTopic}
          onClose={() => setTopicToDelete(null)}
          onDeleted={handleTopicDeleted}
        />
      )}
    </div>
  )
}
