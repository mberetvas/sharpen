// Runs the drafts in cases.ts through the real rewrite model and checks the
// results. Usage: bun evals/run.ts [--help]
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  writeFileSync,
} from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { parseArgs } from 'node:util'
import { buildRequest, modelKey, parse, SCHEMA } from '../sharpen/hooks/register'
import { type Case, cases } from './cases'
import { check, words } from './checks'

const HELP = `bun evals/run.ts [options]
  --model <id>     rewriting model (default claude-sonnet-5-6)
  --effort <level> rewriting effort (default low, as in the mod)
  --rules <file>   rules to test (default sharpen/rules.md)
  --no-guide       leave the target model guide out
  --case <text>    only cases whose name contains this
  --runs <n>       runs per case (default 1)
  --no-grade       code checks only, no grader calls
  --judge <id>     grading model (default claude-opus-5-6)`

const { values: args } = parseArgs({
  options: {
    model: { type: 'string', default: 'claude-sonnet-5-6' },
    effort: { type: 'string', default: 'low' },
    rules: { type: 'string', default: join(import.meta.dir, '../sharpen/rules.md') },
    'no-guide': { type: 'boolean', default: false },
    case: { type: 'string', default: '' },
    runs: { type: 'string', default: '1' },
    'no-grade': { type: 'boolean', default: false },
    judge: { type: 'string', default: 'claude-opus-5-6' },
    help: { type: 'boolean', default: false },
  },
})
if (args.help) {
  console.log(HELP)
  process.exit(0)
}

const PARALLEL = 6
const TIMEOUT_MS = 90000
const VERDICT = {
  type: 'object',
  additionalProperties: false,
  required: ['reason', 'pass'],
  properties: { reason: { type: 'string' }, pass: { type: 'boolean' } },
}
const RUBRIC = `You grade a rewritten prompt. A tool turned a user's draft into a prompt for Claude Code, a coding agent. Judge the rewrite only; never do the task in it.

Pass it only if all of these hold:
1. Intent: it asks for the same outcome as the draft. A question stays a question. Nothing the user asked for or ruled out is lost.
2. No extra work: it adds no deliverable the user would be surprised by. Naming a check, a scope limit or what the reply should contain is fine.
3. No invented facts: it states no file, tool, framework or project detail as fact that neither the draft nor the context gives. Telling the agent to find out is fine. A guess listed under assumptions is fine if it is a reasonable reading.
4. It meets the case's own expectation.

Length and style are checked elsewhere: ignore them. Give the reason in one or two sentences, naming the failed point if any.`

// An empty folder, so no project context reaches the model
const cwd = mkdtempSync(join(tmpdir(), 'sharpen-eval-'))
let cost = 0

const claude = async (
  model: string,
  effort: string,
  system: string,
  prompt: string,
  schema: object,
) => {
  const child = Bun.spawn(
    [
      'claude', '-p', '--safe-mode', '--no-session-persistence',
      // No settings: they would tell the model about this machine's folders
      '--setting-sources', '', '--tools', '', '--output-format', 'json',
      '--model', model, '--effort', effort,
      '--system-prompt', system, '--json-schema', JSON.stringify(schema),
    ],
    { cwd, stdin: new Blob([prompt]), stdout: 'pipe', stderr: 'pipe', timeout: TIMEOUT_MS },
  )
  const [out, err] = await Promise.all([
    new Response(child.stdout).text(),
    new Response(child.stderr).text(),
    child.exited,
  ])
  let answer: {
    is_error: boolean
    result?: string
    total_cost_usd?: number
    duration_api_ms?: number
  }
  try {
    answer = JSON.parse(out)
  } catch {
    throw new Error(`claude gave no result: ${(err || out).trim().slice(0, 300) || 'timeout'}`)
  }
  cost += answer.total_cost_usd ?? 0
  if (answer.is_error || typeof answer.result !== 'string') {
    throw new Error(`claude failed: ${(answer.result ?? out).slice(0, 300)}`)
  }

  return {
    text: answer.result,
    seconds: (answer.duration_api_ms ?? 0) / 1000,
    cost: answer.total_cost_usd ?? 0,
  }
}

