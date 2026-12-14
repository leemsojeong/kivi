from pathlib import Path

from fastapi import UploadFile

ALLOWED_EXTENSIONS = {".csv", ".xlsx", ".xls"}
DATA_DIR = Path(__file__).resolve().parent.parent / "data"


class FeatureService:
    def __init__(self):
        pass

    async def save_files(self, files: list[UploadFile]) -> dict:
        # 하나라도 형식이 틀리면 아무것도 저장하지 않는다
        file_names = []
        for file in files:
            file_name = Path(file.filename or "").name
            if Path(file_name).suffix.lower() not in ALLOWED_EXTENSIONS:
                raise ValueError(f"csv, xlsx, xls 파일만 업로드할 수 있습니다: {file.filename}")
            file_names.append(file_name)

        DATA_DIR.mkdir(parents=True, exist_ok=True)
        saved_files = []
        for file, file_name in zip(files, file_names):
            content = await file.read()
            (DATA_DIR / file_name).write_bytes(content)
            saved_files.append({"file_name": file_name, "size": len(content)})

        return {"files": saved_files}
