import { test } from 'node:test'
import assert from 'node:assert/strict'
import { Rating, State } from 'ts-fsrs'
import { isClockBeforeLastReview, isReviewDue, matchesSpokenWord, readStudyProgress, reviewDueAt, reviewOptions, updateStudyProgress } from './studyProgress.js'

test('compares recognized text without claiming to score tones', () => {
  assert.equal(matchesSpokenWord('你好。', '你好'), true)
  assert.equal(matchesSpokenWord('你 好！', '你好'), true)
  assert.equal(matchesSpokenWord('你好啊', '你好'), false)
  assert.equal(matchesSpokenWord('！', ' '), false)
})

test('records independent review, recognition and writing activities', () => {
  let progress = updateStudyProgress({}, 'word-1', 'review', Rating.Again)
  progress = updateStudyProgress(progress, 'word-1', 'review', Rating.Good)
  progress = updateStudyProgress(progress, 'word-1', 'speech', true)
  progress = updateStudyProgress(progress, 'word-1', 'speech', false)
  progress = updateStudyProgress(progress, 'word-1', 'writing')
  progress = updateStudyProgress(progress, 'word-2', 'writing')
  const { schedule, ...counts } = progress['word-1']
  assert.deepEqual(counts, { reviews: 2, remembered: 1, speechAttempts: 2, speechMatches: 1, writing: 1 })
  assert.equal(schedule.version, 'fsrs-6')
  assert.equal(progress['word-2'].writing, 1)
  assert.throws(() => updateStudyProgress(progress, 'word-1', 'unknown'))
})

test('previews and schedules the four FSRS ratings and learning steps', () => {
  const now = Date.parse('2026-01-01T10:00:00Z')
  const choices = reviewOptions(undefined, now)
  assert.deepEqual(choices.map((choice) => choice.rating), [Rating.Again, Rating.Hard, Rating.Good, Rating.Easy])
  assert.deepEqual(choices.slice(0, 3).map((choice) => (choice.dueAt - now) / 60000), [1, 6, 10])
  for (const choice of choices) {
    const progress = updateStudyProgress({}, 'word', 'review', choice.rating, now)
    assert.equal(reviewDueAt(progress.word), choice.dueAt)
    assert.equal(isReviewDue(progress.word, choice.dueAt - 1), false)
    assert.equal(isReviewDue(progress.word, choice.dueAt), true)
    assert.equal(progress.word.remembered, choice.rating === Rating.Again ? 0 : 1)
  }
  const learned = updateStudyProgress({}, 'word', 'review', Rating.Good, now)
  const graduated = updateStudyProgress(learned, 'word', 'review', Rating.Good, reviewDueAt(learned.word))
  assert.equal(graduated.word.schedule.card.state, State.Review)
  assert.ok(reviewDueAt(graduated.word) > reviewDueAt(learned.word) + 86400000)
  const lapseTime = reviewDueAt(graduated.word)
  const lapsed = updateStudyProgress(graduated, 'word', 'review', Rating.Again, lapseTime)
  assert.equal(lapsed.word.schedule.card.state, State.Relearning)
  assert.equal(reviewDueAt(lapsed.word), lapseTime + 10 * 60000)
  assert.equal(lapsed.word.reviews, 3)
  assert.equal(lapsed.word.remembered, 2)
  assert.throws(() => updateStudyProgress({}, 'word', 'review', true), /Valoración/)
  assert.equal(isClockBeforeLastReview(lapsed.word, lapseTime - 1), true)
  assert.throws(() => reviewOptions(lapsed.word, lapseTime - 1), /hora del dispositivo/)
  assert.throws(() => updateStudyProgress(lapsed, 'word', 'review', Rating.Good, lapseTime - 1), /hora del dispositivo/)
})

test('resets legacy schedules, preserves counters, and loads persisted FSRS cards', () => {
  const previousWindow = globalThis.window
  const entry = { reviews: 3, remembered: 2, speechAttempts: 1, speechMatches: 1, writing: 1 }
  try {
    globalThis.window = { localStorage: { getItem: () => JSON.stringify({ word: { ...entry, schedule: { stage: 3, dueAt: 9999999999999 } } }) } }
    const saved = readStudyProgress()
    assert.equal(saved.error, '')
    assert.deepEqual(saved.progress.word, entry)
    assert.equal(isReviewDue(saved.progress.word, 1000), true)
    const updated = updateStudyProgress(saved.progress, 'word', 'review', Rating.Good, 1000)
    assert.equal(updated.word.reviews, 4)
    globalThis.window.localStorage.getItem = () => JSON.stringify(updated)
    assert.deepEqual(readStudyProgress().progress, updated)
    assert.equal(isReviewDue(readStudyProgress().progress.word, 1000), false)
    globalThis.window.localStorage.getItem = () => JSON.stringify({ word: { ...entry, schedule: { stage: 6, dueAt: 1000 } } })
    assert.match(readStudyProgress().error, /No se pudo cargar/)
    globalThis.window.localStorage.getItem = () => JSON.stringify({ word: { ...entry, schedule: { version: 'fsrs-6', card: { ...updated.word.schedule.card, due: 'invalid' } } } })
    assert.match(readStudyProgress().error, /No se pudo cargar/)
  } finally {
    if (previousWindow === undefined) delete globalThis.window
    else globalThis.window = previousWindow
  }
})

test('reports invalid or inaccessible saved progress instead of treating it as valid', () => {
  const previousWindow = globalThis.window
  try {
    globalThis.window = { localStorage: { getItem: () => '{"word":{"reviews":-1}}' } }
    assert.match(readStudyProgress().error, /No se pudo cargar/)
    globalThis.window.localStorage.getItem = () => { throw new Error('unavailable') }
    assert.match(readStudyProgress().error, /No se pudo cargar/)
  } finally {
    if (previousWindow === undefined) delete globalThis.window
    else globalThis.window = previousWindow
  }
})
