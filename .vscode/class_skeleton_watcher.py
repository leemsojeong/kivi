"""backend 폴더에 새로 만든 빈 .py 파일에 클래스 뼈대를 자동으로 넣는다.

규칙: .claude/rules/Naming Convention.md
- 파일명(snake_case) → 클래스명(PascalCase), __init__ 은 pass
- *_controller.py, __init__.py 는 제외
"""

import re
import sys
import time
from pathlib import Path

SNAKE_CASE_FILE = re.compile(r"^[a-z][a-z0-9_]*\.py$")
POLL_SECONDS = 1.0


def to_pascal_case(stem: str) -> str:
    return "".join(part.capitalize() for part in stem.split("_") if part)


def is_target(path: Path) -> bool:
    name = path.name
    if name == "__init__.py" or name.endswith("_controller.py"):
        return False
    return SNAKE_CASE_FILE.match(name) is not None


def list_py_files(root: Path) -> set[Path]:
    return {path for path in root.rglob("*.py") if "__pycache__" not in path.parts}


def write_skeleton(path: Path) -> None:
    class_name = to_pascal_case(path.stem)
    path.write_text(
        f"class {class_name}:\n    def __init__(self):\n        pass\n",
        encoding="utf-8",
    )
    print(f"클래스 뼈대 생성: {path} → {class_name}", flush=True)


def fill_if_empty(path: Path) -> None:
    try:
        if is_target(path) and path.stat().st_size == 0:
            write_skeleton(path)
    except OSError as error:
        print(f"건너뜀: {path} ({error})", flush=True)


def main() -> None:
    root = Path(sys.argv[1]).resolve() if len(sys.argv) > 1 else Path.cwd()
    known_files = list_py_files(root)
    for path in known_files:
        fill_if_empty(path)
    print(f"감시 시작: {root}", flush=True)

    while True:
        time.sleep(POLL_SECONDS)
        current_files = list_py_files(root)
        for path in current_files - known_files:
            fill_if_empty(path)
        known_files = current_files


if __name__ == "__main__":
    main()
