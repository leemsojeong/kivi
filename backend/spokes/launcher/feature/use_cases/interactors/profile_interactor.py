import csv
import io
from pathlib import Path

import pandas as pd

HEADER_SEARCH_ROWS = 20
MAX_EXTRA_HEADER_ROWS = 3
TOTAL_LABELS = {"계", "합계", "총계", "소계", "total"}


class ProfileInteractor:
    """업로드한 표 파일의 헤더를 자동으로 찾고 컬럼별 프로파일을 만든다."""

    def profile(self, file_name: str, content: bytes) -> dict:
        raw = self._read_raw(file_name, content)
        raw = raw.map(self._clean_cell).dropna(how="all").dropna(axis=1, how="all")
        if raw.empty:
            raise ValueError(f"데이터가 없는 파일입니다: {file_name}")

        header_rows = self._find_header_rows(raw)
        column_names = self._column_names(raw.loc[header_rows])
        data = raw.loc[raw.index > header_rows[-1]].copy()
        data.columns = column_names

        total_rows = [index for index, row in data.iterrows() if self._is_total_row(row)]
        memo_rows = [
            index for index, row in data.iterrows()
            if index not in total_rows and len(column_names) >= 3 and row.notna().sum() == 1
        ]
        body = data.drop(index=total_rows + memo_rows)

        return {
            "header_rows": [int(index) + 1 for index in header_rows],
            "row_count": len(data),
            "column_count": len(column_names),
            "duplicate_row_count": int(body.duplicated().sum()),
            "suspected_total_rows": [int(index) + 1 for index in total_rows],
            "suspected_memo_rows": [int(index) + 1 for index in memo_rows],
            "columns": [self._profile_column(name, body[name]) for name in column_names],
        }

    @staticmethod
    def _read_raw(file_name: str, content: bytes) -> pd.DataFrame:
        """헤더 없이 모든 셀을 그대로 읽는다. 행 번호(index)는 원본 파일의 줄 번호 - 1이다."""
        if Path(file_name).suffix.lower() == ".csv":
            for encoding in ("utf-8-sig", "cp949"):
                try:
                    text = content.decode(encoding)
                    break
                except UnicodeDecodeError:
                    continue
            else:
                raise ValueError(f"CSV 인코딩을 읽을 수 없습니다(UTF-8, CP949만 지원): {file_name}")
            rows = list(csv.reader(io.StringIO(text)))
            width = max((len(row) for row in rows), default=0)
            return pd.DataFrame([row + [None] * (width - len(row)) for row in rows], dtype=object)

        try:
            return pd.read_excel(io.BytesIO(content), header=None, sheet_name=0, dtype=object)
        except Exception as error:
            raise ValueError(f"엑셀 파일을 읽을 수 없습니다: {file_name} ({error})") from error

    @staticmethod
    def _clean_cell(value):
        if isinstance(value, str):
            value = value.strip()
            return value or None
        return None if pd.isna(value) else value

    @staticmethod
    def _find_header_rows(raw: pd.DataFrame) -> list:
        """위쪽 행 중 값이 거의 다 채워진 첫 행을 헤더로 본다. 제목 줄은 값이 적어서 건너뛴다.
        헤더 이름이 겹치면(병합된 다단 헤더) 바로 아래의 숫자 없는 행까지 헤더로 합친다."""
        counts = raw.head(HEADER_SEARCH_ROWS).notna().sum(axis=1)
        threshold = max(counts.max() - 1, min(2, counts.max()))
        header_rows = [counts[counts >= threshold].index[0]]

        first = raw.loc[header_rows[0]].dropna().astype(str)
        if first.duplicated().any():
            for index in raw.index[raw.index > header_rows[0]][:MAX_EXTRA_HEADER_ROWS]:
                cells = raw.loc[index].dropna()
                if cells.empty or not all(isinstance(value, str) for value in cells):
                    break
                header_rows.append(index)
        return header_rows

    @staticmethod
    def _column_names(header: pd.DataFrame) -> list[str]:
        names: list[str] = []
        for position, column in enumerate(header.columns, start=1):
            parts: list[str] = []
            for value in header[column]:
                if value is None:
                    continue
                part = str(int(value)) if isinstance(value, float) and value.is_integer() else str(value)
                if not parts or parts[-1] != part:
                    parts.append(part)
            name = "_".join(parts) or f"column_{position}"
            base, suffix = name, 2
            while name in names:
                name, suffix = f"{base}_{suffix}", suffix + 1
            names.append(name)
        return names

    @staticmethod
    def _is_total_row(row: pd.Series) -> bool:
        return any(
            isinstance(value, str) and value.replace(" ", "").lower() in TOTAL_LABELS
            for value in row
        )

    @staticmethod
    def _profile_column(name: str, column: pd.Series) -> dict:
        values = column.dropna()
        numbers = pd.to_numeric(
            values.map(lambda value: value.replace(",", "") if isinstance(value, str) else value),
            errors="coerce",
        )
        is_number = len(values) > 0 and numbers.notna().all()

        profile = {
            "name": name,
            "data_type": "number" if is_number else "text",
            "missing_count": int(column.isna().sum()),
            "unique_count": int(values.astype(str).nunique()),
            "min_value": None,
            "mean_value": None,
            "max_value": None,
            "outlier_count": None,
        }
        if is_number:
            numbers = numbers.astype(float)
            q1, q3 = numbers.quantile(0.25), numbers.quantile(0.75)
            iqr = q3 - q1
            profile.update(
                min_value=float(numbers.min()),
                mean_value=float(numbers.mean()),
                max_value=float(numbers.max()),
                outlier_count=int(((numbers < q1 - 1.5 * iqr) | (numbers > q3 + 1.5 * iqr)).sum()),
            )
        return profile
