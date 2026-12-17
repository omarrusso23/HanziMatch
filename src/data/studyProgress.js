import { createEmptyCard, fsrs, Rating, State } from 'ts-fsrs'

export const studyProgressKey = 'hanzi-match-study-progress'

const fields = ['reviews', 'remembered', 'speechAttempts', 'speechMatches', 'writing']
const scheduler = fsrs({
  request_retention: 0.9,
  enable_fuzz: false,
  learning_steps: ['1m', '10m'],
  relearning_steps: ['10m'],
})

function isLegacySchedule(schedule) {
  return schedule && typeof schedule === 'object' && !Array.isArray(schedule) &&
    schedule.version === undefined &&
    Number.isInteger(schedule.stage) && schedule.stage >= 0 && schedule.stage <= 5 &&
    Number.isSafeInteger(schedule.dueAt) && schedule.dueAt >= 0
}

function validDate(value) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value))
}

function isValidSchedule(schedule) {
  if (!schedule || schedule.version !== 'fsrs-6' || !schedule.card || typeof schedule.card !== 'object') return false
  const card = schedule.card
  return validDate(card.due) && validDate(card.last_review) &&
    Number.isFinite(card.stability) && card.stability > 0 &&
    Number.isFinite(card.difficulty) && card.difficulty >= 1 && card.difficulty <= 10 &&
    ['elapsed_days', 'scheduled_days', 'reps', 'lapses', 'learning_steps']
      .every((field) => Number.isSafeInteger(card[field]) && card[field] >= 0) &&
    card.reps > 0 && [State.Learning, State.Review, State.Relearning].includes(card.state)
}

function cardForReview(entry, now) {
  if (!entry?.schedule) return createEmptyCard(new Date(now))
  if (isClockBeforeLastReview(entry, now)) throw new Error('La hora del dispositivo es anterior al último repaso.')
  const card = entry.schedule.card
  return { ...card, due: new Date(card.due), last_review: new Date(card.last_review) }
}

export function isClockBeforeLastReview(entry, now = Date.now()) {
  return Boolean(entry?.schedule && Date.parse(entry.schedule.card.last_review) > now)
}

export function reviewDueAt(entry) {
  return entry?.schedule ? Date.parse(entry.schedule.card.due) : null
}

export function isReviewDue(entry, now = Date.now()) {
  const dueAt = reviewDueAt(entry)
  return dueAt === null || dueAt <= now
}

export function reviewOptions(entry, now = Date.now()) {
  const outcomes = scheduler.repeat(cardForReview(entry, now), new Date(now))
  return [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy].map((rating) => ({
    rating,
    dueAt: outcomes[rating].card.due.getTime(),
  }))
}

export function readStudyProgress() {
  try {
    const saved = window.localStorage.getItem(studyProgressKey)
    if (!saved) return { progress: {}, error: '' }
    const progress = JSON.parse(saved)
    if (
      !progress || typeof progress !== 'object' || Array.isArray(progress) ||
      !Object.values(progress).every((entry) =>
        entry && typeof entry === 'object' && !Array.isArray(entry) &&
        fields.every((field) => Number.isSafeInteger(entry[field]) && entry[field] >= 0) &&
        (entry.schedule === undefined || isLegacySchedule(entry.schedule) || isValidSchedule(entry.schedule)),
      )
    ) {
      throw new Error('El progreso guardado no es válido.')
    }
    const migrated = Object.fromEntries(Object.entries(progress).map(([id, entry]) => {
      if (!isLegacySchedule(entry.schedule)) return [id, entry]
      const counters = { ...entry }
      delete counters.schedule
      return [id, counters]
    }))
    return { progress: migrated, error: '' }
  } catch {
    return { progress: {}, error: 'No se pudo cargar tu progreso guardado. Comprueba el almacenamiento del navegador.' }
  }
}

export function updateStudyProgress(progress, wordId, activity, result = false, now = Date.now()) {
  const entry = progress[wordId] || { reviews: 0, remembered: 0, speechAttempts: 0, speechMatches: 0, writing: 0 }
  const next = { ...entry }
  if (activity === 'review') {
    if (![Rating.Again, Rating.Hard, Rating.Good, Rating.Easy].includes(result)) {
      throw new Error('Valoración de repaso desconocida.')
    }
    const card = scheduler.next(cardForReview(entry, now), new Date(now), result).card
    next.reviews += 1
    if (result !== Rating.Again) next.remembered += 1
    next.schedule = {
      version: 'fsrs-6',
      card: { ...card, due: card.due.toISOString(), last_review: card.last_review.toISOString() },
    }
  } else if (activity === 'speech') {
    next.speechAttempts += 1
    if (result) next.speechMatches += 1
  } else if (activity === 'writing') {
    next.writing += 1
  } else {
    throw new Error('Actividad de estudio desconocida.')
  }
  return { ...progress, [wordId]: next }
}

export function matchesSpokenWord(transcript, hanzi) {
  const normalize = (value) => value.normalize('NFKC').replace(/[\s\p{P}\p{S}]/gu, '').toLocaleLowerCase()
  return normalize(hanzi) !== '' && normalize(transcript) === normalize(hanzi)
}
