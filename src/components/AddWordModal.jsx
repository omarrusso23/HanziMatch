import { useState } from 'react'
import Icon from './Icon'

const emptyWord = { hanzi: '', pinyin: '', meaning: '', topicId: 'general' }

export default function AddWordModal({ onAdd, onClose, topics, initialTopicId }) {
  const [form, setForm] = useState(() => ({
    ...emptyWord,
    topicId: initialTopicId || emptyWord.topicId,
  }))
  const [error, setError] = useState('')

  function updateField(field, value) {
    setForm((currentForm) => ({ ...currentForm, [field]: value }))
  }

  function suggestWord() {
    const word = {
      hanzi: form.hanzi.trim(),
      pinyin: form.pinyin.trim(),
      meaning: form.meaning.trim(),
    }
    if (!word.hanzi || !word.pinyin || !word.meaning) {
      setError('Completa los tres campos antes de proponer la palabra.')
      return
    }

    const issueUrl = new URL('https://github.com/omarrusso23/HanziMatch/issues/new')
    issueUrl.searchParams.set('title', `Propuesta de vocabulario: ${word.hanzi}`)
    issueUrl.searchParams.set(
      'body',
      [
        '## Propuesta de vocabulario comunitario',
        '',
        `- Hanzi: ${word.hanzi}`,
        `- Pinyin: ${word.pinyin}`,
        `- Significado: ${word.meaning}`,
      ].join('\n'),
    )
    window.open(issueUrl.href, '_blank', 'noopener,noreferrer')
  }

  function handleSubmit(event) {
    event.preventDefault()
    const word = {
      hanzi: form.hanzi.trim(),
      pinyin: form.pinyin.trim(),
      meaning: form.meaning.trim(),
      topicId: form.topicId,
    }

    if (!word.hanzi || !word.pinyin || !word.meaning) {
      setError('Completa los tres campos para añadir una palabra.')
      return
    }

    const addError = onAdd(word)
    if (addError) {
      setError(addError)
      return
    }

    onClose()
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose()
      }}
    >
      <section className="word-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <button className="modal-close" onClick={onClose} aria-label="Cerrar">
          <Icon name="close" size={20} />
        </button>
        <div className="eyebrow"><span className="eyebrow-line" /> AÑÁDELA A TU LISTA</div>
        <h2 id="modal-title">Añadir una palabra</h2>
        <p className="modal-intro">
          Guardar añade la palabra a este navegador. Para compartirla con todos, envíala a revisión.
        </p>
        <form onSubmit={handleSubmit}>
          <label>
            Caracteres chinos
            <input
              autoFocus
              value={form.hanzi}
              onChange={(event) => updateField('hanzi', event.target.value)}
              placeholder="你好"
            />
          </label>
          <label>
            Pinyin
            <input
              value={form.pinyin}
              onChange={(event) => updateField('pinyin', event.target.value)}
              placeholder="nǐ hǎo"
            />
          </label>
          <label>
            Significado
            <input
              value={form.meaning}
              onChange={(event) => updateField('meaning', event.target.value)}
              placeholder="hola"
            />
          </label>
          <label>
            Tema
            <select
              value={form.topicId}
              onChange={(event) => updateField('topicId', event.target.value)}
            >
              {topics.map((topic) => <option value={topic.id} key={topic.id}>{topic.name}</option>)}
            </select>
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="primary-button modal-submit" type="submit">
            <Icon name="plus" size={18} /> Guardar palabra
          </button>
          <button
            className="secondary-button community-suggestion-button"
            type="button"
            onClick={suggestWord}
          >
            Proponer para el vocabulario común
          </button>
        </form>
      </section>
    </div>
  )
}
