import { expect, test } from 'claude-code/testing'
import type { On } from 'claude-code'

const PEERS = {
  listing: '',
  sections: [{ kind: 'local', total: 2, rows: [{ name: 'api-server' }, { name: 'frontend' }] }],
}

const typed = (args: string, command = 'relay') => ({
  command,
  args,
  origin: { kind: 'composer' as const },
  presentation: { isFullscreen: false, columns: 120 },
})

function world(on: On, picks: string[]) {
  const sent: { to: string; text: string }[] = []
  on('tool.call', { tool: 'ListAgents' }, () => ({ result: PEERS }) as never)
  on('tool.call', { tool: 'AskUserQuestion' }, (_$, e) => {
    const questions = (e as unknown as { questions: { question: string }[] }).questions
    const q = questions[0]!.question
    return { result: { questions, answers: { [q]: picks.shift() ?? '취소' } } } as never
  })
  on('session.send', (_$, e) => {
    sent.push({ to: e.to, text: e.text })
    return { isDelivered: true }
  })
  return sent
}

test('/relay sends only after the confirm', async ($, on) => {
  const sent = world(on, ['frontend', '보내기'])
  const ran = await $.command.run(typed('빌드 끝났어요'))

  expect(sent).toEqual([{ to: 'frontend', text: '빌드 끝났어요' }])
  expect(ran.text).toContain('frontend')
})

test('/relay sends nothing when cancelled', async ($, on) => {
  const sent = world(on, ['api-server', '취소'])
  const ran = await $.command.run(typed('hello'))

  expect(sent).toEqual([])
  expect(ran.text).toContain('취소')
})

test('/relay with no message lists sessions', async ($, on) => {
  world(on, [])
  const ran = await $.command.run(typed(''))

  expect(ran.text).toContain('api-server')
  expect(ran.text).toContain('frontend')
})

test('a message from another session raises a toast and is still delivered', async ($, on) => {
  const toasts: string[] = []
  on('ui.toast', (_$, e) => (toasts.push(e.text), { value: undefined }) as never)
  on('session.receive', (_$, e) => ({ text: e.text }))

  const got = await $.session.receive({ origin: { kind: 'peer' }, text: '\n빌드 끝났어요\n자세한 내용은…' })

  expect(got.text).toContain('빌드 끝났어요')
  expect(toasts).toEqual(['📨 다른 세션에서 메시지: 빌드 끝났어요'])
})

test("a message for one of this session's own agents raises no toast", async ($, on) => {
  const toasts: string[] = []
  on('ui.toast', (_$, e) => (toasts.push(e.text), { value: undefined }) as never)
  on('session.receive', (_$, e) => ({ text: e.text }))

  await $.session.receive({ origin: { kind: 'coordinator' }, text: 'go', agentId: 'a1' })

  expect(toasts).toEqual([])
})

test('/handoff sends the generated summary only after the confirm', async ($, on) => {
  const sent = world(on, ['api-server', '보내기'])
  on('model.fork', () => ({ value: { isAnswered: true, text: '## 작업 인계 (handoff)\n**목표:** 로그인 고치기' } }) as never)
  on('session.cwd', () => ({ value: 'C:/work/app' }) as never)
  on('session.id', () => ({ value: 'sess-1' }) as never)
  on('ui.status', () => ({ value: undefined }) as never)

  const ran = await $.command.run(typed('', 'handoff'))

  expect(ran.text).toContain('api-server')
  expect(sent.length).toBe(1)
  expect(sent[0]!.to).toBe('api-server')
  expect(sent[0]!.text).toContain('**목표:** 로그인 고치기')
  expect(sent[0]!.text).toContain('보낸 세션: sess-1, 작업 폴더: C:/work/app')
})

test('/handoff sends nothing when the summary cannot be made', async ($, on) => {
  const sent = world(on, ['api-server', '보내기'])
  on('model.fork', () => ({ value: { isAnswered: false, reason: 'nothing-to-fork' } }) as never)
  on('ui.status', () => ({ value: undefined }) as never)

  const ran = await $.command.run(typed('', 'handoff'))

  expect(sent).toEqual([])
  expect(ran.text).toContain('nothing-to-fork')
})
