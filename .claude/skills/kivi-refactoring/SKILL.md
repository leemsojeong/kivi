---
name: kivi-refactoring
description: "기존 기능 폴더의 파일을 지우지 않고 헥사고날+클린+DDD 구조로 옮기고 이름만 바꾼다"
argument-hint: "<기능 폴더 경로> 예: backend/spokes/workspace/seoul"
disable-model-invocation: true
---

# kivi-refactoring

`$ARGUMENTS` 폴더에 이미 있는 파일을 `/kivi-clean`이 만드는 헥사고날+클린+DDD 구조로 **옮기고 이름만 바꾼다**.
코드의 동작(로직, 값, 응답 형태)은 그대로 둔다.

## 0. 대전제

- **MUST** 기존 파일을 삭제하지 않는다. 옮기거나 이름만 바꾼다.
  - 예외: 파일을 다 옮기고 나서 **빈 `__init__.py`와 `__pycache__`만 남은 옛 폴더**는 코드가 없으므로 폴더째 지운다(3번 10단계).
- **MUST** 코드 내용은 바꾸지 않는다. 고쳐도 되는 것은 아래 세 가지뿐이다.
  1. 옮긴 파일을 가리키는 `import` 경로
  2. 파일명이 바뀌어 맞지 않게 된 클래스명과 그 클래스를 쓰는 곳 (Naming Convention 규칙: 파일명 → PascalCase 클래스명)
  3. 파일 위치가 바뀌어 어긋난 데이터 경로 식 (예: `Path(__file__).resolve().parent.parent / "data"`). 가리키는 데이터 폴더는 바꾸지 않는다.
- **MUST** 파일을 합치거나 나누지 않는다. 한 파일은 통째로 한 곳으로 옮긴다.
- **MUST** 로직 수정, 리팩터링, 포맷 정리, 주석 정리, 버그 수정은 하지 않는다. 발견한 문제는 보고만 한다.
- **MUST** 서버를 켜거나 끄지 않는다(`.claude/rules/back-front.md`).

## 1. 목표 구조 (`/kivi-clean`과 같다. 기능 이름 = 폴더 이름 `{name}`)

```text
{name}/
├── adapter/
│   ├── inbound/
│   │   ├── agent/                 {name}_agent_controller, {name}_agent_presenter, {name}_intent_keywords
│   │   └── api/v1/
│   │       ├── presenter/         {name}_presenter
│   │       ├── router/            {name}_router            ← FastAPI APIRouter
│   │       ├── schema/            {name}_schema            ← API 요청 Pydantic 모델
│   │       └── view_model/        {name}_view_model        ← API 응답 Pydantic 모델
│   └── outbound/
│       ├── mapper/                {name}_mapper
│       ├── orm/                   {name}_orm
│       └── repository/            supabase_{name}_repository, 파일·외부 API 읽기
├── domain/
│   ├── constants/
│   ├── entities/                  {name}_entity
│   ├── strategies/
│   └── vos/
└── use_cases/
    ├── dtos/                      {name}_dto
    ├── interactors/               {name}_interactor
    └── ports/                     {name}_input_port, {name}_output_port, {name}_repository_port
```

## 2. 옮기는 기준 (파일 내용을 읽고 판단한다. 폴더 이름만 보고 정하지 않는다)

| 기존 파일의 역할 | 옮길 곳 | 새 파일명 예 |
|---|---|---|
| `APIRouter`로 엔드포인트를 정의하는 controller | `adapter/inbound/api/v1/router/` | `seoul_controller.py` → `seoul_router.py` |
| API 요청 Pydantic 모델 | `adapter/inbound/api/v1/schema/` | `seoul_model.py` → `seoul_schema.py` |
| API 응답 Pydantic 모델 (router만 씀) | `adapter/inbound/api/v1/view_model/` | `cctv_model.py` → `cctv_view_model.py` |
| API 응답 Pydantic 모델을 service가 직접 만들어 돌려줌 | `use_cases/dtos/` (use_cases가 adapter를 import하지 않게) | `cctv_model.py` → `cctv_dto.py` |
| 핵심 엔티티가 요청·응답 모델과 한 파일에 섞임 | `domain/entities/` (domain이 adapter를 import하지 않게) | 보고에 "섞여 있음"을 적는다 |
| 요청·응답 모델이 한 파일에 섞인 경우 | 나누지 않고 `schema/`로 통째로 | 보고에 "섞여 있음"을 적는다 |
| 파일·DB·외부 API(구글맵 등)를 읽는 코드 | `adapter/outbound/repository/` | `gmap_service.py` → `gmap_repository.py` |
| 원시 데이터 → 도메인 객체 변환만 하는 코드 | `adapter/outbound/mapper/` | `*_mapper.py` |
| 업무 데이터 클래스(프로퍼티 모델 등) | `domain/entities/` | `seoul_model.py` → `seoul_entity.py` |
| 엔티티를 만드는 builder·factory | `domain/entities/` | `allocation_builder.py` (이름 유지 가능) |
| 값 하나를 나타내는 불변 객체 | `domain/vos/` | `*_vo.py` |
| 알고리즘을 갈아 끼우는 strategy | `domain/strategies/` | `*_strategy.py` (이름 유지) |
| 상수 모음 | `domain/constants/` | `*_constants.py` |
| 비즈니스 흐름을 조합하는 service | `use_cases/interactors/` | `cctv_service.py` → `cctv_interactor.py` |
| 요청 하나를 처리하는 handler (command·event handler 등) | `use_cases/interactors/` | `budget_handler.py` (이름 유지) |
| 계층 간 데이터 전달 객체 | `use_cases/dtos/` | `*_dto.py` |
| `ABC` 추상 인터페이스 | `use_cases/ports/` | `*_port.py` |
| 데이터 파일(`data/` 등 `.py`가 아닌 것) | **옮기지 않는다** | 경로 식만 맞춘다 |

