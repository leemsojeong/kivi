"""Scaffold the hexagonal + clean + DDD feature layout (seoul/titanic pattern) into a feature folder.

The feature name is the target folder's name (e.g. backend/spokes/abc -> abc).
Every folder gets an __init__.py, and every module file gets a default class
named after the file in PascalCase with an __init__ that only passes.
Existing files are never modified.
"""

from __future__ import annotations

import argparse
import ast
import re
import sys
from pathlib import Path

# Module files created under the target. "{name}" is replaced by the feature name.
FILES: tuple[str, ...] = (
    # Inbound adapters: agent
    "adapter/inbound/agent/{name}_agent_controller.py",
    "adapter/inbound/agent/{name}_agent_presenter.py",
    "adapter/inbound/agent/{name}_intent_keywords.py",
    # Inbound adapters: REST API v1
    "adapter/inbound/api/v1/presenter/{name}_presenter.py",
    "adapter/inbound/api/v1/router/{name}_router.py",
    "adapter/inbound/api/v1/schema/{name}_schema.py",
    "adapter/inbound/api/v1/view_model/{name}_view_model.py",
    # Outbound adapters
    "adapter/outbound/mapper/{name}_mapper.py",
    "adapter/outbound/orm/{name}_orm.py",
    "adapter/outbound/repository/supabase_{name}_repository.py",
    # Domain (DDD)
    "domain/entities/{name}_entity.py",
    # Use cases (clean architecture)
    "use_cases/dtos/{name}_dto.py",
    "use_cases/interactors/{name}_interactor.py",
    "use_cases/ports/{name}_input_port.py",
    "use_cases/ports/{name}_output_port.py",
    "use_cases/ports/{name}_repository_port.py",
)

# Folders created even without module files (filled in later per feature).
EMPTY_DIRS: tuple[str, ...] = (
    "domain/constants",
    "domain/strategies",
    "domain/vos",
)

FEATURE_NAME = re.compile(r"[a-z][a-z0-9_]*")


def is_link(path: Path) -> bool:
    """Symlinks and Windows junctions are refused so writes never escape the project."""
    is_junction = getattr(path, "is_junction", None)
    return path.is_symlink() or bool(is_junction and is_junction())


def project_root() -> Path:
    """Walk up from this script to the folder that contains .git."""
    for candidate in Path(__file__).resolve().parents:
        if (candidate / ".git").exists():
            return candidate
    raise ValueError("Project root (.git) not found; pass --root.")


def resolve_target(root: Path, target: str) -> Path:
    """Accept an existing project-relative feature folder created by the user."""
    candidate = root / target
    if not candidate.is_dir():
        raise ValueError(f"Target folder not found (create it first): {target}")
    resolved = candidate.resolve(strict=True)
    if is_link(candidate) or not resolved.is_relative_to(root):
        raise ValueError(f"Target must be a real folder inside the project: {target}")
    if not FEATURE_NAME.fullmatch(resolved.name):
        raise ValueError(f"Folder name must be snake_case (a-z, 0-9, _): {resolved.name}")
    return resolved


def class_name(module_path: Path) -> str:
    """abc_dto.py -> AbcDto"""
    return "".join(part.capitalize() for part in module_path.stem.split("_") if part)


def class_source(module_path: Path) -> str:
    return f"class {class_name(module_path)}:\n    def __init__(self):\n        pass\n"


def scaffold(target: Path) -> tuple[list[Path], list[Path]]:
    created: list[Path] = []
    skipped: list[Path] = []
    name = target.name

    modules = [target / relative.format(name=name) for relative in FILES]

    # Every folder from the target down to each leaf becomes a package, parents first.
    directories: list[Path] = [target]
    leaves = [module.parent.relative_to(target) for module in modules]
    leaves += [Path(relative) for relative in EMPTY_DIRS]
    for relative in leaves:
        current = target
        for part in relative.parts:
            current = current / part
            if current not in directories:
                directories.append(current)

    plan: dict[Path, str] = {directory / "__init__.py": "" for directory in directories}
    for module in modules:
        plan[module] = class_source(module)

    # Validate everything before touching the filesystem.
    for directory in directories:
        if is_link(directory) or (directory.exists() and not directory.is_dir()):
            raise ValueError(f"Directory conflict: {directory}")
    for path, source in plan.items():
        if is_link(path) or (path.exists() and not path.is_file()):
            raise ValueError(f"File conflict: {path}")
        ast.parse(source, filename=str(path))

    for directory in directories:
        directory.mkdir(exist_ok=True)
    for path, source in plan.items():
        if path.exists():
            skipped.append(path)
            continue
        # Exclusive creation: never truncate an existing file.
        try:
            with path.open("x", encoding="utf-8", newline="\n") as handle:
                handle.write(source)
            created.append(path)
        except FileExistsError:
            if is_link(path) or not path.is_file():
                raise ValueError(f"File conflict: {path}")
            skipped.append(path)
    return created, skipped


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--target", required=True, help="Existing project-relative feature folder, e.g. backend/spokes/abc")
    parser.add_argument("--root", type=Path, help="Explicit project root (optional for standalone testing)")
    args = parser.parse_args()
    try:
        root = (args.root if args.root is not None else project_root()).resolve(strict=True)
        if not root.is_dir():
            raise ValueError("Project root must be a directory.")
        target = resolve_target(root, args.target)
        created, skipped = scaffold(target)
        print(f"Target: {target.relative_to(root).as_posix()}")
        for path in created:
            print(f"CREATED  {path.relative_to(root).as_posix()}")
        for path in skipped:
            print(f"SKIPPED  {path.relative_to(root).as_posix()} (existing file preserved)")
        print(f"Done: {len(created)} created, {len(skipped)} preserved.")
        return 0
    except (ValueError, OSError) as error:
        print(f"ERROR: {error}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
