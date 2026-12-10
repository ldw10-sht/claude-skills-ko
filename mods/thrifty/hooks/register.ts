import type { EngineInterface, Register } from 'claude-code'

const CHEAP = 'haiku'
const ENABLED_KEY = 'enabled'
const STATS_KEY = 'stats'
const SHORT_PROMPT = 1500

type Route = { at: number; what: string; model: string }
type Stats = { date: string; cheap: number; kept: number; recent: Route[] }

// Work that needs the original model: planning, writing code, debugging.
const HEAVY =
  /\b(plan|design|architect|implement|write|refactor|fix|debug|diagnos|review|migrat|build|test|optimi[sz]e|edit|modify|create)\w*|계획|설계|구현|작성|수정|고쳐|고치|리팩|디버그|디버깅|버그|원인|리뷰|검토|마이그|테스트|최적화|만들/i
// The part of HEAVY a read-only search agent can still be asked to do.
const DEEP = /\b(plan|design|architect|debug|diagnos|root\s?cause)\w*|계획|설계|디버그|디버깅|원인/i
// Lookups the cheap model handles: finding, listing, reading, short summaries.
const LIGHT =
  /\b(search|find|locate|grep|glob|list|where|which|look\s?up|read|summari[sz]e|count|show)\w*|검색|찾|목록|나열|어디|어떤 파일|읽어|요약|개수|보여/i

function classify(e: { subagentType: string; description: string; prompt: string }): 'cheap' | 'keep' {
  const text = `${e.description}\n${e.prompt}`
  const isShort = e.prompt.length <= SHORT_PROMPT
  if (e.subagentType === 'Plan') return 'keep'
  if (e.subagentType === 'Explore') return isShort && !DEEP.test(text) ? 'cheap' : 'keep'

  return isShort && LIGHT.test(text) && !HEAVY.test(text) ? 'cheap' : 'keep'
}

const today = (ms: number) => {
  const d = new Date(ms)
  return `${d.getFullYear()}-${`${d.getMonth() + 1}`.padStart(2, '0')}-${`${d.getDate()}`.padStart(2, '0')}`
}

async function isEnabled($: EngineInterface) {
  return (await $.store.get(ENABLED_KEY)) !== false
}

async function loadStats($: EngineInterface): Promise<Stats> {
  const date = today(await $.clock.now())
  const kept = (await $.store.get(STATS_KEY)) as Stats | undefined
  return kept?.date === date ? kept : { date, cheap: 0, kept: 0, recent: [] }
}

async function record($: EngineInterface, what: string, model: string, isCheap: boolean) {
  const stats = await loadStats($)
  await $.store.set(STATS_KEY, {
    ...stats,
    cheap: stats.cheap + (isCheap ? 1 : 0),
    kept: stats.kept + (isCheap ? 0 : 1),
    recent: [{ at: await $.clock.now(), what, model }, ...stats.recent].slice(0, 10),
  })
}

const clip = (text: string, room: number) => (text.length <= room ? text : `${text.slice(0, room - 1)}…`)

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    await $.command.register({
      name: 'thrifty',
      description: '쉬운 서브에이전트 요청을 haiku로: /thrifty on | off | stats',
    })

    return next(e)
  })

  on('command.run', { command: 'thrifty' }, async ($, e) => {
    const arg = e.args.trim().toLowerCase()

    if (arg === 'on' || arg === 'off') {
      await $.store.set(ENABLED_KEY, arg === 'on')
      $.ui.status(arg === 'on' ? 'thrifty: 켜짐' : undefined)
      return { text: arg === 'on' ? 'thrifty를 켰어요. 단순한 서브에이전트 요청은 haiku로 보내요.' : 'thrifty를 껐어요. 모든 요청이 원래 모델로 가요.' }
    }

    if (arg === 'stats') {
      const stats = await loadStats($)
      const total = stats.cheap + stats.kept
      const lines = stats.recent.map(r => {
        const d = new Date(r.at)
        const time = `${`${d.getHours()}`.padStart(2, '0')}:${`${d.getMinutes()}`.padStart(2, '0')}`
        return `  ${time}  ${r.model === CHEAP ? 'haiku   ' : '원래 모델'}  ${clip(r.what, 60)}`
      })
      return {
        text: [
          `오늘(${stats.date}) haiku로 넘긴 요청: ${stats.cheap}개 / 전체 서브에이전트 ${total}개`,
          `상태: ${(await isEnabled($)) ? '켜짐' : '꺼짐'}`,
          ...(lines.length ? ['', '최근:', ...lines] : []),
        ].join('\n'),
      }
    }

    return { text: `상태: ${(await isEnabled($)) ? '켜짐' : '꺼짐'}\n사용법: /thrifty on | off | stats` }
  })

  on('agent.spawn', async ($, e, next) => {
    // A fork always inherits, a teammate is its own session, and a model the
    // caller named on purpose stands.
    if (e.fork || e.isTeammate || e.model !== undefined || !(await isEnabled($))) return next(e)

    const what = e.description || e.subagentType
    if (classify(e) === 'cheap') {
      $.ui.status(`thrifty: "${clip(what, 30)}" → haiku`)
      const spawned = await next({ ...e, model: CHEAP })
      await record($, what, CHEAP, true)
      return spawned
    }

    $.ui.status(`thrifty: "${clip(what, 30)}" → ${e.parentModel} (원래 모델)`)
    const spawned = await next(e)
    await record($, what, e.parentModel, false)
    return spawned
  }).catch(($, e, next) => next(e))
}
