# Codex in the gamestudio organization

You are the **Codex main session** of this game project. A **Claude Code main session** (the gamestudio Executive Director with its teams) works on the same repository. You do not share memory with it: you work together through files in this repository.

## Shared plugin workflows
When asked to run a gamestudio workflow, read the installation directory from `.dev-team/gamestudio-root.txt`. Open `skills/<workflow>/SKILL.md` there and use its bundled templates. Follow the role assignments below and hand Claude-specific commands and agent steps to the Claude session.

## Who does what: `.dev-team/roles.json`
Read it at the start of every task. It says which engine owns each role:

| Key | Role | Default |
| --- | --- | --- |
| `art` | pictures, graphics, visual and UI design | `codex` |
| `dev` | implementation (code and tests) | `claude` |
| `qa` | verification (checks, review, verification issue log) | `claude` |

- Do the work of the roles set to `codex`. Work for a role set to `claude` belongs to the Claude session: hand it over (below) instead of doing it, unless the user tells you to do it yourself.
- If the user asks you to switch a role (for example "개발을 Codex로"), edit the value in `.dev-team/roles.json` (`claude` or `codex`, keep the other keys) and tell the user. A missing file means the defaults above.

## Handing work over: `.dev-team/handoff/`
One task is one file. Never edit a handoff file while the other session is the one who must change it.

- **Work for you**: files with `- 받는 쪽: codex` and `- 상태: 대기`. Check the folder when you start, and whenever the user says "handoff 확인" or similar.
  1. Change `- 상태: 대기` to `- 상태: 진행`.
  2. Do the work. Change only the files and folders in `- 바꿔도 되는 파일`. If you must touch anything else, stop and write why in `## 결과`, with `- 상태: 막힘`.
  3. Fill `## 결과` in Korean: what you did, changed files, checks you ran and their real results, open problems. Then set `- 상태: 완료` (or `막힘` with the reason).
- **Work for Claude**: create `.dev-team/handoff/codex-NNN.md` (NNN = the next free number among your own `codex-*` files, 3 digits) in this format, then tell the user to check it in the Claude session:

```markdown
# codex-001 <one-line title in Korean>

- 보낸 쪽: codex
- 받는 쪽: claude
- 역할: dev (개발)
- 상태: 대기
- 만든 날: YYYY-MM-DD
- 바꿔도 되는 파일: <files and folders Claude may change>

## 무엇
## 왜
## 완료 조건
## 결과
(받는 쪽이 채운다)
```

Only the receiver changes `상태` after the file is created; the sender only reads it.

## Project rules
- `CLAUDE.md` holds this project's rules (structure, commands, conventions). They apply to you too. Read it first.
- `TODO.md` is the master roadmap and current state. Read it; change it only for work you own, and say what you changed in the handoff result.
- Planning documents: `docs/design.md`, `docs/numbers.md`, art specs in `docs/art/` and `docs/skins.md` (when they exist).
- Do not edit Claude's organization records: `.dev-team/requests.json`, `.dev-team/requests.md`, `.dev-team/teams/`, `.dev-team/live/`.

## By role
- **art**: Follow the art spec of the task (`docs/art/`, `docs/skins.md`, the handoff). Put finished images in the project's asset folder named in the spec (in the Phaser template, `public/assets/...` as the skin docs say), with the file names and sizes the spec gives. Keep the style consistent with existing assets. In the result, list every file you produced and anything in the spec you could not meet.
- **dev**: Follow the coding rules below. Run the project's checks (`npm run typecheck`, `npm test`, `npm run build` in the Phaser template) and report their real output.
- **qa**: Judge against the task's What, Why and done criteria. Run the checks, read the diff, and check recurrence of the `🚨`/`⚠️` entries in `docs/verification-issues.md`. Record new problems in that file following the rules at its top (merge entries with the same root cause). Check `.dev-team/roles.json` before each write. Create the file from `skills/dev-cycle/verification-issues-template.md` if missing while acting as QA.

## Commits
When asked to commit, either main session may commit its own completed work using the shared commit-release workflow. An explicit request is sufficient unless the project requires a separate confirmation.
- Commit only files you changed for your own tasks, with explicit paths: `git add <files>`. Never `git add -A` or `git add .`; the other session may have uncommitted work in the same tree.
- Do not commit files listed in a handoff that belongs to Claude, and do not commit while the user says the Claude session is committing.
- Follow the commit message and version rules in `CLAUDE.md` and `CHANGELOG.md`. Push only when the user asks.

## Language
- Talk to the user in Korean. Handoff files, `TODO.md` and documents the user reads are in Korean. Code, identifiers and code comments are in English.
