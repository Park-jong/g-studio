import type { On } from 'claude-code'
import { expect, test } from 'claude-code/testing'
import type { TestBody } from 'claude-code/testing'

type Engine = Parameters<TestBody>[0]

/** 엔진이 실제 spawn 에서 채우는 고정 값. 테스트에서는 역할·부모·프롬프트만 바꾼다 */
const spawn = ($: Engine, subagentType: string, prompt: string, parentAgentId?: string) =>
  $.agent.spawn({
    tool_use_id: 'toolu_test',
    prompt,
    description: subagentType,
    subagentType: `gamestudio:${subagentType}`,
    provider: { plugin: 'gamestudio', tier: 'user' },
    parentModel: 'sonnet',
    background: true,
    fork: false,
    ...(parentAgentId === undefined ? {} : { parentAgentId }),
  })

/** 사용자가 입력한 것처럼 명령·메시지를 보낸다 (엔진이 채우는 값은 고정) */
const typed = { origin: { kind: 'composer' as const } }
const runCommand = ($: Engine, command: string, args: string) => $.command.run({ ...typed, command, args, presentation: { isFullscreen: false, columns: 80 } })
const submit = ($: Engine, text: string) => $.prompt.submit({ ...typed, text, wait: true })

/** 상대 경로가 절대 경로로 바뀌어 오므로, 기록 파일은 프로젝트 안의 경로 끝부분으로 찾는다 (.dev-team/live/x.json → .dev-team/live/x.json) */
const tail = (path: string) => path.replace(/\\/g, '/').replace(/^.*?\/?((docs|\.dev-team|guides)\/)/, '$1')

/**
 * 엔진 자리: agent.spawn 은 받은 프롬프트를 기록하고 a1, a2 ... 를 돌려준다. Write 는 성공시킨다.
 * 파일 시스템은 메모리이고, guides/programmer-guide.md 는 표시 문자열만 돌려준다.
 */
const engine = (on: On, seed: Record<string, string> = {}) => {
  const prompts: Record<string, string> = {}
  const files = new Map<string, string>(Object.entries(seed))
  let n = 0
  // 폴더는 그 아래 파일이 있으면 있는 것으로 본다
  const under = (dir: string) => [...files.keys()].filter(k => k.startsWith(`${tail(dir)}/`))
  on('fs.exists', (_, e) => ({ value: files.has(tail(e.path)) || under(e.path).length > 0 }))
  on('fs.list', (_, e) => ({
    value: under(e.path).map(k => ({ name: k.slice(tail(e.path).length + 1), kind: 'file' as const, size: files.get(k)!.length, mtimeMs: 0, isLink: false })),
  }))
  // 메시지가 모델에 닿는 자리: 플러그인이 붙인 context 를 그대로 돌려준다
  on('prompt.submit', (_, e) => ({ text: e.text, context: e.context }))
  on('fs.write', (_, e) => {
    files.set(tail(e.path), e.text)
    return { value: undefined }
  })
  on('fs.read', (_, e) => {
    if (tail(e.path) === 'guides/programmer-guide.md') return { value: '## Coding standards (test copy)' }
    const text = files.get(tail(e.path))
    if (text === undefined) throw new Error(`no file: ${e.path}`)
    return { value: text }
  })
  on('agent.spawn', (_, e) => {
    prompts[e.subagentType.replace('gamestudio:', '')] = e.prompt
    return { model: e.model ?? 'sonnet', agentId: `a${++n}` }
  })
  on('tool.call', { tool: 'Write' }, () => ({ result: 'written' }))
  on('ui.status', () => ({ value: undefined }))
  on('ui.toast', () => ({ value: undefined }))
  on('session.id', () => ({ value: 'test-session' }))
  on('clock.now', () => ({ value: Date.parse('2026-11-18T00:00:00Z') }))
  return { prompts, files }
}

