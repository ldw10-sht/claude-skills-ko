import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { Context, Note, Running, Tab, Totals } from '../types'

const PANE = 'dashboard'
const NOTES_KEY = 'notes'
const EDIT_TOOLS = new Set(['Edit', 'Write', 'MultiEdit', 'NotebookEdit'])

const context = atom({ plugin: 'dashboard', key: 'context' } as const, null as Context | null)
const totals = atom({ plugin: 'dashboard', key: 'totals' } as const, {
  input: 0,
  output: 0,
  cached: 0,
  requests: 0,
} as Totals)
const running = atom({ plugin: 'dashboard', key: 'running' } as const, [] as Running[])
const files = atom({ plugin: 'dashboard', key: 'files' } as const, [] as string[])
const notes = atom({ plugin: 'dashboard', key: 'notes' } as const, [] as Note[])
const tab = atom({ plugin: 'dashboard', key: 'tab' } as const, 'live' as Tab)

const fmt = (n: number) =>
  n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)}M` : n >= 1_000 ? `${(n / 1_000).toFixed(1)}k` : `${n}`

const bar = (percent: number, width: number) => {
  const filled = Math.round((Math.min(100, Math.max(0, percent)) / 100) * width)
  return '█'.repeat(filled) + '░'.repeat(width - filled)
}

const stamp = (ms: number) => {
  const d = new Date(ms)
  const pad = (n: number) => `${n}`.padStart(2, '0')
  return `${d.getMonth() + 1}/${d.getDate()} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

const shortPath = (path: string, room: number) =>
  path.length <= room ? path : `…${path.slice(path.length - room + 1)}`

// A short hint of what a tool call is working on, from its common arguments.
function detailOf(input: Record<string, unknown>): string {
  for (const key of ['description', 'file_path', 'notebook_path', 'pattern', 'command', 'url', 'query']) {
    const value = input[key]
    if (typeof value === 'string' && value.trim()) return value.split('\n')[0]!.trim()
  }
  return ''
}

async function saveNotes($: EngineInterface, list: Note[]) {
  await update($, notes, () => list)
  await $.store.set(NOTES_KEY, list)
}

