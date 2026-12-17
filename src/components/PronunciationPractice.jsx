import { useEffect, useRef, useState } from 'react'
import { matchesSpokenWord } from '../data/studyProgress'

const errors = {
  'not-allowed': 'No se permitió el uso del micrófono. Revisa los permisos del navegador.',
  'service-not-allowed': 'El navegador no permite utilizar el servicio de reconocimiento de voz.',
  'audio-capture': 'No se encontró un micrófono disponible.',
  'no-speech': 'No se detectó voz. Inténtalo de nuevo.',
  network: 'El servicio de reconocimiento no está disponible. Comprueba tu conexión.',
  'language-not-supported': 'El navegador no admite el reconocimiento en chino mandarín.',
}

export default function PronunciationPractice({ word, consent, onConsentChange, onResult }) {
  const recognitionRef = useRef(null)
  const [listening, setListening] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition

  useEffect(() => () => {
    const recognition = recognitionRef.current
    recognitionRef.current = null
    recognition?.abort()
  }, [])

  function startListening() {
    if (!Recognition || !consent || recognitionRef.current) return
    setFeedback(null)
    let recognition
    try {
      recognition = new Recognition()
      recognition.lang = 'zh-CN'
      recognition.interimResults = false
      recognition.continuous = false
      recognition.maxAlternatives = 1
      recognitionRef.current = recognition
      let completed = false
      recognition.onresult = (event) => {
        if (recognitionRef.current !== recognition || completed) return
        const result = event.results[event.resultIndex]
        if (!result?.isFinal || !result[0]?.transcript) return
        completed = true
        const transcript = result[0].transcript
        const matches = matchesSpokenWord(transcript, word.hanzi)
        setFeedback({ transcript, matches })
        onResult(matches)
      }
      recognition.onerror = (event) => {
        if (recognitionRef.current !== recognition) return
        completed = true
        setFeedback({ error: errors[event.error] || 'No se pudo reconocer la voz. Inténtalo de nuevo.' })
      }
      recognition.onend = () => {
        if (recognitionRef.current !== recognition) return
        recognitionRef.current = null
        setListening(false)
        if (!completed) setFeedback({ error: 'No se obtuvo una palabra reconocida. Inténtalo de nuevo.' })
      }
      setListening(true)
      recognition.start()
    } catch {
      recognitionRef.current = null
      setListening(false)
      setFeedback({ error: 'No se pudo iniciar el reconocimiento de voz. Comprueba los permisos del micrófono.' })
    }
  }

  function stopListening() {
    recognitionRef.current?.stop()
  }

  return (
    <div className="study-practice">
      <p>Di la palabra en mandarín. Solo se compara el texto reconocido: esto no evalúa los tonos ni mide la pronunciación.</p>
      <label className="study-consent">
        <input type="checkbox" checked={consent} onChange={(event) => onConsentChange(event.target.checked)} disabled={listening} />
        <span>Entiendo que el navegador puede enviar mi voz a su proveedor de reconocimiento. La aplicación no guarda el audio.</span>
      </label>
      {!Recognition && <p className="form-error" role="alert">Este navegador no admite reconocimiento de voz. Prueba otro navegador compatible.</p>}
      <button className="primary-button" type="button" disabled={!Recognition || !consent} onClick={listening ? stopListening : startListening}>
        {listening ? 'Terminar grabación' : 'Pronunciar palabra'}
      </button>
      {listening && <p role="status">Escuchando…</p>}
      {feedback?.error && <p className="form-error" role="alert">{feedback.error}</p>}
      {feedback?.transcript && (
        <div className="study-feedback" role="status">
          <strong>{feedback.matches ? 'El texto coincide' : 'El texto no coincide'}</strong>
          <span>El navegador reconoció: {feedback.transcript}</span>
          <span>Es una comparación aproximada; no confirma si los tonos son correctos.</span>
        </div>
      )}
    </div>
  )
}
