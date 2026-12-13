import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import './SpeechButton.css'

const errorDuration = 10_000

export default function SpeechButton({ text, className = '' }) {
  const [error, setError] = useState('')
  const utteranceRef = useRef(null)
  const errorTimerRef = useRef(null)

  function clearErrorTimer() {
    if (errorTimerRef.current !== null) {
      window.clearTimeout(errorTimerRef.current)
      errorTimerRef.current = null
    }
  }

  function showError(message) {
    clearErrorTimer()
    setError(message)
    errorTimerRef.current = window.setTimeout(() => {
      setError('')
      errorTimerRef.current = null
    }, errorDuration)
  }

  function speak() {
    clearErrorTimer()
    setError('')

    const synthesis = window.speechSynthesis
    if (!synthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
      showError('Este navegador no admite la pronunciación por voz.')
      return
    }

    synthesis.cancel()
    const utterance = new window.SpeechSynthesisUtterance(text)
    utterance.lang = 'zh-CN'
    const voices = synthesis.getVoices()
    const chineseVoice = voices.find((voice) => /^zh[-_]cn$/i.test(voice.lang))
      ?? voices.find((voice) => /^(zh|cmn)([-_]|$)/i.test(voice.lang))
    if (chineseVoice) utterance.voice = chineseVoice

    utteranceRef.current = utterance
    utterance.onerror = (event) => {
      if (utteranceRef.current !== utterance) return
      utteranceRef.current = null
      if (event.error === 'canceled' || event.error === 'interrupted') return
      showError('No se pudo reproducir la voz. Comprueba que tu dispositivo tenga una voz china instalada.')
    }
    utterance.onend = () => {
      if (utteranceRef.current === utterance) utteranceRef.current = null
    }

    try {
      synthesis.speak(utterance)
    } catch {
      utteranceRef.current = null
      showError('No se pudo iniciar la voz. Comprueba que tu dispositivo tenga una voz china instalada.')
    }
  }

  useEffect(() => () => {
    if (errorTimerRef.current !== null) window.clearTimeout(errorTimerRef.current)
    if (utteranceRef.current) {
      window.speechSynthesis?.cancel()
      utteranceRef.current = null
    }
  }, [])

  return (
    <span className={`speech-control ${className}`}>
      <button
        className="speech-button"
        type="button"
        onClick={speak}
        aria-label={`Escuchar pronunciación de ${text} en chino`}
        title="Escuchar pronunciación usando una voz china del dispositivo"
      >
        <Icon name="volume" size={16} />
      </button>
      {error && <span className="speech-error" role="alert">{error}</span>}
    </span>
  )
}
