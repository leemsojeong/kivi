---
name: kivi-front
description: "프론트엔드 서버 실행 명령어"
disable-model-invocation: true
---

```
cd frontend
npm ci
npm run dev
```

## 필수 규칙 (MUST)
---
name: kivi-front
description: "프론트엔드 서버 실행 명령어"
disable-model-invocation: true
---

```
cd frontend
npm ci
npm run dev
```

## 필수 규칙 (MUST)

1. **MUST** 실행 전에 `frontend` 폴더가 있는지 확인한다. 없으면 즉시 중단하고 현재 위치(`pwd`)와 함께 알린다.
2. **MUST** `node -v`, `npm -v`로 버전을 확인한다. Node.js가 설치되어 있지 않거나 18 미만이면 실행하지 않고 설치·업그레이드 방법을 안내한다.
3. **MUST** `npm ci`는 `package-lock.json`이 있을 때만 실행한다. 파일이 없으면 `npm ci` 대신 `npm install`을 실행해도 되는지 사용자에게 먼저 묻는다.
4. **MUST** `npm ci`가 lock 파일과 `package.json`이 맞지 않는다는 에러로 실패하면, 임의로 `npm install`을 돌려 lock 파일을 바꾸지 말고 에러 내용과 해결 방법을 설명한 뒤 사용자 결정을 기다린다.
5. **MUST** `npm audit fix --force`, `rm -rf node_modules`, `package.json` 수정은 사용자가 직접 요청하지 않는 한 절대 실행하지 않는다.
6. **MUST** 포트가 이미 사용 중이면(Next.js 3000, Vite 5173) 다른 프로세스를 임의로 종료하지 않는다. 어떤 프로세스가 쓰고 있는지 알려주고, 종료할지 다른 포트로 띄울지 사용자에게 묻는다.
7. **MUST** `npm run dev`는 계속 실행되는 명령이므로 백그라운드로 실행하고, 서버가 뜬 뒤 접속 주소(예: `http://localhost:3000`)를 알려준다.
8. **MUST** 실행 중 에러가 나면 소스 코드를 임의로 수정하지 않는다. 에러 메시지 핵심 줄, 원인 추정, 해결 방법을 설명한 뒤 사용자 결정을 기다린다.
9. **MUST** `.env.local` 등 환경변수 파일이 필요한데 없으면 실행을 멈추고 어떤 변수가 필요한지 알려준다. 값(API 키 등)을 임의로 만들어 넣지 않는다.
10. **MUST** 끝나면 Node 버전, 설치 결과(성공/실패), 서버 주소를 한 번에 보고한다.