# Changelog

## [0.8.0] - 2026-12-17
### Added
- 작업 항목 병렬 개발: Claude 와 Codex 가 TODO.md 의 다른 항목을 동시에 만들고, 역할 표의 개발 담당이 main 에 합침
  - `create_handoff` 의 `item`: 넘길 항목 id. handoff 에 브랜치(`codex/<항목>`)와 작업 폴더(`.dev-team/worktrees/codex-<항목>`, git worktree)를 적음
  - 총괄 디렉터·Codex 지침에 항목 넘기기, 작업 폴더에서 만들기, 합치기(사용자 확인 후 `git merge --no-ff`·검사·정리) 절차
  - hook: 작업 폴더 안 파일은 팀원이 쓸 수 있음. 개발이 Codex 담당이어도 Codex 가 넘긴 개발 항목은 개발 팀장이 맡음
  - `/dev-team-status` 와 알림에 항목·브랜치·작업 폴더 표시
- `.dev-team/.gitignore` 에 `worktrees/`

### Changed
- 템플릿: 테스트는 `src/` 에서만 찾고(`vitest/config`), 개발 서버는 `.dev-team/` 을 지켜보지 않음

## [0.7.0] - 2026-12-14
### Changed
- Claude와 Codex의 커밋 절차를 통일하고 QA 기록의 생성·수정 권한을 역할표에 맞췄습니다.

## [0.6.0] - 2026-12-14
### Added
- 게임에서 Claude 세션을 시작하면 설치된 스킬이 Codex의 프로젝트 스킬 목록에 `gamestudio-이름`으로 등록됩니다.

## [0.5.0] - 2026-12-14
### Added
- 게임에서 Claude 세션을 시작하면 Codex 협업 지침과 공유 스킬 경로를 자동 설정합니다.

## [0.4.0] - 2026-12-14
### Added
- Codex 와 협업: Claude 메인 세션과 Codex 메인 세션이 같은 저장소에서 파일로 협업
  - 역할 표(`.dev-team/roles.json`): 그림·그래픽·디자인 / 개발 / QA 를 Claude 와 Codex 중 누가 맡는지. 기본값 그림 Codex, 개발·QA Claude
  - `/dev-team-roles` 명령: 역할 표 보기·바꾸기. `/dev-team-status` 와 조직도 패널에 역할 담당 표시
  - `create_handoff` 도구: 메인 세션이 Codex 에 일을 넘김 (`.dev-team/handoff/claude-NNN.md`)
  - hook: 역할이 Codex 담당이면 아트 디렉터·개발 팀장·QA 팀장 호출을 막고 handoff 로 넘기라고 안내. Codex 가 넘긴 일과 Codex 가 끝낸 일을 다음 메시지 때 메인 세션에 알림
  - `/gamestudio:codex-setup` 스킬: Codex 지침 `AGENTS.md`(`guides/codex.md` + 코딩 규칙)와 역할 표를 만듦. scaffold 가 마지막에 실행
- 역할 표와 handoff 는 git 에서 뺌 (`.dev-team/.gitignore`)

### Changed
- 커밋은 Claude 와 Codex 가 각자: commit-release 가 Codex 몫(넘긴 일의 파일, Codex 가 만든 파일)을 스테이징하지 않음

## [0.3.0] - 2026-11-19
### Breaking
- 진입점 스킬 이름을 new-game에서 next로 바꿈 (`/gamestudio:next`). 새 게임 시작과 진행 중인 게임의 다음 단계 안내를 함께 하는데 이름이 "새 게임"만 뜻해서. `/gamestudio:new-game` 대신 `/gamestudio:next`를 씀

## [0.2.1] - 2026-11-19
### Changed
- new-game이 만드는 진행 체크리스트를 단계 번호순(1~8)으로 바꿈. 배포 설정(7)은 줄 위치와 상관없이 3단계 직후 권장
- 기존 TODO.md의 체크리스트가 번호순이 아니면 new-game이 상태는 그대로 두고 줄 순서만 고침

## [0.2.0] - 2026-11-18
### Breaking
- 플러그인 이름을 gamemanager에서 gamestudio로 바꿈. 스킬·에이전트 이름은 `gamestudio:`로, 요청 도구는 `mcp__gamestudio__route_request`·`mcp__gamestudio__update_request`로 바뀜. 설치했다면 `gamemanager@gamemanager`를 지우고 `gamestudio@gamestudio`로 다시 설치

### Changed
- TODO.md의 예전 `## gamemanager 진행` 섹션도 new-game이 새 이름으로 바꿔 이어서 진행
- 대시보드 이름이 control_room으로 바뀐 것을 README에 반영

## [0.1.0] - 2026-11-18
### Added
- 게임 개발 조직: 총괄 디렉터(메인 세션) → 기획·개발·콘텐츠·QA 팀장 → 팀원 14명, 사용자 전용 Fable 3D 모델러
- 호출 규칙과 역할별 모델 고정, 조직도 패널·상태줄·완료 알림
- 타 팀 요청 기록과 우선순위(P0~P3), 팀별 로드맵·업무 기록·요청함
- 웹게임 개발 흐름 스킬: 장르·콘셉트, 프로토타입, 스택·뼈대(Phaser 4 템플릿), 게임 설정, 단계 계획, 개발 사이클, 배포 설정, 스킨 확장
- 개발 사이클: 작업 명세(무엇·어떻게·왜)와 사전 검토 → 개발 팀 구현 → QA 팀 검증(가벼운 검증 / 전체 검증), 최대 3사이클
- 검증 문제 기록: 반복된 문제를 재발 방지 규칙으로 합치고 ⚠️·🚨로 강조, 프로그래머가 코드를 쓰기 전에 자동으로 안내
- 버전 판단·CHANGELOG·확인 후 커밋, push하면 GitHub Pages 배포 결과 확인
- 대시보드용 세션별 조직 현황 파일(`.dev-team/live/`)
