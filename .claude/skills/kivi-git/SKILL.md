---
name: kivi-git
description: "깃허브에 푸시하는 명령어"
disable-model-invocation: true
---

```
git add . 
git commit -m "$message"
git push
```

## 필수 규칙 (MUST)
- $message 는 반드시 사용자가 입력한 커밋 메세지로 대체되어야 합니다.
---
name: git-push
description: 커밋 메시지를 자동 생성하고 GitHub에 업로드한다.
disable-model-invocation: true
---

# git-push: 커밋 메시지 자동 생성 후 GitHub 업로드

## 실행 순서

```bash
git status                 # 1. 현재 브랜치와 스테이징 상태 확인
git diff --cached --stat   # 2. 스테이징된 파일 목록 확인
git diff --cached          # 3. 스테이징된 변경 내용 확인 (메시지 생성 근거)
git commit -m "$message"   # 4. 자동 생성한 메시지로 커밋
git push                   # 5. GitHub에 업로드
```

## 필수 규칙 (MUST)

1. **MUST** `$message`를 글자 그대로 커밋하지 않는다. `$message`는 항상 아래 "메시지 자동 생성 규칙"에 따라 Claude가 만든 문장으로 바꿔 넣는다.
2. **MUST** 메시지는 실행할 때마다 `git diff --cached` 결과를 새로 읽고 만든다. 이전 커밋 메시지나 예시 문장을 재사용하지 않는다. 변경 내용이 다르면 메시지도 반드시 달라진다.
3. **MUST** 이 스킬은 이미 스테이징된(`git add` 된) 변경만 커밋한다. 스테이징된 변경이 없으면 `git add`를 임의로 실행하지 말고, 커밋·푸시 없이 "스테이징된 변경사항 없음"이라고 알린 뒤 `git add` 여부를 사용자에게 묻는다.
4. **MUST** 커밋 전에 `git status`로 저장소 여부와 현재 브랜치를 확인한다. git 저장소가 아니면 즉시 중단하고 알린다.
5. **MUST** 비밀정보가 스테이징되어 있으면 커밋 전에 멈추고 사용자에게 확인받는다. 대상: `.env`, `.env.*`, `*.pem`, `*.key`, `credentials*.json`, AWS 액세스 키(`AKIA`로 시작하는 문자열), DB 비밀번호가 들어간 설정 파일. 해당 파일은 `git reset <파일>`로 제외하고 `.gitignore` 추가를 제안한다.
6. **MUST** `git push --force`, `git reset --hard`, `git rebase`는 사용자가 직접 요청하지 않는 한 절대 실행하지 않는다.
7. **MUST** 푸시가 실패하면(원격에 새 커밋이 있음, 인증 오류 등) 임의로 해결하지 말고, 에러 내용과 해결 방법(`git pull --rebase` 등)을 설명한 뒤 사용자 결정을 기다린다.
8. **MUST** 끝나면 커밋 메시지, 커밋 해시, 푸시한 브랜치를 한 번에 보고한다.

## 메시지 자동 생성 규칙

### 형식

```
<type>(<scope>): <요약>

- 세부 변경 1
- 세부 변경 2
```

- 요약은 **한국어**, 50자 이내, 마침표 없이 "~추가", "~수정"처럼 끝낸다.
- 변경 파일이 1~2개이고 단순하면 본문(- 목록)은 생략한다.
- 변경 파일이 3개 이상이거나 여러 종류의 작업이 섞이면 본문에 핵심 변경을 최대 5줄로 적는다.

### type 고르기 (diff 내용 기준)

| type | 언제 |
|---|---|
| feat | 새 기능, 새 화면, 새 API 엔드포인트 |
| fix | 버그 수정, 에러 해결 |
| refactor | 동작은 같고 구조만 변경 (클린아키텍처/DDD 계층 이동 포함) |
| style | 디자인·CSS·포맷만 변경 |
| docs | README, 주석, 문서 |
| test | 테스트 코드 |
| chore | 패키지 설치, 설정 파일, 빌드 |
| db | PostgreSQL 스키마·마이그레이션 |
| infra | AWS, 배포, Docker 설정 |

여러 type이 섞이면 가장 비중이 큰 것을 고른다.

### scope 고르기 (바뀐 폴더 기준)

- Next.js 프론트 → `front`
- FastAPI 백엔드 → `back`
- Flutter 앱 → `app`
- AWS/AI 관련 → `ai`
- DB 마이그레이션 → `db`
- 여러 영역에 걸치면 scope를 생략한다.

### 예시 (형식 참고용, 그대로 복사 금지)

```
feat(back): 환자 예약 조회 API 추가
```

```
refactor(front): 리모컨 사이드바를 컴포넌트로 분리

- Sidebar.tsx 신규 생성
- main.tsx에서 사이드바 코드 제거
- SNS 링크 목록을 상수로 이동
```

### 여러 줄 메시지 커밋 방법

본문이 있을 때는 줄바꿈이 깨지지 않도록 heredoc을 쓴다.

```bash
git commit -F - <<'EOF'
refactor(front): 리모컨 사이드바를 컴포넌트로 분리

- Sidebar.tsx 신규 생성
- main.tsx에서 사이드바 코드 제거
EOF
```