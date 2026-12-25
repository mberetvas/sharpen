import { expect, test } from 'claude-code/testing'
import { modelKey, parse } from './register'

const RUN = {
  command: 'sharpen',
  origin: { kind: 'composer' },
  presentation: { isFullscreen: false, columns: 80 },
} as const

const RULES = 'Bundled sharpen rules.'

const USAGE = {
  input_tokens: 1,
  output_tokens: 1,
  cache_creation_input_tokens: 0,
  cache_read_input_tokens: 0,
}

test('a prompt is sharpened into the box and the clipboard', async ($, on) => {
  const filled: string[] = []
  const copied: string[] = []
  const asked: string[] = []
  let box = ''

  on('command.register', () => ({ value: { command: 'sharpen' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('fs.read', (_, e) => {
    if (e.path.endsWith('/rules.md')) return { value: RULES }
    if (e.path.endsWith('/models/claude-opus-5-6.md')) {
      return { value: 'Opus 5.6 guide.' }
    }
    if (e.path.endsWith('AGENTS.md')) return { value: 'Use uv run.' }
    return { deny: 'ENOENT' }
  })
  on('session.model', () => ({ value: 'claude-opus-5-6[1m]' }))
  on('session.messages', () => ({
    value: [
      { role: 'user', text: 'the login test is flaky', toolUses: [] },
      { role: 'assistant', text: '', toolUses: [] },
    ],
  }))
  on('ui.status', () => ({ value: undefined }))
  on('ui.toast', () => ({ value: undefined }))
  on('ui.log', () => ({ value: undefined }))
  on('prompt.read', () => ({ value: { text: box, cursor: box.length } }))
  on('prompt.fill', (_, e) => {
    filled.push(e.text)
    box = e.text

    return { isFilled: true, text: e.text, cursor: e.text.length }
  })
  on('ui.copy', (_, e) => {
    copied.push(e.text)

    return { value: { isCopied: true } }
  })
  on('model.complete', (_, e) => {
    asked.push(JSON.stringify(e))

    return {
      value: {
        isAnswered: true,
        text: '{"prompt":"Fix the flaky login test.","assumptions":["pytest"]}',
        usage: USAGE,
        model: 'claude-sonnet-5-6',
      },
    }
  })

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ran = await $.command.run({ ...RUN, args: 'fix it' })

  expect(filled).toEqual(['Fix the flaky login test.'])
  expect(copied).toEqual(['Fix the flaky login test.'])
  expect(ran.isTextDisplayOnly).toBe(true)
  expect(asked[0]).toContain(RULES)
  expect(asked[0]).toContain('Opus 5.6 guide.')
  expect(ran.text).toContain('for claude-opus-5-6')
  expect(asked[0]).toContain('the login test is flaky')
  expect(asked[0]).toContain('Use uv run.')
  expect(asked[0]).toContain('fix it')

  box = ''
  await $.command.run({ ...RUN, args: 'undo' })
  expect(filled).toEqual(['Fix the flaky login test.', 'fix it'])
})

test('a failed call puts the original back', async ($, on) => {
  const filled: string[] = []
  const copied: string[] = []

  on('command.register', () => ({ value: { command: 'sharpen' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('fs.read', (_, e) =>
    e.path.endsWith('/rules.md') ? { value: RULES } : { deny: 'ENOENT' },
  )
  on('session.model', () => ({ value: 'claude-opus-5-6[1m]' }))
  on('session.messages', () => ({ value: [] }))
  on('ui.status', () => ({ value: undefined }))
  on('ui.toast', () => ({ value: undefined }))
  on('prompt.read', () => ({ value: { text: '', cursor: 0 } }))
  on('prompt.fill', (_, e) => {
    filled.push(e.text)

    return { isFilled: true, text: e.text, cursor: e.text.length }
  })
  on('ui.copy', (_, e) => {
    copied.push(e.text)

    return { value: { isCopied: true } }
  })
  on('model.complete', () => ({
    value: { isAnswered: false, reason: 'empty-reply', usage: USAGE },
  }))

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  await $.command.run({ ...RUN, args: 'fix it' })

  expect(filled).toEqual(['fix it'])
  expect(copied).toEqual([])
})

test('a box the person typed in is left alone', async ($, on) => {
  const filled: string[] = []
  const copied: string[] = []

  on('command.register', () => ({ value: { command: 'sharpen' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('fs.read', (_, e) =>
    e.path.endsWith('/rules.md') ? { value: RULES } : { deny: 'ENOENT' },
  )
  on('session.model', () => ({ value: 'claude-opus-5-6[1m]' }))
  on('session.messages', () => ({ value: [] }))
  on('ui.status', () => ({ value: undefined }))
  on('ui.toast', () => ({ value: undefined }))
  on('prompt.read', () => ({ value: { text: 'typing', cursor: 6 } }))
  on('prompt.fill', (_, e) => {
    filled.push(e.text)

    return { isFilled: true, text: e.text, cursor: e.text.length }
  })
  on('ui.copy', (_, e) => {
    copied.push(e.text)

    return { value: { isCopied: true } }
  })
  on('model.complete', () => ({
    value: { isAnswered: true, text: 'Plain text reply.', usage: USAGE },
  }))

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ran = await $.command.run({ ...RUN, args: 'fix it' })

  expect(filled).toEqual([])
  expect(copied).toEqual(['Plain text reply.'])
  expect(ran.text).toContain('general rules only')
})

test('a failure never claims to have filled a box that held text', async ($, on) => {
  const filled: string[] = []

  on('command.register', () => ({ value: { command: 'sharpen' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('fs.read', (_, e) =>
    e.path.endsWith('/rules.md') ? { value: RULES } : { deny: 'ENOENT' },
  )
  on('session.model', () => ({ value: 'claude-opus-5-6[1m]' }))
  on('session.messages', () => ({ value: [] }))
  on('ui.status', () => ({ value: undefined }))
  on('ui.toast', () => ({ value: undefined }))
  on('prompt.read', () => ({ value: { text: 'typing', cursor: 6 } }))
  on('prompt.fill', (_, e) => {
    filled.push(e.text)

    return { isFilled: true, text: e.text, cursor: e.text.length }
  })
  on('model.complete', () => ({
    value: { isAnswered: false, reason: 'empty-reply', usage: USAGE },
  }))

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ran = await $.command.run({ ...RUN, args: 'fix it' })

  expect(filled).toEqual([])
  expect(ran.text).not.toContain('is back in the prompt box')
  expect(ran.text).toContain('/sharpen undo')
})

test('missing rules put the original back without a model call', async ($, on) => {
  const filled: string[] = []
  let calls = 0

  on('command.register', () => ({ value: { command: 'sharpen' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('fs.read', () => ({ deny: 'ENOENT' }))
  on('session.model', () => ({ value: 'claude-opus-5-6[1m]' }))
  on('session.messages', () => ({ value: [] }))
  on('ui.status', () => ({ value: undefined }))
  on('ui.toast', () => ({ value: undefined }))
  on('prompt.read', () => ({ value: { text: '', cursor: 0 } }))
  on('prompt.fill', (_, e) => {
    filled.push(e.text)

    return { isFilled: true, text: e.text, cursor: e.text.length }
  })
  on('model.complete', () => {
    calls += 1

    return { value: { isAnswered: true, text: 'unused', usage: USAGE } }
  })

  await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
  const ran = await $.command.run({ ...RUN, args: 'fix it' })

  expect(ran.text).toContain('rules.md is missing')
  expect(filled).toEqual(['fix it'])
  expect(calls).toBe(0)
})

for (const [name, second, box, calls] of [
  ['a broken JSON reply is asked for again', '{"prompt":"Fixed.","assumptions":[]}', 'Fixed.', 2],
  ['broken JSON twice puts the original back', '{"prompt":"Fix th', 'fix it', 2],
] as const) {
  test(name, async ($, on) => {
    const filled: string[] = []
    const copied: string[] = []
    let asked = 0

    on('command.register', () => ({ value: { command: 'sharpen' } }))
    on('session.start', (_, e) => ({ cwd: e.cwd }))
    on('fs.read', (_, e) =>
      e.path.endsWith('/rules.md') ? { value: RULES } : { deny: 'ENOENT' },
    )
    on('session.model', () => ({ value: 'claude-opus-5-6[1m]' }))
    on('session.messages', () => ({ value: [] }))
    on('ui.status', () => ({ value: undefined }))
    on('ui.toast', () => ({ value: undefined }))
    on('prompt.read', () => ({ value: { text: '', cursor: 0 } }))
    on('prompt.fill', (_, e) => {
      filled.push(e.text)

      return { isFilled: true, text: e.text, cursor: e.text.length }
    })
    on('ui.copy', (_, e) => {
      copied.push(e.text)

      return { value: { isCopied: true } }
    })
    on('model.complete', () => {
      asked += 1
      const text = asked === 1 ? '{"prompt":"Fix th' : second

      return { value: { isAnswered: true, text, usage: USAGE } }
    })

    await $.session.start({ cwd: '/', surface: 'terminal', isInteractive: true })
    await $.command.run({ ...RUN, args: 'fix it' })

    expect(asked).toBe(calls)
    expect(filled).toEqual([box])
    expect(copied).toEqual(box === 'fix it' ? [] : [box])
  })
}

test('only a broken JSON reply is refused', () => {
  const good = '{"prompt":"Fix it.","assumptions":["a"]}'
  const read = { prompt: 'Fix it.', assumptions: ['a'] }
  expect(parse(good)).toEqual(read)
  expect(parse('```json\n' + good + '\n```')).toEqual(read)
  expect(parse('Rename {id} to {key}.')).toEqual({
    prompt: 'Rename {id} to {key}.',
    assumptions: [],
  })
  expect(parse('{"prompt":"Use {id} he')).toBe(undefined)
  expect(parse('Here it is: {"prompt":"Fix')).toBe(undefined)
  expect(parse('{"assumptions":[]}')).toBe(undefined)
})

test('a model id maps to its guide name', () => {
  expect(modelKey('claude-opus-5-6')).toBe('claude-opus-5-6')
  expect(modelKey('claude-opus-5[1m]')).toBe('claude-opus-5')
  expect(modelKey('claude-haiku-4-5-20251001')).toBe('claude-haiku-4-5')
  expect(modelKey('claude-opus-5-20260101')).toBe('claude-opus-5')
  expect(modelKey('us.anthropic.claude-sonnet-4-6-v1:0')).toBe(
    'claude-sonnet-4-6',
  )
  expect(modelKey('Opus 5.6 (1M context)')).toBe('claude-opus-5-6')
  expect(modelKey('some-other-model')).toBe(undefined)
})
