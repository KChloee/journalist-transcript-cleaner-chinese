// Spoken Chinese filler words and redundant expressions, sorted longest-first
// to avoid stripping substrings before longer matches are found.
const FILLER_WORDS: string[] = [
  '你知道吗', '总的来说', '也就是说', '就是说嘛', '这样子的话',
  '然后呢', '这样子', '就是说', '就是那个', '那就是',
  '然后', '就是', '那个', '对吧', '对嘛', '嗯嗯', '哦哦',
  '嗯', '哦', '啊', '嘛', '哈', '呐',
]

// Remove consecutive duplicate short phrases, e.g. "这个这个" → "这个"
function removeDuplicatePhrase(text: string): string {
  // Match repeated sequences of 1–6 Chinese characters
  return text.replace(/([一-鿿]{1,6})\1+/g, '$1')
}

// Collapse runs of punctuation down to a single instance
function collapsePunctuation(text: string): string {
  return text.replace(/([，。！？、；：])\1+/g, '$1')
}

export function cleanText(raw: string): string {
  // Preserve paragraph breaks (speaker turn markers) as newlines
  let text = raw.replace(/\r\n/g, '\n')

  // Strip each filler word globally; longest-first order matters
  for (const filler of FILLER_WORDS) {
    // Use a simple global replace — no regex special chars in these strings
    text = text.split(filler).join('')
  }

  text = removeDuplicatePhrase(text)
  text = collapsePunctuation(text)

  // Clean up stray spaces introduced by removal and normalise whitespace
  text = text
    .split('\n')
    .map((line) => line.replace(/\s+/g, '').trim())
    .filter((line) => line.length > 0)
    .join('\n')

  return text
}
