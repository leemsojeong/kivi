import csv
import logging
from pathlib import Path

logger = logging.getLogger(__name__)

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
TRAIN_CSV = DATA_DIR / "train.csv"


def read_csv(file_name: str) -> list[dict[str, str]]:
    """titanic/data 폴더의 CSV 파일을 행(dict) 목록으로 읽는다."""
    with open(DATA_DIR / file_name, encoding="utf-8") as f:
        rows = list(csv.DictReader(f))
    logger.info("%s 길이: %d", file_name, len(rows))
    return rows


def read_train() -> list[dict[str, str]]:
    """학습 데이터(train.csv)를 읽는다."""
    return read_csv("train.csv")


class ExtractInteractor(ExtractUseCase):

    def __init__(self):
        pass

    def extract_train_data(self):
        with open(TRAIN_CSV, encoding="utf-8") as f:
            train_data = list(csv.DictReader(f))
        logger.info("train_data 길이: %d", len(train_data))
        return train_data

    def get_train_passengers(self):
        return [
            {
                "passenger_id": int(row["PassengerId"]),
                "survived": int(row["Survived"]),
                "pclass": int(row["Pclass"]),
                "name": row["Name"],
                "gender": row["Sex"],
                "age": float(row["Age"]) if row["Age"] else None,
                "sib_sp": int(row["SibSp"]),
                "parch": int(row["Parch"]),
                "ticket": row["Ticket"],
                "fare": float(row["Fare"]),
                "cabin": row["Cabin"] or None,
                "embarked": row["Embarked"] or None,
            }
            for row in self.extract_train_data()
        ]

    def get_survivors(self):
        return [passenger for passenger in self.get_train_passengers() if passenger["survived"] == 1]


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    ExtractService().extract_train_data()