### 옛 폴더(`controller/`, `model/`, `service/`, `builder/`, `strategy/`, `handler/` 등)는 비우는 것이 목표다

옛 폴더에 파일이 남으면 10단계에서 폴더를 지울 수 없다. 그래서 옛 폴더 안의 파일은 아래 기준으로 **모두 새 구조로 옮긴다**.

- **뼈대·빈 파일도 옮긴다**: 내용이 `class X: def __init__(self): pass`뿐이거나 0바이트인 파일은 "애매함"이 아니다. 파일명 끝(`_service`, `_model`, `_handler` 등)과 옛 폴더 이름으로 위 표의 자리를 정한다.
  - 예: `service/allocation_service.py` → `use_cases/interactors/allocation_interactor.py`, `handler/*.py` → `use_cases/interactors/`, `model/allocation_result.py` → `domain/entities/`
- **고장 난 파일도 옮긴다**: 문법 오류나 import 오류가 있어도 내용은 고치지 않고 자리만 옮긴다. 옮기기 전과 같은 이유로 실패하는지 9단계에서 확인하고, "고장 난 채로 옮김"으로 보고한다. 클래스 선언 줄(`class XxxService:`)은 2번 규칙대로 이름만 바꿀 수 있다.
- **import할 수 없는 파일명은 고친다**: 점(.)·공백·하이픈이 들어간 이름은 snake_case로 바꾼다. 예: `population.model.py` → `domain/entities/population_model.py`. 0바이트 파일은 내용을 채우지 않고 그대로 옮긴다.
- **같은 이름 충돌**: 옮길 자리에 같은 이름의 파일이 있으면 6단계 규칙대로 멈추고 묻는다.
- 옛 폴더의 파일 중 위 기준으로도 자리를 정할 수 없는 것만 "보류"로 묻는다. 계획표에서 보류 항목마다 **추천 자리**를 함께 적어, 사용자가 승인하면 함께 옮긴다.

### 보류 (옮기지 않음)

- 이미 새 구조 폴더(`adapter/`, `domain/`, `use_cases/`) 안에 있는데 다른 기능에서 복사해 둔 것처럼 보이는 파일(예: seoul 안의 titanic 파일)은 지우거나 옮기지 않고 "보류"로 보고한다.
- 기능 폴더 안에 들어 있는 **다른 기능 폴더**(예: `mail/login/`)는 통째로 보류하고, 따로 `/kivi-refactoring <그 폴더>`로 처리하자고 알린다.
  - 단, 안에 파일이 하나도 없는 폴더(`__pycache__`만 있는 경우 포함)는 기능 폴더가 아니라 **빈 폴더**다. 보류하지 않고 10단계에서 지운다.
- 템플릿 자리표시자(`{{name}}`)가 그대로 남아 있는 등 이 기능의 파일이 아닌 것이 확실한 파일은 보류하고 이유를 적는다.

## 3. 진행 순서

1. **확인**: `$ARGUMENTS`가 비었거나 폴더가 없으면 멈추고 경로를 묻는다.
2. **분석**: 폴더 안의 모든 `.py` 파일을 끝까지 읽고, 폴더 밖에서 이 폴더를 import하는 곳(`main.py` 등)을 Grep으로 찾는다.
3. **기준 결과 저장**: 옮기기 전에 아래를 실행해 scratchpad에 저장한다. 서버는 켜지 않는다.
   - 모든 모듈 import 검사
   - router가 있으면 FastAPI `TestClient`로 **GET 엔드포인트만** 호출한 응답(상태 코드, JSON 또는 바이트 길이)
   - 데이터를 바꾸는 요청(POST 등)은 저장 동작이 없는 계산용이라고 코드로 확인된 경우에만 호출하고, 그 사실을 보고에 적는다.
