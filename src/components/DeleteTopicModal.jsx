import { useState } from 'react'
import Icon from './Icon'

export default function DeleteTopicModal({
  topic,
  wordCount,
  onDelete,
  onClose,
  onDeleted,
}) {
  const [error, setError] = useState('')

  function handleDelete() {
    const deleteError = onDelete(topic.id)
    if (deleteError) {
      setError(deleteError)
      return
    }

    onDeleted()
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="word-modal topic-delete-modal" role="dialog" aria-modal="true" aria-labelledby="delete-topic-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Cerrar">
          <Icon name="close" size={20} />
        </button>
        <div className="eyebrow"><span className="eyebrow-line" /> ORGANIZA TU VOCABULARIO</div>
        <h2 id="delete-topic-title">Eliminar «{topic.name}»</h2>
        <p className="modal-intro">
          {wordCount
            ? `${wordCount} ${wordCount === 1 ? 'palabra pasará' : 'palabras pasarán'} al tema General. Los juegos creados con este tema seguirán usando las palabras que tenían al guardarse.`
            : 'El tema no contiene palabras. Los juegos creados con este tema seguirán usando las palabras que tenían al guardarse.'}
        </p>
        {error && <p className="form-error" role="alert">{error}</p>}
        <div className="topic-delete-actions">
          <button className="secondary-button" type="button" onClick={onClose}>Cancelar</button>
          <button className="danger-button" type="button" onClick={handleDelete}>
            <Icon name="trash" size={16} /> Eliminar tema
          </button>
        </div>
      </section>
    </div>
  )
}
