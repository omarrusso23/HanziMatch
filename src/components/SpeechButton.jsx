import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import Icon from './Icon'
import './SpeechButton.css'

const errorDuration = 15_000
const startTimeout = 8_000
const voiceHelp = 'Comprueba el volumen multimedia y que haya una voz china instalada en los ajustes de texto a voz del dispositivo.'
let activeSpeech = null
let dismissActiveError = null

function clearActiveSpeech() {
  if (!activeSpeech) return
  window.clearTimeout(activeSpeech.timer)
  activeSpeech = null
}

export default function SpeechButton({ text, className = '' }) {
  const [error, setError] = useState('')
  const utteranceRef = useRef(null)
  const errorTimerRef = useRef(null)
  const dismissErrorRef = useRef(null)

  function clearErrorTimer() {
    if (errorTimerRef.current !== null) {
      window.clearTimeout(errorTimerRef.current)
      errorTimerRef.current = null
    }
  }

  function showError(message) {
    dismissActiveError?.()
    setError(message)
    const dismiss = () => {
      clearErrorTimer()
      setError('')
      if (dismissActiveError === dismiss) dismissActiveError = null
    }
    dismissErrorRef.current = dismiss
    dismissActiveError = dismiss
    errorTimerRef.current = window.setTimeout(dismiss, errorDuration)
  }

  function speak() {
    dismissActiveError?.()

    const synthesis = window.speechSynthesis
    if (!synthesis || typeof window.SpeechSynthesisUtterance !== 'function') {
      showError('Este navegador no admite la pronunciación por voz.')
      return
    }

    try {
      clearActiveSpeech()
      synthesis.cancel()
      if (synthesis.paused) synthesis.resume()
      const utterance = new window.SpeechSynthesisUtterance(text)
      utterance.lang = 'zh-CN'
      const voices = synthesis.getVoices()
      const chineseVoice = voices.find((voice) => /^zh[-_]cn$/i.test(voice.lang))
        ?? voices.find((voice) => /^(zh|cmn)([-_]|$)/i.test(voice.lang))
      if (chineseVoice) utterance.voice = chineseVoice

      utteranceRef.current = utterance
      const finish = () => {
        if (activeSpeech?.utterance !== utterance) return false
        clearActiveSpeech()
        utteranceRef.current = null
        return true
      }
      utterance.onstart = () => {
        if (activeSpeech?.utterance === utterance) window.clearTimeout(activeSpeech.timer)
      }
      utterance.onerror = (event) => {
        if (!finish() || event.error === 'canceled' || event.error === 'interrupted') return
        showError(`No se pudo reproducir la voz. ${voiceHelp}`)
      }
      utterance.onend = finish
      activeSpeech = {
        utterance,
        timer: window.setTimeout(() => {
          if (!finish()) return
          synthesis.cancel()
          showError(`La voz no ha comenzado a reproducirse. ${voiceHelp}`)
        }, startTimeout),
      }
      synthesis.speak(utterance)
    } catch {
      if (activeSpeech?.utterance === utteranceRef.current) clearActiveSpeech()
      utteranceRef.current = null
      showError(`No se pudo iniciar la voz. ${voiceHelp}`)
    }
  }

  useEffect(() => () => {
    if (errorTimerRef.current !== null) window.clearTimeout(errorTimerRef.current)
    if (dismissActiveError === dismissErrorRef.current) dismissActiveError = null
    if (utteranceRef.current && activeSpeech?.utterance === utteranceRef.current) {
      clearActiveSpeech()
      window.speechSynthesis?.cancel()
    }
    utteranceRef.current = null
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
      {error && createPortal(<span className="speech-error" role="alert">{error}</span>, document.body)}
    </span>
  )
}
