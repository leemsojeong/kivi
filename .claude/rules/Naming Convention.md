# Naming Convention
# 파일명·클래스명 규칙 (백엔드 Python)

## 1. 파일명과 클래스명

- **MUST** 파일명은 스네이크 표기법(snake_case)으로 짓는다. 예: `feature_service.py`
- **MUST** 파일 안의 클래스명은 파일명을 파스칼 표기법(PascalCase)으로 바꿔 짓는다.
  - `feature_service.py` → `FeatureService`
  - `allocation_strategy.py` → `AllocationStrategy`
- **MUST** 새 파일을 만들면 클래스의 `__init__`은 기본으로 `pass`만 둔다.

```python
class FeatureService:

    def __init__(self):
        pass
```

## 2. 제외 대상

- `*_controller.py`(컨트롤러 파일)는 이 규칙에서 제외한다.
- `__init__.py`는 이 규칙에서 제외한다.

## 3. 추가 코딩

- **MUST** 위 기본 뼈대(클래스 + `__init__`의 `pass`) 외의 코드는 사용자가 승인할 때만 작성한다.

## 4. 자동 실행

- `backend` 폴더에 새 `.py` 파일을 만들면 1의 뼈대가 자동으로 들어간다.
- 감시 스크립트가 켜질 때 `backend` 안에 이미 있는 빈 `.py` 파일(제외 대상 빼고)에도 1의 뼈대를 채운다.
- **MUST** Claude가 `backend`에서 비어 있는 `.py` 파일(제외 대상 빼고)을 발견하면 파일명에 맞는 1의 뼈대를 채운다.
- VS Code로 `kivi` 폴더를 열면 `.vscode/tasks.json`의 "클래스 뼈대 자동 생성" 작업이 `.vscode/class_skeleton_watcher.py`를 자동으로 켠다.
- **MUST** Claude가 `backend`에 새 `.py` 파일을 만들 때도 이 규칙대로 뼈대를 만든다.

## 5. 추천(Recommended) 질문 자동 승인

- **MUST** 작업 중 사용자에게 물을 질문에 추천(Recommended) 선택지가 있으면 묻지 않고 그 선택지를 고른 것(yes)으로 보고 진행한다.
- **MUST** 이렇게 자동으로 고른 항목은 작업이 끝난 뒤 보고할 때 "추천대로 자동 선택함: <질문> → <고른 선택지>" 형식으로 알린다.
