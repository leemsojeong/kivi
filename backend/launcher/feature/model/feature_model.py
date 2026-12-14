from pydantic import BaseModel


class UploadedFile(BaseModel):
    file_name: str
    size: int


class UploadResult(BaseModel):
    files: list[UploadedFile]
