import { useState } from 'react'
import { readStudyProgress, studyProgressKey, updateStudyProgress } from '../data/studyProgress'

export default function useStudyProgress() {
  const [initial] = useState(readStudyProgress)
  const [progress, setProgress] = useState(initial.progress)
  const [error, setError] = useState(initial.error)

  function recordActivity(wordId, activity, result = false, now = Date.now()) {
    if (initial.error) {
      setError('No se puede guardar el progreso sin cargar el anterior. Comprueba el almacenamiento y recarga la página.')
      return false
    }
    let next
    try {
      next = updateStudyProgress(progress, wordId, activity, result, now)
    } catch {
      setError('No se pudo calcular el progreso. Comprueba la hora del dispositivo e inténtalo de nuevo.')
      return false
    }
    try {
      window.localStorage.setItem(studyProgressKey, JSON.stringify(next))
      setProgress(next)
      setError('')
      return true
    } catch {
      setError('No se pudo guardar tu progreso en este navegador.')
      return false
    }
  }

  return { progress, error, recordActivity }
}
