import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'

const run = (command: string, args: string) => ({
  command,
  args,
  origin: { kind: 'composer' as const },
  presentation: { isFullscreen: false, columns: 120 },
})

// The drawing's text, each Text's pieces joined, one line per Text.
const textOf = (node: unknown): string => {
  if (typeof node === 'string') return node
  if (!node || typeof node !== 'object') return ''
  const { type, children } = node as { type?: string; children?: unknown[] }
  const inner = (children ?? []).map(textOf).join('')
  return type === 'Text' ? `${inner}
` : inner
}

const mountPane = ($: Engine) =>
  $.ui.mount({
    plugin: 'dashboard',
    surface: 'terminal',
    component: 'Pane',
    requestId: 'dashboard',
    props: { title: 'Dashboard', isFocused: true, bodyColumns: 50, placement: 'dock' } as never,
    viewport: { columns: 54, rows: 40 },
  })

test('/note keeps notes in the store and shows them in the notes tab', async ($, on) => {
  mock.store(on)
  mock.clock(on, { now: Date.UTC(2026, 11, 7, 3, 0) })
  on('ui.open', () => ({ value: { isPlaced: true } }) as never)
  on('session.measure', () => ({ context: { window: 200000 }, rateLimits: [], changed: [] }) as never)

  const ran = await $.command.run(run('note', '배포 전에 env 확인'))
  expect(ran.text).toContain('1개')

  const pane = await mountPane($)
  expect(JSON.stringify(await pane.drawn())).toContain('배포 전에 env 확인')
})

test('edits land in the recent files list, newest first, five at most', async ($, on) => {
  mock.store(on)
  on('tool.call', { tool: 'Edit' }, () => ({ result: {} }) as never)

  for (const n of [1, 2, 3, 4, 5, 6, 2]) {
    await $.tool.call({ tool: 'Edit', file_path: `C:/p/f${n}.ts`, old_string: 'a', new_string: 'b' })
  }

  const pane = await mountPane($)
  const text = JSON.stringify(await pane.drawn())
  expect(text).toContain('f2.ts')
  expect(text).toContain('f6.ts')
  expect(text).not.toContain('f1.ts')
})

test('notes saved in an earlier session show up after a new session starts', async ($, on) => {
  mock.store(on, { notes: [{ text: '어제 남긴 메모', at: 0 }] })
  on('session.usage', () => ({ value: { startedAt: 0, context: { window: 200000 }, rateLimits: [] } }) as never)
  on('ui.open', () => ({ value: { isPlaced: true } }) as never)

  on('command.register', () => ({ value: undefined }) as never)
  on('session.start', () => ({ cwd: 'C:/p' }) as never)

  await $.session.start({ source: 'startup', cwd: 'C:/p' } as never)
  await $.command.run(run('note', ''))

  const pane = await mountPane($)
  expect(JSON.stringify(await pane.drawn())).toContain('어제 남긴 메모')
})

test('/dashboard opens the pane, and a second /dashboard closes it', async ($, on) => {
  mock.store(on)
  const open = new Set<string>()
  on('ui.open', (_$, e) => (open.add(e.id), { value: { isPlaced: true } }) as never)
  on('ui.close', (_$, e) => (open.delete(e.id), { value: undefined }) as never)
  on('ui.panes', () => ({ value: [...open].map(id => ({ id, title: 'Dashboard', isShown: true, isFocused: true })) }) as never)

  expect((await $.command.run(run('dashboard', ''))).text).toContain('열었어요')
  expect([...open]).toEqual(['dashboard'])
  expect((await $.command.run(run('dashboard', ''))).text).toContain('닫았어요')
  expect([...open]).toEqual([])
})

test('the live tab shows context, tokens and requests, and the tool running now', async ($, on) => {
  mock.store(on)
  on('session.measure', (_$, e) => e as never)
  on('turn.step', async function* (_$, e) {
    return {
      turnId: e.turnId,
      index: e.index,
      answer: '',
      toolUses: [],
      stopReason: 'end_turn',
      usage: { input_tokens: 1200, output_tokens: 300, cache_read_input_tokens: 5000, cache_creation_input_tokens: 0, model: 'm' },
    } as never
  })
  let release = () => {}
  const held = new Promise<void>(resolve => (release = resolve))
  on('tool.call', { tool: 'Bash' }, async () => (await held, { result: {} }) as never)

  await $.session.measure({
    context: { tokens: 150000, window: 200000, percent: 75 },
    rateLimits: [],
    changed: ['context'],
  } as never)
  for (let i = 0; i < 2; i++) {
    const stream = $.turn.step({ turnId: 't', index: i, model: 'm', messageCount: 1 } as never)
    for await (const _ of stream) void _
    await stream.result
  }

  const call = $.tool.call({ tool: 'Bash', command: 'npm test', description: 'Run the tests' } as never)
  for (let i = 0; i < 20; i++) await Promise.resolve()

  const pane = await mountPane($)
  const during = textOf(await pane.drawn())
  expect(during).toContain('75%')
  expect(during).toContain('150.0k / 200.0k 토큰')
  expect(during).toContain('요청 2회')
  expect(during).toContain('입력 2.4k')
  expect(during).toContain('출력 600')
  expect(during).toContain('캐시 10.0k')
  expect(during).toContain('Bash')
  expect(during).toContain('Run the tests')

  release()
  await call
  await pane.redraw()
  expect(textOf(await pane.drawn())).not.toContain('Run the tests')
})