test('프로그래머에게는 공통 지침이 붙고, 팀장에게는 붙지 않는다', async ($, on) => {
  const { prompts } = engine(on)

  const lead = await spawn($, 'tech-lead', 'Build the jump.')
  expect(lead.agentId).toBe('a1')
  await spawn($, 'client-programmer', 'Implement jump.', 'a1')

  expect(prompts['tech-lead']).toBe('Build the jump.')
  expect(prompts['client-programmer']).toContain('[Programmer Guide]')
  expect(prompts['client-programmer']).toContain('Coding standards')
  expect(prompts['client-programmer']).not.toContain('[Verification issue log]')
})

test('검증 문제 기록이 있으면 프로그래머에게 읽으라는 안내와 🚨 규칙이 붙는다', async ($, on) => {
  const { prompts } = engine(on, {
    'docs/verification-issues.md':
      '# 검증 문제 기록\n\n## 🚨 반드시 지킬 규칙\n\n### 🚨 V2. 빈 배열 접근 (3회)\n- **예방 규칙: 빈 배열 테스트를 함께 쓴다**\n\n## 문제 기록\n\n(없음)\n',
  })

  await spawn($, 'tech-lead', 'Build.')
  await spawn($, 'engine-engineer', 'Code.', 'a1')

  expect(prompts['engine-engineer']).toContain('[Verification issue log]')
  expect(prompts['engine-engineer']).toContain('빈 배열 테스트를 함께 쓴다')
})

test('팀장은 다른 팀 팀원을 부를 수 없다', async ($, on) => {
  engine(on)

  await spawn($, 'qa-lead', 'Review.')
  const r = await spawn($, 'client-programmer', 'Code it.', 'a1')
  expect(r.deny).toContain('부를 수 있는 agent')
})

test('역할 표: 그림은 기본이 Codex, 개발을 Codex 로 바꾸면 개발 팀장 대신 handoff 로 넘기라고 막는다', async ($, on) => {
  const { files } = engine(on)

  await spawn($, 'content-lead', 'Make art.')
  expect((await spawn($, 'art-director', 'Draw the boss.', 'a1')).deny).toContain('Codex 담당')

  expect((await spawn($, 'tech-lead', 'Build.')).deny).toBe(undefined)
  const r = await runCommand($, 'dev-team-roles', 'dev codex')
  expect(JSON.stringify(r)).toContain('개발 Codex')
  expect(JSON.parse(files.get('.dev-team/roles.json') ?? '{}')).toEqual({ art: 'codex', dev: 'codex', qa: 'claude' })
  const blocked = await spawn($, 'tech-lead', 'Build again.')
  expect(blocked.deny).toContain('create_handoff')

  expect(JSON.stringify(await runCommand($, 'dev-team-roles', 'dev gemini'))).toContain('사용법')
})

test('handoff: 메인 세션만 만들고, 번호가 이어지며, Codex 쪽 소식은 다음 메시지에 붙는다', async ($, on) => {
  const { files } = engine(on)
  const args = { role: 'art', title: '보스 그림', what: '보스 3종', why: 'design.md 4장', done: 'PNG 3장', files: 'assets/boss/' }

  await $.tool.call({ tool: 'mcp__gamestudio__create_handoff', ...args } as never)
  await $.tool.call({ tool: 'mcp__gamestudio__create_handoff', ...args, title: '배경' } as never)
  expect(files.get('.dev-team/handoff/claude-001.md')).toContain('- 받는 쪽: codex')
  expect(files.get('.dev-team/handoff/claude-002.md')).toContain('# claude-002 배경')

  await spawn($, 'tech-lead', 'Build.')
  const byLead = await $.tool.call({ tool: 'mcp__gamestudio__create_handoff', ...args, agentId: 'a1' } as never)
  expect(JSON.stringify(byLead)).toContain('메인 세션')

  // Codex 가 끝낸 일과 Codex 가 넘긴 일
  files.set('.dev-team/handoff/claude-001.md', files.get('.dev-team/handoff/claude-001.md')!.replace('상태: 대기', '상태: 완료'))
  files.set('.dev-team/handoff/codex-001.md', '# codex-001 체력바 연결\n\n- 보낸 쪽: codex\n- 받는 쪽: claude\n- 역할: dev\n- 상태: 대기\n')
  const first = await submit($, '다음은?')
  expect(first.context?.join('\n')).toContain('claude-001')
  expect(first.context?.join('\n')).toContain('codex-001')
  // 한 번 알린 것은 다시 알리지 않는다
  const second = await submit($, '계속')
  expect(second.context ?? []).toEqual([])
})

