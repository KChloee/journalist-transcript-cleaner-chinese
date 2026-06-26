// Extractive summariser for Chinese text.
// Scores sentences by Chinese bigram frequency and positional weight,
// then returns the top N as numbered key points.

const STOPCHARS = new Set('的地得了着过把被让使在是有也都还就只才很更最啊吗呢吧嘛哦'.split(''))

function isChinese(ch: string): boolean {
  return /[一-鿿]/.test(ch)
}

function splitSentences(text: string): string[] {
  return text
    .split(/[。！？\n]+/)
    .map((s) => s.replace(/[，、；：""'']/g, '').trim())
    .filter((s) => s.length >= 6)
}

function bigramFrequency(sentences: string[]): Map<string, number> {
  const freq = new Map<string, number>()
  for (const s of sentences) {
    for (let i = 0; i < s.length - 1; i++) {
      const a = s[i]
      const b = s[i + 1]
      if (isChinese(a) && isChinese(b) && !STOPCHARS.has(a) && !STOPCHARS.has(b)) {
        const bi = a + b
        freq.set(bi, (freq.get(bi) ?? 0) + 1)
      }
    }
  }
  return freq
}

function scoreSentence(sentence: string, freq: Map<string, number>, index: number, total: number): number {
  if (sentence.length === 0) return 0

  let raw = 0
  for (let i = 0; i < sentence.length - 1; i++) {
    const bi = sentence[i] + sentence[i + 1]
    raw += freq.get(bi) ?? 0
  }

  // Normalise by length to avoid favouring very long sentences
  let score = raw / sentence.length

  // First and last sentences in a text tend to carry more information
  const relPos = index / Math.max(total - 1, 1)
  if (relPos <= 0.15) score *= 1.35
  else if (relPos >= 0.85) score *= 1.15

  // Penalise very short sentences (likely transitional noise)
  if (sentence.length < 10) score *= 0.6

  return score
}

export function summarize(text: string): string {
  const sentences = splitSentences(text)

  if (sentences.length === 0) return '（文本内容不足，无法生成摘要）'
  if (sentences.length <= 3) {
    return sentences.map((s, i) => `${i + 1}. ${s}。`).join('\n')
  }

  const freq = bigramFrequency(sentences)

  const scored = sentences.map((s, i) => ({
    sentence: s,
    score: scoreSentence(s, freq, i, sentences.length),
    originalIndex: i,
  }))

  // Pick top N key points (3–6 depending on length)
  const topN = Math.min(6, Math.max(3, Math.ceil(sentences.length / 5)))
  const top = [...scored]
    .sort((a, b) => b.score - a.score)
    .slice(0, topN)
    .sort((a, b) => a.originalIndex - b.originalIndex)

  return top.map((item, i) => `${i + 1}. ${item.sentence}。`).join('\n')
}
