# AGENTS.md — Project Harness & Karpathy Guidelines

이 문서는 본 저장소(`frontend/` + `backend/`)에서 작업하는 모든 AI 에이전트가 반드시 준수해야 하는 **아키텍처 하네스(데이터 흐름 경계)** 와 **카파시 코딩 원칙(Karpathy Guidelines)** 을 정의합니다.

---

## 1. 아키텍처 불변 규칙 (Data Flow Harness)

**모든 데이터 입출력은 반드시 `Frontend ↔ Backend ↔ Supabase` 경로를 통해서만 흐릅니다.**

```text
[Frontend (Next.js)]
   │  입력 데이터 (fetch -> FastAPI)
   ▼
[Backend (FastAPI + httpx)] ◄──▶ [backend/.env (SUPABASE_URL, SUPABASE_KEY)]
   │  조회/저장 요청 및 응답 수신
   ▼
[Supabase (Auth / DB)]
   │  결과 반환
   ▼
[Backend (FastAPI)]
   │  정제된 JSON 응답 (성공/실패/데이터)
   ▼
[Frontend (Next.js)]
```

### 필수 준수 사항 (MUST)
- **입력 경로 강제**: `frontend/`에서 입력된 모든 사용자 데이터(로그인 정보, 질문, 폼 데이터 등)는 반드시 `backend/` API 엔드포인트로 전송한 뒤, `backend/`가 `httpx` 등을 통해 Supabase에 전달해야 합니다.
- **출력 경로 강제**: Supabase에서 조회하거나 승인한 모든 결과/데이터는 반드시 `backend/`를 거쳐 가공·검증된 응답 형태로 `frontend/`에 전달되어야 합니다.
- **환경변수 격리**: `SUPABASE_URL`, `SUPABASE_KEY` 등 모든 Supabase 접속 정보와 시크릿은 `backend/.env`에만 보관하고 `backend/`에서 `python-dotenv`로 로드합니다.

### 절대 금지 사항 (MUST NOT)
- `frontend/`에서 Supabase URL 또는 API Key를 직접 참조하거나 `NEXT_PUBLIC_SUPABASE_*`, `VITE_SUPABASE_*` 등 환경변수를 생성·노출하지 마세요.
- `frontend/`에 `@supabase/supabase-js` 등 Supabase 클라이언트 SDK를 설치하거나 직접 `fetch("https://*.supabase.co/...")` 호출을 작성하지 마세요.
- 인증·승인 판단 로직을 프론트엔드 상태/조건문에만 의존하여 우회 가능하게 두지 마세요. 승인 여부 판단은 반드시 `backend/`가 Supabase 응답을 확인해 결정합니다.

---

## 2. 카파시 코딩 원칙 (Karpathy Guidelines)

### 2-1. 코딩 전 생각하기 (Think Before Coding)
- 구현 전에 **가정(Assumptions)** 을 명시적으로 드러내세요. 임의로 추측해 구현을 밀어붙이지 마세요.
- 해석이 여러 개일 경우(예: Supabase Auth vs 커스텀 DB 테이블, 테이블명/컬럼명, 승인 조건 컬럼 값, HTTP 상태 코드 처리 등) 임의로 결정하지 말고 먼저 사용자에게 질문하거나 선택지를 제시하세요.
- `backend/.env`가 비어 있거나 스키마 정보가 누락된 경우 즉시 알리고 진행 여부를 확인하세요.

### 2-2. 단순함 우선 (Simplicity First)
- 요청된 문제를 해결하는 **최소한의 코드**만 작성하세요.
- 추측성 기능, 한 번만 쓰이는 추상화 계층, 불필요한 디자인 패턴이나 과도한 설정 옵션을 만들지 마세요.
- 현재 스택(`frontend`: Next.js App Router + TypeScript + shadcn/ui + Tailwind CSS + Zustand, `backend`: FastAPI + `httpx` + `python-dotenv`)을 그대로 활용하고, 단순한 함수와 명확한 입출력 모델(`BaseModel`)을 우선하세요.

### 2-3. 외과적 수정 (Surgical Changes)
- 사용자의 요청과 직접 관련된 파일과 줄만 수정하세요.
- 요청과 무관한 주변 코드 리팩터링, 기존 주석·포맷·스타일 임의 변경(drive-by refactoring)을 하지 마세요.
- 모든 변경 라인은 사용자의 요구사항으로 직접 추적 가능해야 합니다.

### 2-4. 목표 기반 실행 (Goal-Driven Execution)
- 작업을 시작하기 전에 검증 가능한 완료 기준을 먼저 세우세요.
  - 예: *"로그인 추가"* → *"1) 잘못된/미승인 계정 요청 시 백엔드가 실패 응답 반환, 2) 승인된 계정만 성공 반환, 3) 프론트엔드가 백엔드 응답에 따라 화면 전환 또는 에러 표시, 4) `frontend/` 내 직접 Supabase 호출 없음 확인"*
- 여러 단계의 작업은 `구현 → 검증 → 실패 시 수정` 루프로 진행하고, 직접 실행해 확인한 결과만 보고하세요.

---

