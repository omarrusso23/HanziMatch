import { useRef, useState } from 'react'
import Icon from './Icon'

const example = `[
  { "hanzi": "你好", "pinyin": "nǐ hǎo", "meaning": "hola", "topic": "Saludos" },
  { "hanzi": "谢谢", "pinyin": "xièxie", "meaning": "gracias", "topic": "Saludos" }
]`

const aiPrompt = `Convierte o revisa mi lista de vocabulario chino para Hanzi Match. Devuelve solo JSON válido: una lista no vacía de objetos con los campos de texto no vacíos "hanzi", "pinyin", "meaning" (significado en español) y "topic" (nombre del tema). Usa el mismo nombre de tema para las palabras de una misma categoría. No repitas palabras con el mismo hanzi. Sigue este ejemplo:
${example}

Mi lista de vocabulario:
`

export default function ImportVocabularyModal({ topicName, error, isImporting, onImport, onClose }) {
  const fileInputRef = useRef(null)
  const [copyMessage, setCopyMessage] = useState('')

  async function copyPrompt() {
    try {
      await navigator.clipboard.writeText(aiPrompt)
      setCopyMessage('Texto copiado. Pégalo en tu asistente de IA y añade tu lista.')
    } catch {
      setCopyMessage('No se pudo copiar automáticamente. Selecciona y copia el texto de abajo.')
    }
  }

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isImporting) onClose()
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && !isImporting) onClose()
      }}
    >
      <section className="word-modal import-modal" role="dialog" aria-modal="true" aria-labelledby="import-modal-title">
        <button className="modal-close" type="button" onClick={onClose} disabled={isImporting} aria-label="Cerrar" autoFocus>
          <Icon name="close" size={20} />
        </button>
        <div className="eyebrow"><span className="eyebrow-line" /> AÑADE VARIAS PALABRAS</div>
        <h2 id="import-modal-title">Importar JSON</h2>
        <p>Guarda un archivo <strong>.json</strong> en UTF-8 con una lista no vacía. Cada palabra necesita tres textos: <strong>hanzi</strong> (caracteres), <strong>pinyin</strong> y <strong>meaning</strong> (significado). Añade <strong>topic</strong> con el nombre del tema para organizarla automáticamente.</p>
        <pre>{example}</pre>
        <p>Los temas indicados se reutilizan o se crean automáticamente. Las palabras sin <strong>topic</strong> se asignan a <strong>{topicName}</strong>. Las palabras que ya existen se actualizan con los datos y el tema del archivo. Si hay campos inválidos o palabras repetidas dentro del archivo, no se importará ninguna.</p>
        <label htmlFor="import-ai-prompt">¿Necesitas ayuda? Copia este texto para pedir a una IA que prepare o revise tu lista:</label>
        <textarea id="import-ai-prompt" readOnly value={aiPrompt} rows={4} onFocus={(event) => event.target.select()} />
        <button className="secondary-button import-copy-button" type="button" onClick={copyPrompt}>Copiar instrucciones para IA</button>
        {copyMessage && <p className="import-copy-message" role="status">{copyMessage}</p>}
        {error && <p className="form-error" role="alert">{error}</p>}
        <input ref={fileInputRef} type="file" accept=".json,application/json" hidden onChange={onImport} />
        <button className="primary-button modal-submit" type="button" disabled={isImporting} onClick={() => fileInputRef.current.click()}>
          {isImporting ? 'Importando...' : 'Seleccionar archivo JSON'}
        </button>
      </section>
    </div>
  )
}
