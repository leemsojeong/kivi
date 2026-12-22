---
name: kivi-clean
description: "기능 폴더에 헥사고날+클린+DDD 구조(seoul/titanic 패턴)의 폴더와 기본 클래스 파일을 만든다"
argument-hint: "<기능 폴더 경로> 예: backend/spokes/abc"
disable-model-invocation: true
---

# kivi-clean

사용자가 먼저 만든 기능 폴더 안에, `backend/spokes/workspace/seoul`·`titanic`과 같은 헥사고날+클린+DDD 구조를 만든다.

```
python .claude/skills/kivi-clean/script/scaffold.py --target $ARGUMENTS
```

## 만들어지는 구조 (`abc` 기준)

```text
abc/
├── adapter/                          # 헥사고날: 바깥 세계와 연결
│   ├── inbound/                      # 들어오는 요청
│   │   ├── agent/                    abc_agent_controller.py, abc_agent_presenter.py, abc_intent_keywords.py
│   │   └── api/v1/
│   │       ├── presenter/            abc_presenter.py
│   │       ├── router/               abc_router.py
│   │       ├── schema/               abc_schema.py
│   │       └── view_model/           abc_view_model.py
│   └── outbound/                     # 나가는 요청 (DB 등)
│       ├── mapper/                   abc_mapper.py
│       ├── orm/                      abc_orm.py
│       └── repository/               supabase_abc_repository.py
├── domain/                           # DDD: 업무 규칙
│   ├── constants/
│   ├── entities/                     abc_entity.py
│   ├── strategies/
│   └── vos/
└── use_cases/                        # 클린: 애플리케이션 규칙
    ├── dtos/                         abc_dto.py
    ├── interactors/                  abc_interactor.py
    └── ports/                        abc_input_port.py, abc_output_port.py, abc_repository_port.py
```

- 모든 폴더(기능 폴더 자신 포함)에 `__init__.py`를 만든다.
- 모든 `.py` 파일에는 파일명을 PascalCase로 바꾼 클래스와 기본 생성자를 넣는다.

```python
class AbcDto:
    def __init__(self):
        pass
```

## 필수 규칙 (MUST)

1. **MUST** `$ARGUMENTS`가 비어 있으면 실행하지 말고 경로를 물어본다. 예: `/kivi-clean backend/spokes/abc`
2. **MUST** 기능 폴더는 사용자가 직접 만든다. 폴더가 없으면 스크립트가 실패하며, 에이전트가 대신 만들지 않고 사용자에게 알린다.
3. **MUST** 폴더 이름은 snake_case(a-z, 0-9, _)여야 한다. 아니면 실패를 그대로 알린다.
4. **MUST** 이미 있는 파일은 절대 덮어쓰지 않는다(`SKIPPED`로 표시됨).
5. **MUST** 생성된 뼈대 외의 코드(메서드, import, 라우터 등록 등)는 사용자가 요청할 때만 작성한다. `main.py`에 라우터를 자동으로 등록하지 않는다.
6. **MUST** 끝나면 스크립트 출력을 보고 생성 개수와 보존 개수, 대상 경로를 짧게 보고한다.
