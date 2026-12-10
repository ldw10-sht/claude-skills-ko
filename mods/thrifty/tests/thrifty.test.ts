import { expect, mock, test } from 'claude-code/testing'
import type { Engine } from 'claude-code/testing'
import type { On } from 'claude-code'

const run = (args: string) => ({
  command: 'thrifty',
  args,
  origin: { kind: 'composer' as const },
  presentation: { isFullscreen: false, columns: 120 },
})

function world(on: On) {
  mock.store(on)
  mock.clock(on, { now: new Date(2026, 11, 7, 10, 30).getTime() })
  const models: (string | undefined)[] = []
  on('agent.spawn', (_$, e) => {
    models.push(e.model)
    return { model: e.model ?? e.parentModel, agentId: 'a1' } as never
  })
  return models
}

const spawn = ($: Engine, subagentType: string, description: string, prompt: string, extra = {}) =>
  $.agent.spawn({
    tool_use_id: 't1',
    prompt,
    description,
    subagentType,
    parentModel: 'claude-opus-5-5',
    background: false,
    fork: false,
    ...extra,
  } as never)

test('simple lookups go to haiku, planning and coding stay', async ($, on) => {
  const models = world(on)

  await spawn($, 'Explore', 'Find config files', 'Find every tsconfig.json under src and list them.')
  await spawn($, 'general-purpose', '파일 목록 요약', 'docs 폴더의 파일 목록을 보여주고 짧게 요약해줘')
  await spawn($, 'Plan', 'Plan the migration', 'List the steps to migrate the db.')
  await spawn($, 'general-purpose', 'Fix login bug', 'Find and fix the bug in login.ts')
  await spawn($, 'general-purpose', '버그 원인 찾기', '결제 모듈 디버깅해서 원인 찾아줘')
  await spawn($, 'general-purpose', 'Search', 'Search for X', { model: 'opus' })

  expect(models).toEqual(['haiku', 'haiku', undefined, undefined, undefined, 'opus'])

  const stats = await $.command.run(run('stats'))
  expect(stats.text).toContain('haiku로 넘긴 요청: 2개 / 전체 서브에이전트 5개')
})

test('/thrifty off leaves every spawn alone', async ($, on) => {
  const models = world(on)
  await $.command.run(run('off'))
  await spawn($, 'Explore', 'Find files', 'Find files')
  expect(models).toEqual([undefined])

  await $.command.run(run('on'))
  await spawn($, 'Explore', 'Find files', 'Find files')
  expect(models).toEqual([undefined, 'haiku'])
})

test('the status line says where each spawn went', async ($, on) => {
  world(on)
  const lines: (string | undefined)[] = []
  on('ui.status', (_$, e) => (lines.push(e.text), { value: undefined }) as never)

  await spawn($, 'Explore', 'Find config files', 'Find tsconfig files')
  await spawn($, 'general-purpose', 'Fix login bug', 'Fix the bug in login.ts')

  expect(lines).toEqual([
    'thrifty: "Find config files" → haiku',
    'thrifty: "Fix login bug" → claude-opus-5-5 (원래 모델)',
  ])
})

test("yesterday's routings do not count toward today's stats", async ($, on) => {
  mock.store(on, {
    stats: { date: '2026-12-06', cheap: 9, kept: 4, recent: [{ at: 0, what: 'old', model: 'haiku' }] },
  })
  mock.clock(on, { now: new Date(2026, 11, 7, 9, 0).getTime() })
  on('agent.spawn', (_$, e) => ({ model: e.model ?? e.parentModel, agentId: 'a1' }) as never)

  await spawn($, 'Explore', 'Find files', 'Find files')
  const stats = await $.command.run(run('stats'))

  expect(stats.text).toContain('오늘(2026-12-07) haiku로 넘긴 요청: 1개 / 전체 서브에이전트 1개')
  expect(stats.text).not.toContain('old')
})