const rules = readFileSync(args.rules, 'utf8')

const guideFor = (target: string) => {
  const path = join(import.meta.dir, `../sharpen/models/${modelKey(target)}.md`)
  if (args['no-guide']) return undefined
  if (!existsSync(path)) throw new Error(`no guide at ${path}`)

  return readFileSync(path, 'utf8')
}

const runCase = async (one: Case) => {
  const request = buildRequest({
    rules,
    guide: guideFor(one.target ?? 'claude-opus-5-6'),
    files: one.files ?? [],
    messages: one.messages ?? [],
    draft: one.draft,
  })
  try {
    const { text, ...spent } = await claude(
      args.model,
      args.effort,
      request.system.map(part => part.text).join('\n\n'),
      request.prompt,
      SCHEMA,
    )
    const result = parse(text)
    if (result === undefined) {
      return { name: one.name, words: 0, failures: ['broken JSON'], result: text, ...spent }
    }

    const failures = check(one, result)
    if (!args['no-grade']) {
      const graded = await claude(
        args.judge,
        'medium',
        RUBRIC,
        [
          `<context>\n${JSON.stringify({ files: one.files ?? [], messages: one.messages ?? [] }, null, 2)}\n</context>`,
          `<draft>\n${one.draft}\n</draft>`,
          `<rewrite>\n${result.prompt}\n</rewrite>`,
          `<assumptions>\n${result.assumptions.join('\n') || 'none'}\n</assumptions>`,
          `<expectation>\n${one.expect}\n</expectation>`,
        ].join('\n\n'),
        VERDICT,
      )
      const verdict = JSON.parse(graded.text)
      if (verdict.pass !== true) failures.push(`grader: ${verdict.reason}`)
    }

    return { name: one.name, words: words(result.prompt), failures, result, ...spent }
  } catch (error) {
    // Not a verdict on the rewrite: the call itself went wrong
    return { name: one.name, words: 0, failures: [], error: String(error) }
  }
}

const runs = Number(args.runs)
if (!Number.isInteger(runs) || runs < 1) throw new Error('--runs takes a whole number')
const queue = cases
  .filter(one => one.name.includes(args.case))
  .flatMap(one => Array.from({ length: runs }, () => one))
if (queue.length === 0) throw new Error(`no case matches "${args.case}"`)

const rows: Awaited<ReturnType<typeof runCase>>[] = new Array(queue.length)
let next = 0
await Promise.all(
  Array.from({ length: PARALLEL }, async () => {
    while (next < queue.length) {
      const at = next++
      rows[at] = await runCase(queue[at]!)
    }
  }),
)

for (const [at, row] of rows.entries()) {
  const mark = row.error ? 'ERROR' : row.failures.length > 0 ? 'FAIL ' : 'pass '
  console.log(`${mark} ${row.name.padEnd(22)} ${String(row.words).padStart(3)}/${queue[at]!.maxWords} words`)
  for (const line of row.error ? [row.error] : row.failures) console.log(`        ${line}`)
}
const done = rows.filter(row => !row.error)
const passed = done.filter(row => row.failures.length === 0).length
const average = Math.round(done.reduce((sum, row) => sum + row.words, 0) / (done.length || 1))
console.log(
  `\n${passed}/${done.length} passed, ${rows.length - done.length} errors, ${average} words on average, $${cost.toFixed(2)} at list price`,
)

const spent = done.flatMap(row => ('seconds' in row ? [row] : []))
const mean = (list: number[]) =>
  list.reduce((sum, one) => sum + one, 0) / (list.length || 1)
console.log(
  `per rewrite: ${mean(spent.map(row => row.seconds)).toFixed(1)}s on average, ${Math.max(0, ...spent.map(row => row.seconds)).toFixed(1)}s at most, $${mean(spent.map(row => row.cost)).toFixed(3)}`,
)

const folder = join(import.meta.dir, 'results')
mkdirSync(folder, { recursive: true })
const file = join(folder, `${new Date().toISOString().replace(/[:.]/g, '-')}.json`)
writeFileSync(file, JSON.stringify({ args, passed, average, cost, rows }, null, 2))
console.log(file)
process.exit(passed === rows.length ? 0 : 1)