## 3. 표준 기술 스택 및 개발 규칙

### 3-1. 표준 기술 스택
- Framework: Next.js App Router
- Language: TypeScript
- UI: shadcn/ui
- CSS: Tailwind CSS
- Global State: Zustand
- Icon: Lucide React
- Backend: FastAPI
- Database / Auth: Supabase
- Package Manager: npm
- Linter: ESLint

### 3-2. 기존 코드 리팩터링
- 기존 React/Vite 기반 프론트엔드를 Next.js App Router 기반으로 전환한다.
- 표준 기술 스택과 일치하지 않는 기존 코드는 리팩터링한다.
- 기존 UI 컴포넌트는 shadcn/ui와 Tailwind CSS 기반으로 전환한다.
- 클라이언트 전역 상태는 Zustand로 통합한다.
- 역할이 중복되는 기존 라이브러리는 대체 후 제거한다.
- 기존 서비스의 기능과 비즈니스 로직은 유지한다.
- FastAPI를 통한 Supabase 단일 게이트웨이 구조는 반드시 유지한다.
- 본 리팩터링은 외과적 수정 원칙(2-3)의 승인된 예외로 적용하되, 전환에 필요한 범위만 변경한다.

### 3-3. 의존성 통제
- 표준 기술 스택을 임의로 변경하지 않는다.
- 기존 표준 라이브러리와 컴포넌트를 우선 재사용한다.
- 표준 기술 스택으로 전환하는 데 필요한 의존성 설치 및 제거는 허용한다.
- 그 외 신규 라이브러리 설치 및 버전 변경은 사용자 승인을 받는다.
- shadcn/ui 공식 필수 의존성은 허용한다.
- MUI, Ant Design, Chakra UI, Bootstrap, Redux, Jotai, Recoil, MobX, styled-components 등 표준 기술과 역할이 중복되는 라이브러리의 설치 및 사용을 금지한다.

### 3-4. 코드 품질 통제
- TypeScript strict 모드를 강제한다.
- 명시적 any 및 타입 검사 우회를 금지한다.
- ESLint Error 0, Warning 0을 강제한다.
- eslint-disable, @ts-ignore, @ts-nocheck 사용을 금지한다.
- 미사용 변수 및 import를 제거한다.
- React Hooks 규칙을 엄격하게 준수한다.
- ESLint 검사 대상에서 소스 파일을 임의로 제외하지 않는다.
- 오류 해결을 목적으로 검사 규칙을 완화하거나 비활성화하지 않는다.
- 하네스 및 품질 검증 설정을 사용자 승인 없이 변경하지 않는다.

### 3-5. Next.js 개발 규칙
- Server Component를 우선 사용한다.
- 필요한 경우에만 Client Component를 사용한다.
- 지역 상태는 React 기본 기능으로 관리한다.
- 클라이언트 전역 상태는 Zustand로 관리한다.
- 모든 업무 데이터 및 인증 요청은 FastAPI를 경유한다.
- Next.js 내부에 FastAPI의 비즈니스 로직을 중복 구현하지 않는다.

---

## 4. 작업 완료 전 하네스 검증 체크리스트

코드를 수정한 뒤 완료 보고 전에 반드시 아래 항목을 확인합니다.

1. **경계 검증 (Boundary Check)**
   - `frontend/` 내 코드에 `supabase`, `SUPABASE_`, `.supabase.co` 직접 호출/키 참조가 0건인지 확인합니다.
   - Supabase 호출 코드가 `backend/` 내부에만 존재하는지 확인합니다.
2. **의존성 검증**
   - 미승인 의존성 및 금지 라이브러리(3-3)가 `frontend/package.json`에 없는지 확인합니다.
3. **프론트엔드 품질·빌드 검증**
   - ESLint Error 0, Warning 0인지 확인합니다.
   - TypeScript 타입 검사(`tsc --noEmit`)가 오류 없이 통과하는지 확인합니다.
   - `frontend`에서 Production Build(`npm run build`, `next build`)가 오류 없이 통과하는지 확인합니다.
4. **백엔드 검증**
   - `backend/main.py` 문법/임포트 오류가 없는지 확인합니다.
   - 입력 검증 실패, Supabase 미승인/불일치(로그인 실패), Supabase 승인(로그인 성공), Supabase 연결 오류 등 핵심 분기가 기대한 상태 코드와 JSON 형식을 반환하는지 확인합니다.
5. **회귀 검증**
   - 기존 기능 및 FastAPI API 연동이 리팩터링 전과 동일하게 동작하는지 확인합니다.
6. **완료 판단 및 보고 규칙**
   - 모든 검증을 통과해야 작업 완료로 판단합니다.
   - 검증하지 못한 항목은 사유와 함께 보고합니다.
   - 설정을 수정하여 코드를 통과시키지 않습니다. 코드를 수정하여 설정을 통과시킵니다.
   - 직접 실행하지 않은 테스트나 확인하지 않은 동작을 통과했다고 보고하지 않습니다.
   - 사용자에게 검증용 명령어/코드를 안내할 때는 설명 어미(`-습니다`, `-에서` 등)를 섞지 않고 실행 코드만 제공합니다.

