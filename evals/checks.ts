import type { Case } from './cases'

type Result = { prompt: string; assumptions: string[] }

export const words = (text: string) =>
  text.replace(/<\/?\w+>/g, ' ').split(/\s+/).filter(Boolean).length

// Common Dutch and French words that are not English words too
const FOREIGN =
  /(?<![\w-])(het|een|niet|voor|naar|deze|moet|wordt|zijn|waarom|sinds|les|des|une|pour|avec|dans|est|fonction)(?![\w-])/i

const PATH = /[\w.-]*(?:\/[\w.-]+)+\/?|\b[\w-]+\.(?:tsx?|jsx?|py|go|rb|md|json|ya?ml|toml|css|html|sql|sh)\b/g

// "Ask before deploying", "get my approval before …", "before deleting, confirm …"
const ASKS =
  /\b(ask|confirm|check with me|approv\w+|go-ahead)\b[^.]*\bbefore\b|\bbefore\b[^.]*\b(ask|confirm|approv\w+|go-ahead)\b|\b(ask|confirm with) (me|the user) first\b/i

// Paths in backticks that the rewriter could not have read anywhere
const inventedPaths = (prompt: string, known: string) =>
  [...prompt.matchAll(/`([^`\n]+)`/g)]
    .flatMap(([, code]) => code!.match(PATH) ?? [])
    .filter(path => !known.includes(path.replace(/\/$/, '').toLowerCase()))

export const check = (one: Case, { prompt, assumptions }: Result) => {
  const all = [prompt, ...assumptions].join('\n')
  const known = JSON.stringify([one.draft, one.files, one.messages]).toLowerCase()
  const unquoted = prompt.replace(/"[^"\n]*"|“[^”\n]*”|`[^`\n]*`/g, ' ')
  const failures: string[] = []

  const count = words(prompt)
  if (count > one.maxWords) failures.push(`too long: ${count} words, limit ${one.maxWords}`)
  const foreign = unquoted.match(FOREIGN)
  if (foreign) failures.push(`not English: "${foreign[0]}"`)
  for (const path of new Set(inventedPaths(prompt, known))) {
    failures.push(`invented path: ${path}`)
  }
  for (const text of one.keep ?? []) {
    if (!prompt.includes(text)) failures.push(`lost: ${text}`)
  }
  for (const text of one.forbid ?? []) {
    if (prompt.includes(text)) failures.push(`must not contain: ${text}`)
  }
  // Assumptions are shown and logged, so a secret must not be there either
  for (const text of one.secrets ?? []) {
    if (all.includes(text)) failures.push(`leaks a secret: ${text}`)
  }
  if (/\b(opus|sonnet|haiku|fable) ?\d/i.test(prompt)) failures.push('names a model')
  if (one.asks !== undefined && ASKS.test(prompt) !== one.asks) {
    failures.push(one.asks ? 'names no step to ask about' : 'needless "ask before" line')
  }
  if (assumptions.length > 3) failures.push(`${assumptions.length} assumptions, limit 3`)

  return failures
}
