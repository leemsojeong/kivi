import csv
import logging
from functools import lru_cache
from pathlib import Path

import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

logger = logging.getLogger(__name__)

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
TRAIN_CSV = DATA_DIR / "train.csv"
TEST_CSV = DATA_DIR / "test.csv"


def _features(df: pd.DataFrame, age_median: float) -> pd.DataFrame:
    """성별, 나이, 객실 등급을 모델 입력으로 변환한다."""
    return pd.DataFrame({
        "sex": (df["Sex"] == "female").astype(int),
        "age": df["Age"].fillna(age_median),
        "pclass": df["Pclass"],
    })


@lru_cache(maxsize=1)
def _train_models():
    """4개 알고리즘을 5-fold 교차검증하고, 가장 정확한 모델을 전체 학습 데이터로 학습한다."""
    train = pd.read_csv(TRAIN_CSV)
    age_median = float(train["Age"].median())
    x = _features(train, age_median)
    y = train["Survived"]

    algorithms = {
        "Logistic Regression": make_pipeline(StandardScaler(), LogisticRegression()),
        "Decision Tree": DecisionTreeClassifier(max_depth=5, random_state=42),
        "Random Forest": RandomForestClassifier(n_estimators=100, max_depth=5, random_state=42),
        "KNN": make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=7)),
    }
    scores = [
        {"name": name, "accuracy": float(cross_val_score(model, x, y, cv=5).mean())}
        for name, model in algorithms.items()
    ]
    scores.sort(key=lambda score: score["accuracy"], reverse=True)

    best_name = scores[0]["name"]
    best_model = algorithms[best_name].fit(x, y)
    logger.info("타이타닉 모델 학습 완료: 최고 모델 %s", best_name)
    return scores, best_name, best_model, age_median


class TitanicService():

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

    def get_counts(self):
        train = pd.read_csv(TRAIN_CSV)
        test = pd.read_csv(TEST_CSV)
        survived_count = int(train["Survived"].sum())
        return {
            "train_count": len(train),
            "test_count": len(test),
            "survived_count": survived_count,
            "survival_rate": survived_count / len(train),
        }

    def get_summary(self):
        scores, _, _, _ = _train_models()
        return {**self.get_counts(), "algorithms": scores}

    def predict(self, sex: str, age: float, pclass: int):
        _, best_name, best_model, age_median = _train_models()
        passenger = pd.DataFrame([{"Sex": sex, "Age": age, "Pclass": pclass}])
        probability = float(best_model.predict_proba(_features(passenger, age_median))[0][1])
        return {
            "survived": probability >= 0.5,
            "probability": probability,
            "model": best_name,
        }


if __name__ == "__main__":
    logging.basicConfig(level=logging.INFO)
    TitanicService().extract_train_data()
