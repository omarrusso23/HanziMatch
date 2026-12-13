import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'
import './SpeechButton.css'

const errorDuration = 10_000

export default function SpeechButton({ text, className = '' }) {
  const [error, setError] = useState('')
  const audioRef = useRef(null)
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
    audioRef.current?.pause()
    audioRef.current = null

    if (typeof window.Audio !== 'function') {
      showError('Este navegador no puede reproducir audio en línea.')
      return
    }

    const audioUrl = new URL('https://dict.youdao.com/dictvoice')
    audioUrl.searchParams.set('audio', text)
    audioUrl.searchParams.set('type', '2')

    const audio = new window.Audio(audioUrl.toString())
    audioRef.current = audio
    audio.onerror = () => {
      if (audioRef.current !== audio) return
      audioRef.current = null
      showError('No se pudo cargar la voz en línea. Comprueba tu conexión e inténtalo de nuevo.')
    }
    audio.onended = () => {
      if (audioRef.current === audio) audioRef.current = null
    }

    audio.play().catch(() => {
      if (audioRef.current !== audio) return
      audioRef.current = null
      showError('No se pudo reproducir la voz en línea. Comprueba tu conexión e inténtalo de nuevo.')
    })
  }

  useEffect(() => () => {
    if (errorTimerRef.current !== null) window.clearTimeout(errorTimerRef.current)
    audioRef.current?.pause()
  }, [])

  return (
    <span className={`speech-control ${className}`}>
      <button
        className="speech-button"
        type="button"
        onClick={speak}
        aria-label={`Escuchar pronunciación de ${text} en chino; audio en línea de Youdao`}
        title="Audio en línea de Youdao; se envía este carácter para generar la voz"
      >
        <Icon name="volume" size={16} />
      </button>
      {error && <span className="speech-error" role="alert">{error}</span>}
    </span>
  )
}
