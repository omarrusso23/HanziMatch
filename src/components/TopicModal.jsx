import { useState } from 'react'
import Icon from './Icon'

export default function TopicModal({ onCreateTopic, onClose, onCreated }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  function handleSubmit(event) {
    event.preventDefault()
    const result = onCreateTopic(name)
    if (result.error) {
      setError(result.error)
      return
    }

    onCreated(result.id)
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="word-modal" role="dialog" aria-modal="true" aria-labelledby="topic-modal-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Cerrar">
          <Icon name="close" size={20} />
        </button>
        <div className="eyebrow"><span className="eyebrow-line" /> ORGANIZA TU VOCABULARIO</div>
        <h2 id="topic-modal-title">Crear un tema</h2>
        <p className="modal-intro">Agrupa palabras por tema para practicar toda una sección en tus juegos.</p>
        <form onSubmit={handleSubmit}>
          <label>
            Nombre del tema
            <input
              autoFocus
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Artes marciales"
              maxLength={40}
            />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button modal-submit" type="submit">
            <Icon name="plus" size={18} /> Crear tema
          </button>
        </form>
      </section>
    </div>
  )
}
