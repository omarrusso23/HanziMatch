import { test } from 'node:test'
import assert from 'node:assert/strict'
import { parseVocabularyImport } from './vocabularyImport.js'

test('imports and trims valid entries', () => {
  const result = parseVocabularyImport('[{"hanzi":" 你好 ","pinyin":" nǐ hǎo ","meaning":" hola "}]', [])
  assert.deepEqual(result, {
    words: [{ hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'hola' }],
    error: '',
  })
})

test('rejects invalid JSON, empty lists and invalid entries', () => {
  for (const input of ['{', '{}', '[]', '[null]', '[{"hanzi":"你好","pinyin":" ","meaning":"hola"}]']) {
    const result = parseVocabularyImport(input, [])
    assert.ok(result.error, input)
    assert.equal(result.words, undefined)
  }
})

test('rejects duplicates both within the file and against existing words', () => {
  const entry = { hanzi: '你好', pinyin: 'nǐ hǎo', meaning: 'hola' }
  for (const [entries, existing] of [
    [[entry, { ...entry, hanzi: ' 你好 ' }], []],
    [[entry], [entry]],
  ]) {
    const result = parseVocabularyImport(JSON.stringify(entries), existing)
    assert.match(result.error, /duplicada/)
    assert.equal(result.words, undefined)
  }
})
