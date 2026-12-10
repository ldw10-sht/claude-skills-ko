import type { EngineInterface, Register } from 'claude-code'

type Engine = EngineInterface

type Peer = { label: string; address: string }

const HANDOFF_PROMPT = `지금까지 이 세션에서 한 작업을 다른 Claude Code 세션에 넘겨주려고 해.
받는 쪽이 이 대화를 전혀 모른다고 가정하고, 아래 형식 그대로 한국어로 간결하게 정리해줘. 다른 말은 붙이지 마.

## 작업 인계 (handoff)
**목표:** 한 줄

### 한 일
- ...

### 남은 일
- ...

### 관련 파일
- 절대 경로 — 무엇을 했는지/왜 중요한지

### 주의할 점
- 실패한 시도, 결정 사항 (없으면 생략)`

const firstLine = (text: string) =>
  text.split('\n').find(line => line.trim() !== '')?.trim() ?? ''

// Other sessions (and agents) this session can reach, as ListAgents lists them.
async function listPeers($: Engine): Promise<Peer[]> {
  const ran = await $.tool.call({ tool: 'ListAgents' })
  if (ran.deny !== undefined || ran.isError) return []

  const rows = (ran.result.sections ?? []).flatMap(section =>
    section.rows
      .filter(row => row.name)
      .map(row => ({ section: section.kind, ...row, name: row.name! })),
  )
  const counts = new Map<string, number>()
  for (const row of rows) counts.set(row.name, (counts.get(row.name) ?? 0) + 1)

  return rows.map(row => {
    const address =
      (counts.get(row.name) ?? 0) > 1 && row.ref ? `${row.name} [${row.ref}]` : row.name
    const detail = [row.section, row.status].filter(Boolean).join(', ')

    return { address, label: detail ? `${address} (${detail})` : address }
  })
}

async function pickPeer($: Engine, purpose: string): Promise<string | undefined> {
  const peers = await listPeers($)
  if (peers.length === 0) return undefined

  const shown = peers.slice(0, 4).map(p => p.label)
  const more = peers.length > shown.length ? ` (그 외 ${peers.length - shown.length}개는 Other에 이름 입력)` : ''
  const answer = await $.ui.ask(`${purpose} 어느 세션으로 보낼까요?${more}`, {
    header: 'Relay',
    options: shown.length >= 2 ? shown : [...shown, '취소'],
  })
  if (answer === '취소') return undefined

  return peers.find(p => p.label === answer)?.address ?? answer.trim()
}

// Shows the full message, asks for a yes, then sends. Never sends without one.
async function confirmAndSend($: Engine, to: string, text: string): Promise<string> {
  $.ui.log(`── ${to} 에게 보낼 내용 ──\n${text}\n──────────`)
  const answer = await $.ui.ask(`위 내용을 "${to}" 세션으로 보낼까요?`, {
    header: 'Relay',
    options: ['보내기', '취소'],
  })
  if (answer !== '보내기') return '전송을 취소했어요.'

  const sent = await $.session.send({ to, text })

  return sent.isDelivered ? `"${to}" 세션으로 보냈어요.` : `보내지 못했어요: ${sent.reason}`
}

const cancelled = () => ({ text: '취소했어요.' })

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'relay',
      description: '열려 있는 다른 세션을 골라 메시지 보내기: /relay <메시지>',
    })
    await $.command.register({
      name: 'handoff',
      description: '이 세션의 작업 요약(한 일·남은 일·관련 파일)을 만들어 다른 세션으로 넘기기',
    })

    return next(e)
  })

  on('command.run', { command: 'relay' }, async ($, e) => {
    const text = e.args.trim()
    if (text === '') {
      const peers = await listPeers($)
      const list = peers.length ? peers.map(p => `  • ${p.label}`).join('\n') : '  (연결할 수 있는 세션이 없어요)'

      return { text: `열려 있는 세션:\n${list}\n\n보내려면: /relay <메시지>` }
    }

    try {
      const to = await pickPeer($, '메시지를')
      if (!to) return { text: '보낼 수 있는 다른 세션이 없거나 취소했어요.' }

      return { text: await confirmAndSend($, to, text) }
    } catch {
      return cancelled()
    }
  })

  on('command.run', { command: 'handoff' }, async ($, e) => {
    $.ui.status('relay: 작업 요약 만드는 중…')
    const extra = e.args.trim()
    const reply = await $.model.fork({
      prompt: extra ? `${HANDOFF_PROMPT}\n\n추가 요청: ${extra}` : HANDOFF_PROMPT,
    })
    $.ui.status(undefined)
    if (!reply.isAnswered) {
      return { text: `요약을 만들지 못했어요 (${reply.reason}). 대화를 한 번 이상 진행한 뒤 다시 시도해 주세요.` }
    }

    try {
      const to = await pickPeer($, '작업 인계를')
      if (!to) return { text: '보낼 수 있는 다른 세션이 없거나 취소했어요.' }

      const cwd = await $.session.cwd()
      const id = await $.session.id()

      return { text: await confirmAndSend($, to, `${reply.text.trim()}\n\n(보낸 세션: ${id}, 작업 폴더: ${cwd})`) }
    } catch {
      return cancelled()
    }
  })

  on('session.receive', async ($, e, next) => {
    const { kind } = e.origin
    if ((kind === 'peer' || kind === 'peer-send-message') && e.agentId === undefined) {
      const line = firstLine(e.text).slice(0, 160)
      $.ui.toast(`📨 다른 세션에서 메시지: ${line}`, { timeoutMs: 8000 })
    }

    return next(e)
  }).catch(($, e, next) => next(e))
}
