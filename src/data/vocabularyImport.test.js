import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseVocabularyImport, prepareVocabularyImport } from './vocabularyImport.js'
import { serializeVocabularyExport } from './vocabulary.js'

test('exports all word details and topics in an importable format', () => {
  const words = [
    { id: 'one', hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'hola', topicId: 'greetings' },
    { id: 'two', hanzi: '谢谢', pinyin: 'xièxie', meaning: 'gracias', topicId: 'missing' },
  ]
  const text = serializeVocabularyExport(words, [{ id: 'greetings', name: 'Saludos' }])
  assert.deepEqual(JSON.parse(text), [
    { hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'hola', topic: 'Saludos' },
    { hanzi: '谢谢', pinyin: 'xièxie', meaning: 'gracias', topic: 'General' },
  ])
  assert.deepEqual(parseVocabularyImport(text), {
    words: [
      { hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'hola', topic: 'Saludos' },
      { hanzi: '谢谢', pinyin: 'xièxie', meaning: 'gracias', topic: 'General' },
    ],
    error: '',
  })
})

test('imports and trims valid entries', () => {
  const result = parseVocabularyImport('[{"hanzi":" 你好 ","pinyin":" nǐ hǎo ","meaning":" hola "}]')
  assert.deepEqual(result, {
    words: [{ hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'hola' }],
    error: '',
  })
})

test('rejects invalid JSON, empty lists and invalid entries', () => {
  for (const input of ['{', '{}', '[]', '[null]', '[{"hanzi":"你好","pinyin":" ","meaning":"hola"}]', '[{"hanzi":"你好","pinyin":"nǐ hǎo","meaning":"hola","topic":" "}]', '[{"hanzi":"你好","pinyin":"nǐ hǎo","meaning":"hola","topic":null}]']) {
    const result = parseVocabularyImport(input)
    assert.ok(result.error, input)
    assert.equal(result.words, undefined)
  }
})

test('rejects duplicates within the file', () => {
  const entry = { hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'hola' }
  const result = parseVocabularyImport(JSON.stringify([entry, { ...entry, hanzi: ' 你好 ' }]))
  assert.match(result.error, /duplicada/)
  assert.equal(result.words, undefined)
})

test('restores topics, updates existing words and uses the selected topic when omitted', () => {
  const entries = parseVocabularyImport(JSON.stringify([
    { hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'hola', topic: '  SALUDOS  ' },
    { hanzi: '谢谢', pinyin: 'xièxie', meaning: 'gracias', topic: 'Cortesía' },
    { hanzi: '再见', pinyin: 'zàijiàn', meaning: 'adiós', topic: 'cortesía' },
    { hanzi: '朋友', pinyin: 'péngyou', meaning: 'amigo' },
  ])).words
  const topics = [{ id: 'general', name: 'General' }, { id: 'greetings', name: 'Saludos' }]
  const existing = [{ id: 'one', hanzi: '你好', pinyin: 'old', meaning: 'old', topicId: 'general' }]
  const result = prepareVocabularyImport(entries, existing, topics, 'general')

  assert.equal(result.added, 3)
  assert.equal(result.updated, 1)
  assert.equal(result.topics.length, 3)
  const newTopic = result.topics.find((topic) => topic.name === 'Cortesía')
  assert.ok(newTopic)
  assert.deepEqual(result.words.find((word) => word.hanzi === '你好'), {
    id: 'one', hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'hola', topicId: 'greetings',
  })
  assert.equal(result.words.find((word) => word.hanzi === '谢谢').topicId, newTopic.id)
  assert.equal(result.words.find((word) => word.hanzi === '再见').topicId, newTopic.id)
  assert.equal(result.words.find((word) => word.hanzi === '朋友').topicId, 'general')
})