4. **계획표 작성**: `기존 경로 → 새 경로 / 클래스명 변경 / 고칠 import 수`를 표로 보여 준다. "보류" 항목과 그 이유도 함께 적는다.
5. **승인**: 계획표를 보여 주고 사용자가 승인한 뒤에만 옮긴다.
6. **옮기기**:
   - git이 추적하는 파일은 `git mv`, 추적하지 않는 파일은 `Move-Item`(덮어쓰기 없이)으로 옮긴다.
   - 옮길 자리에 같은 이름의 파일이 이미 있으면 덮어쓰지 않는다. 그 항목만 멈추고 사용자에게 묻는다. 내용이 `class X: def __init__(self): pass`뿐인 뼈대 파일이어도 마찬가지다.
7. **고치기**: 0번에서 허용한 세 가지(import 경로, 클래스명, 데이터 경로 식)만 고친다.
   - 폴더 안끼리는 상대 import(`from ...domain.entities.x import X`)를 쓴다.
   - 폴더 밖(`main.py` 등)의 import는 `spokes.`로 시작한다. 서버(`/kivi-back`)가 `backend` 폴더 안에서 `main:app`으로 켜지므로 `backend.spokes.`는 import되지 않는다. 다른 줄에 `backend.`가 남아 있으면 고치지 말고 보고한다.
   - 기능 폴더 안의 구조 폴더 이름에 오타가 있으면(예: `adapter/imbound`) 계획표에 "폴더 이름 바로잡기"로 넣고, 승인받으면 폴더째 옮긴다. 그래야 8단계에서 같은 역할의 폴더가 둘 생기지 않는다.
8. **빠진 구조 채우기**: 옮긴 뒤에 `python .claude/skills/kivi-clean/script/scaffold.py --target $ARGUMENTS`를 실행해 빠진 폴더, `__init__.py`, 뼈대 파일을 만든다. 이 스크립트는 이미 있는 파일을 건드리지 않는다.
9. **검증**: 3번과 같은 검사를 다시 실행해 기준 결과와 비교한다.
    - 모든 모듈 import 성공 (옮기기 전부터 실패하던 모듈은 같은 이유로 실패하는지만 확인)
    - GET 응답이 기준과 같음(상태 코드와 JSON이 같음, 이미지는 상태 코드·크기)
    - `python -m compileall`로 새 문법 오류 없음
    - 하나라도 다르면 원인을 보고하고, 로직을 고치지 말고 사용자 결정을 기다린다. 10단계로 넘어가지 않는다.
10. **옛 폴더 정리**: 9단계가 통과하면 옮기기 전 구조의 옛 폴더(`controller/`, `model/`, `service/`, `builder/`, `strategy/`, `handler/` 등)를 하나씩 확인한다.
    - 옛 구조 폴더뿐 아니라, 기능 폴더 바로 아래에서 목표 구조(`adapter/`, `domain/`, `use_cases/`)와 `data/`를 뺀 **모든 하위 폴더**(예: 빈 `login/`)도 같은 기준으로 확인한다. `data/`는 비어 있어도 데이터 경로 식이 가리키는 곳이므로 지우지 않는다.
    - 남은 것이 **0바이트(또는 공백·주석뿐인) `__init__.py`와 `__pycache__`뿐이거나, 아무 파일도 없는 빈 폴더**이면 폴더째 지운다. git이 추적하는 `__init__.py`는 `git rm`, 아니면 `Remove-Item -Recurse`.
    - 다른 파일(보류한 파일 등)이 하나라도 남아 있거나 `__init__.py`에 코드가 있으면 지우지 않고 "남은 옛 폴더"로 보고한다.
    - 지우기 전에 Grep으로 그 폴더를 import하는 곳(`from ..controller`, `spokes.<...>.controller` 등)이 없는지 확인한다. 있으면 지우지 않고 보고한다. 참조 검사는 삭제와 **다른 명령**으로 먼저 실행하고, 검사 명령이 오류로 끝나면 지우지 않는다.
    - 지운 뒤 9단계의 import 검사를 한 번 더 실행한다.

## 4. 결과 보고

- 옮긴 파일 표: `기존 → 새 경로`, 클래스명 변경 여부
- 코드에서 고친 줄: import, 클래스명, 데이터 경로 식만 있어야 한다.
- 보류한 파일과 이유
- 지운 옛 폴더 목록, 그리고 파일이 남아 있어서 지우지 않은 옛 폴더 목록(남은 파일 이름 포함)
- 검증 결과: 실제로 실행한 것만 적는다. 실행하지 못한 항목은 "확인하지 못함"과 이유를 적는다.
- 커밋은 사용자가 요청할 때만 한다.
