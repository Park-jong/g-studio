---
name: codex-setup
description: 게임 프로젝트에서 Codex 메인 세션이 Claude 와 함께 일할 수 있게 준비한다. Codex 가 읽는 AGENTS.md(역할 표·주고받는 일·커밋 규칙·코딩 규칙)와 역할 표(.dev-team/roles.json)를 만든다. "Codex 같이 쓰게 해줘", "codex 설정", "/codex-setup" 처럼 요청할 때, scaffold 직후, 또는 플러그인을 업데이트해 Codex 지침을 새로 고칠 때 사용.
---

# codex-setup

Claude 메인 세션과 Codex 메인 세션은 기억을 나누지 않고 **저장소의 파일**로 협업한다. 이 스킬은 Codex 쪽 지침과 공용 파일을 만든다.

| 파일 | 내용 | git |
|---|---|---|
| `AGENTS.md` | Codex 가 저장소를 열면 자동으로 읽는 지침. 이 플러그인의 `guides/codex.md` + `guides/programmer-guide.md` | 커밋 |
| `.dev-team/roles.json` | 역할 표: `art`(그림·그래픽·디자인) / `dev`(개발) / `qa`(QA) 를 `claude` 또는 `codex` 중 누가 맡는지 | 제외 |
| `.dev-team/handoff/` | 서로 넘기는 일. 작업 1건 = 파일 1개 | 제외 |

역할 표와 handoff 는 두 세션이 계속 바꾸는 작업 상태라 git 에서 뺀다 (`.dev-team/.gitignore`). 그래야 양쪽이 같은 파일을 커밋하려다 부딪히지 않는다.

## 절차

1. **위치 확인** — 현재 폴더가 게임 프로젝트(`TODO.md`, `CLAUDE.md` 또는 `.dev-team/` 이 있음)인지 확인한다. 아니면 어느 폴더인지 묻는다.
2. **AGENTS.md** — 이 스킬 폴더 기준 `../../guides/codex.md` 와 `../../guides/programmer-guide.md` 를 읽어 아래 블록을 만든다.

   ```markdown
   <!-- gamestudio:codex start (gamestudio codex-setup 이 만듦. 이 블록은 다시 실행하면 덮어씀) -->
   <guides/codex.md 내용 그대로>

   ## Coding rules (gamestudio programmer guide)
   <guides/programmer-guide.md 내용 그대로>
   <!-- gamestudio:codex end -->
   ```

   - `AGENTS.md` 가 없으면 이 블록으로 만든다.
   - 있고 블록 표시가 있으면 표시 사이만 바꾼다. 블록 밖의 사용자 내용은 건드리지 않는다.
   - 있는데 표시가 없으면 맨 아래에 블록을 덧붙인다.
3. **역할 표** — `.dev-team/roles.json` 이 없으면 기본값으로 만든다: `{ "art": "codex", "dev": "claude", "qa": "claude" }`. 있으면 그대로 둔다.
4. **git 제외** — `.dev-team/.gitignore` 에 `roles.json` 과 `handoff/` 줄이 없으면 추가한다(파일이 없으면 만든다).
5. **Codex 확인** — `codex --version` 으로 명령줄 도구가 있는지 본다. 없어도 진행한다 (Codex 데스크톱 앱으로 이 폴더를 열어도 된다). 명령줄 도구가 있으면 control_room 대시보드의 **Codex** 버튼으로 이 게임의 Codex 세션을 띄울 수 있다.
6. **보고** — 만든·바꾼 파일, 지금 역할 표(`/dev-team-roles`), Codex 를 여는 방법(대시보드의 Codex 버튼 또는 Codex 앱에서 이 폴더 열기)을 알린다. `AGENTS.md` 와 `.dev-team/.gitignore` 는 Claude 가 만든 파일이므로 다음 커밋(`/gamestudio:commit-release`)에 포함하라고 안내한다.

## 금지
- `CLAUDE.md` 는 바꾸지 않는다 (Codex 지침이 CLAUDE.md 를 읽게 되어 있다).
- 역할 표가 이미 있으면 값을 바꾸지 않는다. 바꾸는 것은 사용자가 `/dev-team-roles` 나 대시보드 스위치로 한다.
