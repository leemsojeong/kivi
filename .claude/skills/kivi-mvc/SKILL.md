---
name: kivi-mvc
description: "backend에 titanic 구조(controller/model/service)의 새 기능 모듈을 템플릿으로 만든다"
argument-hint: "<모듈 경로> 예: saju, launcher/saju"
disable-model-invocation: true
---

# kivi-mvc

`backend/titanic`과 같은 controller / model / service 구조의 새 기능 모듈을 `templates/`로 만들고, `backend/main.py`에 라우터를 등록한다.

## 사용법

```
/kivi-mvc saju             → backend/saju/
/kivi-mvc launcher/saju    → backend/launcher/saju/
```

- `<모듈 경로>`: `backend` 기준 상대 경로. 마지막 폴더 이름이 모듈 이름(`name`)이다.
- 인자가 없으면 아무것도 만들지 말고 모듈 경로를 묻는다.

## 만들어지는 파일

```text
backend/<모듈 경로>/
├── controller/
│   └── <name>_controller.py   ← templates/controller/controller.py.tmpl
├── model/
│   ├── __init__.py            ← templates/model/__init__.py.tmpl
│   └── <name>_model.py        ← templates/model/model.py.tmpl
└── service/
    ├── __init__.py            ← templates/service/__init__.py.tmpl
    └── <name>_service.py      ← templates/service/service.py.tmpl
```

## 템플릿 치환값

| 자리표시자 | 값 | 예 (`launcher/saju_calendar`) |
|---|---|---|
| `{{name}}` | 모듈 이름 (snake_case) | `saju_calendar` |
| `{{Name}}` | 모듈 이름 (PascalCase) | `SajuCalendar` |
| `{{url}}` | URL 경로 (`_`를 `-`로) | `saju-calendar` |

## 필수 규칙 (MUST)

### 만들기 전 확인

1. **MUST** `name`은 영어 소문자로 시작하는 snake_case(`^[a-z][a-z0-9_]*$`)여야 한다. 아니면 만들지 말고 올바른 예를 알려 준다.
2. **MUST** `backend/<모듈 경로>`가 이미 있으면 어떤 파일도 덮어쓰지 않고 중단한다. 이미 있는 파일 목록을 알려 준다.
3. **MUST** `backend/main.py`에 같은 `prefix`(`/{{url}}`)를 쓰는 라우터가 이미 있으면 중단하고 알린다.

### 생성

4. **MUST** 파일 내용은 `templates/`의 `.tmpl`을 그대로 복사하고 자리표시자만 치환한다. 템플릿에 없는 엔드포인트, 모델, 로직, `data/` 폴더 등은 추가하지 않는다.
5. **MUST** 모듈 내부 import는 `titanic`처럼 상대 import(`from ..model...`)를 쓴다.
6. **MUST** `backend/main.py`에는 아래 두 줄만 추가한다. 기존 import·`include_router` 줄 바로 아래에 같은 형식으로 넣고, 다른 줄은 건드리지 않는다.

   ```python
   from <모듈 경로를 .으로 연결>.controller.<name>_controller import router as <name>_router
   app.include_router(<name>_router)
   ```

### 아키텍처 규칙 (CLAUDE.md)

7. **MUST** Controller는 요청 수신, Pydantic 입력 검증, Service 호출, HTTP 응답(실패 시 `HTTPException`)만 담당한다.
8. **MUST** 데이터 가공·필드 매핑·비즈니스 로직은 Service에, 요청·응답 구조는 Model(Pydantic)에 둔다.
9. **MUST** API 키와 필드명은 영어 snake_case로 쓴다. 한글은 설명 문구에만 쓴다.

### 검증

10. **MUST** 만든 뒤 `backend` 폴더의 conda `venv`에서 아래를 실행해 import 오류가 없는지 확인한다.

    ```
    python -c "import main"
    ```

11. **MUST** 백엔드 서버가 켜져 있으면 `GET http://127.0.0.1:8080/{{url}}`이 200과 `{"name": "<name>", "status": "ok"}`를 돌려주는지 확인한다. 서버가 꺼져 있으면 서버를 켜지 말고 "확인하지 못함"으로 보고한다.
12. **MUST** 오류가 나면 소스 코드를 임의로 고치지 않는다. 에러 핵심 줄과 원인 추정을 알리고 사용자 결정을 기다린다.

### 결과 보고

13. **MUST** 실제로 만든 파일과 실제로 확인한 결과만 한국어로 짧게 보고한다.

```
✅ <name> 모듈 생성됨
- 위치: backend/<모듈 경로>/
- 파일: controller 1개, model 2개, service 2개
- 라우터: main.py에 등록 (/<url>)
- 확인: import 성공 / GET /<url> 200 (또는 "서버 꺼져 있어 확인하지 못함")
```
