from pydantic import BaseModel


class ColumnProfile(BaseModel):
    name: str
    data_type: str
    missing_count: int
    unique_count: int
    min_value: float | None
    mean_value: float | None
    max_value: float | None
    outlier_count: int | None


class FileProfile(BaseModel):
    header_rows: list[int]
    row_count: int
    column_count: int
    duplicate_row_count: int
    suspected_total_rows: list[int]
    suspected_memo_rows: list[int]
    columns: list[ColumnProfile]


class UploadedFile(BaseModel):
    file_name: str
    size: int
    profile: FileProfile


class UploadResult(BaseModel):
    files: list[UploadedFile]