async function openPane($: EngineInterface, show?: Tab) {
  if (show) await update($, tab, () => show)
  await $.ui.open({ id: PANE, title: 'Dashboard', focus: true })
}

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({ name: 'dashboard', description: '대시보드 패널 열기/닫기' })
    await $.command.register({ name: 'note', description: '메모 저장: /note <내용> (내용 없이 쓰면 메모 탭 열기)' })

    const kept = await $.store.get(NOTES_KEY)
    await update($, notes, () => (Array.isArray(kept) ? (kept as Note[]) : []))
    const usage = await $.session.usage()
    await update($, context, () => usage.context)

    return next(e)
  })

  on('command.run', { command: 'dashboard' }, async $ => {
    const pane = (await $.ui.panes()).find(p => p.id === PANE)
    if (pane) {
      await $.ui.close({ id: PANE })
      return { text: '대시보드를 닫았어요.' }
    }
    await openPane($)

    return { text: '대시보드를 열었어요. /dashboard 를 한 번 더 입력하면 닫혀요.' }
  }).catch(() => ({ text: '대시보드를 열거나 닫지 못했어요.' }))

  on('command.run', { command: 'note' }, async ($, e) => {
    const text = e.args.trim()
    if (text === '') {
      await openPane($, 'notes')
      return { text: '메모 탭을 열었어요. 저장하려면: /note <내용>' }
    }
    await saveNotes($, [...(await read($, notes)), { text, at: await $.clock.now() }])
    await openPane($, 'notes')

    return { text: `메모를 저장했어요 (${(await read($, notes)).length}개).` }
  })

  on('session.measure', async ($, e, next) => {
    await update($, context, () => e.context)
    return next(e)
  })

  on('turn.step', async function* ($, e, next) {
    const response = yield* next(e)
    const usage = response.usage
    await update($, totals, t => ({
      input: t.input + (usage?.input_tokens ?? 0),
      output: t.output + (usage?.output_tokens ?? 0),
      cached: t.cached + (usage?.cache_read_input_tokens ?? 0) + (usage?.cache_creation_input_tokens ?? 0),
      requests: t.requests + 1,
    }))

    return response
  })

  on('tool.call', async ($, e, next) => {
    const id = e.tool_use_id ?? `${e.tool}-${await $.clock.now()}`
    const input = e as unknown as Record<string, unknown>
    await update($, running, list => [...list, { id, tool: e.tool, detail: detailOf(input) }])
    try {
      const ran = await next(e)
      const path = input.file_path ?? input.notebook_path
      if (EDIT_TOOLS.has(e.tool) && typeof path === 'string' && ran.deny === undefined && !ran.isError) {
        await update($, files, list => [path, ...list.filter(f => f !== path)].slice(0, 5))
      }
      return ran
    } finally {
      await update($, running, list => list.filter(r => r.id !== id))
    }
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'Pane', requestId: PANE }, async ($, e) => {
    const { Box, Text, Button } = $.ui.resolve(e)
    const width = Math.max(20, (e.viewport?.columns ?? 40) - 4)
    const current = await read($, tab)

    const tabs = (
      <Box key="tabs" flexDirection="row">
        <Button key="tab-live" label={current === 'live' ? '[실시간]' : ' 실시간 '} onPress={() => update($, tab, () => 'live')} />
        <Text> </Text>
        <Button key="tab-notes" label={current === 'notes' ? '[내 메모]' : ' 내 메모 '} onPress={() => update($, tab, () => 'notes')} />
      </Box>
    )

    if (current === 'notes') {
      const list = await read($, notes)
      return (
        <Box flexDirection="column">
          {tabs}
          <Text> </Text>
          {list.length === 0 && <Text dimColor>메모가 없어요. /note &lt;내용&gt; 으로 추가하세요.</Text>}
          {[...list].reverse().map((note, i) => {
            const index = list.length - 1 - i
            return (
              <Box key={`note-${note.at}-${index}`} flexDirection="column" marginBottom={1}>
                <Text dimColor>{stamp(note.at)}</Text>
                <Text>{note.text}</Text>
                <Button
                  key={`del-${note.at}-${index}`}
                  label="삭제"
                  onPress={async () => saveNotes($, (await read($, notes)).filter((_, j) => j !== index))}
                />
              </Box>
            )
          })}
        </Box>
      )
    }

    const ctx = await read($, context)
    const t = await read($, totals)
    const now = await read($, running)
    const recent = await read($, files)
    const percent = ctx?.percent ?? 0
    const barColor = percent >= 80 ? 'red' : percent >= 60 ? 'yellow' : 'green'

    return (
      <Box flexDirection="column">
        {tabs}
        <Text> </Text>
        <Text bold>① 컨텍스트</Text>
        <Text color={barColor}>{bar(percent, Math.min(30, width - 6))} {percent}%</Text>
        <Text dimColor>
          {ctx?.tokens === undefined ? '아직 응답 없음' : `${fmt(ctx.tokens)} / ${fmt(ctx.window)} 토큰`}
        </Text>
        <Text> </Text>
        <Text bold>② 이번 세션</Text>
        <Text>요청 {t.requests}회</Text>
        <Text>입력 {fmt(t.input)} · 출력 {fmt(t.output)} · 캐시 {fmt(t.cached)}</Text>
        <Text> </Text>
        <Text bold>③ 실행 중인 도구</Text>
        {now.length === 0 && <Text dimColor>없음</Text>}
        {now.map(r => (
          <Text key={`run-${r.id}`} wrap="truncate-end">
            <Text color="cyan">▶ {r.tool}</Text>
            {r.detail ? <Text dimColor> {r.detail}</Text> : null}
          </Text>
        ))}
        <Text> </Text>
        <Text bold>④ 최근 수정한 파일</Text>
        {recent.length === 0 && <Text dimColor>없음</Text>}
        {recent.map(f => (
          <Text key={`file-${f}`}>{shortPath(f, width)}</Text>
        ))}
      </Box>
    )
  })
}
