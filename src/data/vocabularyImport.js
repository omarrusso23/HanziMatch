export function parseVocabularyImport(text, existingWords) {
  let entries
  try {
    entries = JSON.parse(text)
  } catch {
    return { error: 'El archivo no contiene JSON válido.' }
  }

  if (!Array.isArray(entries) || entries.length === 0) {
    return { error: 'El archivo debe contener una lista de palabras que no esté vacía.' }
  }

  const seen = new Set(existingWords.map((word) => word.hanzi))
  const words = []
  for (const [index, entry] of entries.entries()) {
    if (
      !entry || typeof entry !== 'object' || Array.isArray(entry) ||
      !['hanzi', 'pinyin', 'meaning'].every((field) =>
        typeof entry[field] === 'string' && entry[field].trim(),
      )
    ) {
      return { error: `La palabra ${index + 1} necesita hanzi, pinyin y meaning como textos no vacíos.` }
    }

    const word = {
      hanzi: entry.hanzi.trim(),
      pinyin: entry.pinyin.trim(),
      meaning: entry.meaning.trim(),
    }
    if (seen.has(word.hanzi)) {
      return { error: `La palabra ${index + 1} (${word.hanzi}) está duplicada en el archivo o en tu vocabulario.` }
    }
    seen.add(word.hanzi)
    words.push(word)
  }

  return { words, error: '' }
}
