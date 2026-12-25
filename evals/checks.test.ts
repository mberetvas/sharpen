import { expect, test } from 'bun:test'
import type { Case } from './cases'
import { check } from './checks'

const one: Case = {
  name: 'x',
  draft: 'fix src/a.ts, key SECRET',
  maxWords: 12,
  keep: ['src/a.ts'],
  forbid: ['step by step'],
  secrets: ['SECRET'],
  expect: '',
}
const run = (prompt: string, assumptions: string[] = []) =>
  check(one, { prompt, assumptions })

test('a good rewrite passes', () => {
  expect(run('Fix the bug in `src/a.ts` and cite `file:line`.')).toEqual([])
  expect(run('Change the "Voor het eerst" label in `src/a.ts`.')).toEqual([])
})

test('each fault is reported', () => {
  expect(run(`Fix src/a.ts ${'now '.repeat(12)}`)[0]).toContain('too long')
  expect(run('Repareer het bestand src/a.ts')[0]).toContain('not English')
  expect(run('Fix `src/a.ts` and `src/b.ts`')).toEqual(['invented path: src/b.ts'])
  expect(run('Fix it')).toEqual(['lost: src/a.ts'])
  expect(run('Fix src/a.ts step by step')[0]).toContain('must not contain')
  expect(run('Fix src/a.ts', ['Removed SECRET'])[0]).toContain('leaks a secret')
  expect(run('Fix src/a.ts', ['Dropped "step by step"'])).toEqual([])
  expect(run('Fix src/a.ts', ["'waarom' asks for a cause"])).toEqual([])
  expect(run('Fix src/a.ts with Opus 5.6')).toEqual(['names a model'])
  const risky = { ...one, asks: true }
  const local = { ...one, asks: false }
  const plain = { prompt: 'Fix src/a.ts.', assumptions: [] }
  const asking = { prompt: 'Fix src/a.ts. Ask before deploying.', assumptions: [] }
  expect(check(risky, plain)).toEqual(['names no step to ask about'])
  expect(check(risky, asking)).toEqual([])
  expect(check(local, asking)[0]).toContain('needless')
  expect(check(local, plain)).toEqual([])
  expect(run('Fix src/a.ts', ['a', 'b', 'c', 'd'])[0]).toContain('4 assumptions')
})
