import csv
import logging
from pathlib import Path

logger = logging.getLogger(__name__)

TRAIN_CSV = Path(__file__).resolve().parent.parent / "data" / "train.csv"


class TitanicService():

    def __init__(self):
        pass

    def extract_train_data(self):
        with open(TRAIN_CSV, encoding="utf-8") as f:
            train_data = list(csv.DictReader(f))
        logger.info("train_data 길이: %d", len(train_data))
        return train_data


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    TitanicService().extract_train_data()
