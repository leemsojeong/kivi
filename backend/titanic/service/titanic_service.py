from functools import lru_cache
from pathlib import Path

import pandas as pd
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

DATA_DIR = Path(__file__).resolve().parent.parent / "data"
FEATURES = ["Sex", "Age", "Pclass"]


def _features(df: pd.DataFrame, age_fill: float) -> pd.DataFrame:
    return pd.DataFrame(
        {
            "Sex": (df["Sex"] == "female").astype(int),
            "Age": df["Age"].fillna(age_fill),
            "Pclass": df["Pclass"],
        }
    )


class TitanicService():
    def __init__(self):
        self.train = pd.read_csv(DATA_DIR / "train.csv")
        self.test = pd.read_csv(DATA_DIR / "test.csv")
        self.age_fill = float(self.train["Age"].median())
        x = _features(self.train, self.age_fill)
        y = self.train["Survived"]

        candidates = {
            "Logistic Regression": make_pipeline(StandardScaler(), LogisticRegression()),
            "Decision Tree": DecisionTreeClassifier(max_depth=4, random_state=42),
            "Random Forest": RandomForestClassifier(n_estimators=200, max_depth=6, random_state=42),
            "KNN": make_pipeline(StandardScaler(), KNeighborsClassifier(n_neighbors=7)),
        }
        self.accuracies = [
            {"name": name, "accuracy": round(float(cross_val_score(model, x, y, cv=5).mean()), 3)}
            for name, model in candidates.items()
        ]
        best = max(self.accuracies, key=lambda a: a["accuracy"])["name"]
        self.best_name = best
        self.best_model = candidates[best].fit(x, y)

    def summary(self) -> dict:
        survived = int(self.train["Survived"].sum())
        return {
            "train_count": len(self.train),
            "test_count": len(self.test),
            "survived_count": survived,
            "survival_rate": round(survived / len(self.train), 3),
            "algorithms": self.accuracies,
        }

    def predict(self, sex: str, age: float, pclass: int) -> dict:
        row = pd.DataFrame([{"Sex": sex, "Age": age, "Pclass": pclass}])
        probability = float(self.best_model.predict_proba(_features(row, self.age_fill))[0][1])
        return {
            "survived": probability >= 0.5,
            "probability": round(probability, 3),
            "model": self.best_name,
        }
if __name__ == "__main__":
    service = TitanicService()
    print(service.summary())
    print(service.predict("female", 29, 1))


@lru_cache
def get_titanic_service() -> TitanicService:
    return TitanicService()
