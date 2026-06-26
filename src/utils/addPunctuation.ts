// Rule-based punctuation restoration for Chinese spoken text.
// All processing is heuristic; no NLP backend is used.

// Conjunctions that signal the start of a new clause → insert 逗号 before them
const CLAUSE_STARTERS = [
  '但是', '不过', '可是', '然而', '而且', '并且', '另外', '此外', '除此之外',
  '所以', '因此', '于是', '因为', '由于', '虽然', '尽管', '即使', '如果',
  '假如', '否则', '当然', '其实', '事实上', '总之', '总的来看',
  '首先', '其次', '再次', '最后', '第一', '第二', '第三',
  '比如', '例如', '譬如', '比如说', '举个例子',
  '同时', '与此同时', '不仅如此',
]

// Topic-shift words that justify a paragraph break → insert 句号 + \n\n before them
const PARAGRAPH_STARTERS = [
  '关于', '说到', '谈到', '至于', '对于', '在这方面', '从这个角度',
  '我觉得', '我认为', '我想说', '我想补充',
]

// Sentence-final modal particles; a clause ending in one of these gets 句号 (or 问号)
const MODAL_PARTICLES = new Set(['了', '嗯', '吧', '嘛', '啊', '呢', '哦', '哩', '咧', '喽'])

// Characters that strongly suggest a question sentence
const QUESTION_WORDS = ['吗', '呢', '什么', '怎么', '为什么', '哪里', '哪儿', '哪', '谁', '几', '多少', '怎样', '怎麼']

function isQuestionClause(clause: string): boolean {
  return QUESTION_WORDS.some((w) => clause.includes(w))
}

function endMark(clause: string): string {
  const trimmed = clause.trimEnd()
  if (!trimmed) return ''
  const last = trimmed[trimmed.length - 1]
  // Already punctuated — leave it
  if ('，。！？、；：'.includes(last)) return trimmed
  if (isQuestionClause(trimmed)) return trimmed + '？'
  return trimmed + '。'
}

export function addPunctuation(raw: string): string {
  // Strip spaces but keep newlines (paragraph intent)
  const lines = raw
    .split('\n')
    .map((l) => l.replace(/[ \t]+/g, ''))
    .filter((l) => l.length > 0)

  const paragraphs: string[] = []

  for (const line of lines) {
    // Strip existing punctuation so we can re-add cleanly
    const plain = line.replace(/[，。！？、；：""'']/g, '')

    if (plain.length === 0) continue

    const chars = plain
    let cursor = 0
    let clause = ''
    const sentences: string[] = []

    while (cursor < chars.length) {
      // Check for a paragraph-starter — flush current clause as a full sentence
      if (clause.length >= 6) {
        let foundParagraph = false
        for (const starter of PARAGRAPH_STARTERS) {
          if (chars.slice(cursor, cursor + starter.length) === starter) {
            sentences.push(endMark(clause))
            // Emit a paragraph break by inserting a sentinel we'll split on later
            sentences.push('\n\n')
            clause = ''
            foundParagraph = true
            break
          }
        }
        if (foundParagraph) {
          clause += chars[cursor]
          cursor++
          continue
        }
      }

      // Check for a clause-starter — insert 逗号 or 句号 depending on clause length
      if (clause.length >= 5) {
        let foundClause = false
        for (const starter of CLAUSE_STARTERS) {
          if (chars.slice(cursor, cursor + starter.length) === starter) {
            const trimmed = clause.trimEnd()
            const last = trimmed ? trimmed[trimmed.length - 1] : ''
            if (!'，。！？'.includes(last)) {
              // Long clauses become their own sentence; short ones get a comma
              if (clause.length >= 18) {
                sentences.push(endMark(clause))
              } else {
                sentences.push(clause + '，')
              }
              clause = ''
            }
            foundClause = true
            break
          }
        }
        if (foundClause) {
          clause += chars[cursor]
          cursor++
          continue
        }
      }

      clause += chars[cursor]

      // Sentence-final modal particle followed by something that starts a new clause
      const currentChar = chars[cursor]
      const nextChar = chars[cursor + 1] ?? ''
      if (MODAL_PARTICLES.has(currentChar) && clause.length >= 6) {
        // If the next character starts a new clause or is another particle, break here
        const nextIsClauseStart = CLAUSE_STARTERS.some((s) => chars.slice(cursor + 1, cursor + 1 + s.length) === s)
        const nextIsModal = MODAL_PARTICLES.has(nextChar)
        const nextIsChinese = /[一-鿿]/.test(nextChar)
        if (nextIsClauseStart || nextIsModal || (!nextIsChinese && nextChar !== '')) {
          sentences.push(endMark(clause))
          clause = ''
          cursor++
          continue
        }
      }

      // Force-break very long clauses at a safe length
      if (clause.length >= 35) {
        sentences.push(endMark(clause))
        clause = ''
      }

      cursor++
    }

    if (clause.trim().length > 0) {
      sentences.push(endMark(clause))
    }

    // Rebuild paragraph text from sentence array
    const paragraphText = sentences
      .join('')
      .replace(/。\n\n/g, '。\n\n')
      .replace(/\n\n+/g, '\n\n')

    paragraphs.push(paragraphText)
  }

  return paragraphs.join('\n\n')
}