test('작업 항목 병렬 개발: 브랜치·작업 폴더가 적히고, 작업 폴더 안은 팀원이 쓸 수 있다', async ($, on) => {
  const { files } = engine(on)
  const args = { role: 'dev', title: '웨이브 구성표', what: '2-4 구현', why: 'TODO 2-4', done: '테스트 통과', files: 'src/waves/' }

  await $.tool.call({ tool: 'mcp__gamestudio__create_handoff', ...args, item: '2-4' } as never)
  const md = files.get('.dev-team/handoff/claude-001.md') ?? ''
  expect(md).toContain('- 작업 항목: 2-4')
  expect(md).toContain('- 브랜치: codex/2-4')
  expect(md).toContain('- 작업 폴더: .dev-team/worktrees/codex-2-4')
  // 항목 id 로 경로를 만들므로 이상한 값은 막는다
  expect(JSON.stringify(await $.tool.call({ tool: 'mcp__gamestudio__create_handoff', ...args, item: '../x' } as never))).toContain('item 은')

  // 개발이 Codex 담당이어도, Codex 가 Claude 에게 넘긴 개발 항목이 있으면 개발 팀이 맡는다
  await runCommand($, 'dev-team-roles', 'dev codex')
  expect((await spawn($, 'tech-lead', 'Build.')).deny).toContain('create_handoff')
  files.set('.dev-team/handoff/codex-001.md', '# codex-001 체력바\n\n- 보낸 쪽: codex\n- 받는 쪽: claude\n- 역할: dev (개발)\n- 상태: 대기\n- 작업 항목: 2-5\n')
  expect((await spawn($, 'tech-lead', 'Build 2-5.')).deny).toBe(undefined)
  await spawn($, 'client-programmer', 'Code 2-5.', 'a1')

  const write = (path: string) => $.tool.call({ tool: 'Write', file_path: path, content: 'x', agentId: 'a2' })
  expect(JSON.stringify(await write('C:/game/.dev-team/worktrees/claude-2-5/src/hp.ts'))).not.toContain('gamestudio:')
  expect(JSON.stringify(await write('C:/game/.dev-team/requests.md'))).toContain('자동 생성')
})

test('검증 문제 기록은 현재 QA 담당만 쓴다', async ($, on) => {
  const { files } = engine(on)

  await spawn($, 'qa-lead', 'Verify.')
  await spawn($, 'tech-lead', 'Build.')
  await spawn($, 'client-programmer', 'Code.', 'a2')

  const path = 'C:/game/docs/verification-issues.md'
  const byProgrammer = await $.tool.call({ tool: 'Write', file_path: path, content: 'x', agentId: 'a3' })
  expect(JSON.stringify(byProgrammer)).toContain('QA 팀장만')

  const byQa = await $.tool.call({ tool: 'Write', file_path: path, content: 'x', agentId: 'a1' })
  expect(JSON.stringify(byQa)).toContain('written')
  files.set('.dev-team/roles.json', JSON.stringify({ qa: 'codex' }))
  const switched = await $.tool.call({ tool: 'Write', file_path: path, content: 'x', agentId: 'a1' })
  expect(JSON.stringify(switched)).toContain('Codex QA 담당')
})

test('조직 현황이 .dev-team/live/<세션>.json 에 남는다', async ($, on) => {
  const { files } = engine(on)

  await spawn($, 'design-lead', 'Design levels.')
  await spawn($, 'level-designer', 'Level 1-3.', 'a1')

  const live = JSON.parse(files.get('.dev-team/live/test-session.json') ?? '{}') as {
    ended: boolean
    roles: Record<string, { status: string }>
    teams: { key: string }[]
  }
  expect(live.ended).toBe(false)
  expect(live.roles['level-designer']?.status).toBe('running')
  expect(live.teams.map(t => t.key)).toEqual(['design', 'tech', 'content', 'qa'])
})
