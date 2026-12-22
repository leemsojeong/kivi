from pathlib import Path
import csv
import json
import logging
from functools import lru_cache

import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.model_selection import cross_val_score
from sklearn.neighbors import KNeighborsClassifier
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.tree import DecisionTreeClassifier

from ...domain.entities.titanic_model import TitanicModel
from .extract_service import DATA_DIR, TRAIN_CSV, read_train, read_csv

from ...domain.strategies.learning_strategy import LearningStrategy
from ...domain.strategies.decision_tree_strategy import DecisionTreeStrategy
from ...domain.strategies.random_forest_strategy import RandomForestStrategy
from ...domain.strategies.logistic_regression_strategy import LogisticRegressionStrategy
from ...domain.strategies.naive_bayes_strategy import NaiveBayesStrategy
from ...domain.strategies.svm_strategy import SVMStrategy
from ...domain.strategies.xgboost_strategy import XGBoostStrategy

logger = logging.getLogger(__name__)

TEST_CSV = DATA_DIR / "test.csv"

# 피처별 한글 이름과 척도(명목/순서/비율). 타깃(Survived)은 피처가 아니므로 제외한다.
FEATURE_META = {
    "PassengerId": ("승객 번호", "명목"),
    "Pclass": ("객실 등급", "순서"),
    "Name": ("이름", "명목"),
    "Sex": ("성별", "명목"),
    "Age": ("나이", "비율"),
    "SibSp": ("형제·배우자 수", "비율"),
    "Parch": ("부모·자녀 수", "비율"),
    "Ticket": ("티켓 번호", "명목"),
    "Fare": ("요금", "비율"),
    "Cabin": ("객실 번호", "명목"),
    "Embarked": ("탑승 항구", "명목"),
}


def _features(df: pd.DataFrame, age_median: float) -> pd.DataFrame:
    """성별, 나이, 객실 등급을 예측 모델 입력으로 변환한다."""
    return pd.DataFrame({
        "sex": (df["Sex"] == "female").astype(int),
        "age": df["Age"].fillna(age_median),
        "pclass": df["Pclass"],
    })


@lru_cache(maxsize=1)
def _train_prediction_model():
    """한 승객 예측용: 4개 알고리즘을 5-fold 교차검증하고, 가장 정확한 모델을 전체 학습 데이터로 학습한다."""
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
    logger.info("타이타닉 예측 모델 학습 완료: 최고 모델 %s", best_name)
    return best_name, best_model, age_median


@lru_cache(maxsize=1)
def _strategy_scores() -> tuple[tuple[str, float], ...]:
    """전략 6개의 5-fold 정확도를 한 번만 계산해 높은 순으로 반환한다."""
    service = TitanicService()
    service.preprocess()
    scores = service.learning()
    return tuple(sorted(scores.items(), key=lambda item: item[1], reverse=True))


class TitanicService:
    """Context: organizes the workflow and delegates algorithms to strategies."""

    FEATURE_COLUMNS = [
        "Pclass", "Gender", "Title", "AgeGroup", "FareBand", "Embarked",
    ]

    def __init__(self):
        self.train: pd.DataFrame | None = None
        self.label: pd.Series | None = None
        self.test: pd.DataFrame | None = None
        self.test_ids: list[int] = []

        self.strategy: LearningStrategy | None = None
        self.estimator = None
        self.predictions: list[int] | None = None

        self.strategies = [
            DecisionTreeStrategy(),
            RandomForestStrategy(),
            LogisticRegressionStrategy(),
            NaiveBayesStrategy(),
            SVMStrategy(),
            XGBoostStrategy(),
        ]

    @staticmethod
    def encode_row(row: dict[str, str]) -> dict[str, int]:
        return TitanicModel.from_row(row).to_features()

    def preprocess(self) -> None:
        """Load CSV files and encode each passenger."""
        train_rows = read_train()
        test_rows = read_csv("test.csv")

        train = pd.DataFrame(
            [self.encode_row(row) for row in train_rows],
            columns=self.FEATURE_COLUMNS,
        )
        test = pd.DataFrame(
            [self.encode_row(row) for row in test_rows],
            columns=self.FEATURE_COLUMNS,
        )
        label = pd.Series(
            [int(row["Survived"]) for row in train_rows],
            name="Survived",
        )
        test_ids = [int(row["PassengerId"]) for row in test_rows]

        self.train, self.test, self.label, self.test_ids = (
            train, test, label, test_ids
        )
        self.estimator = None
        self.predictions = None

    def modeling(self, strategy: LearningStrategy) -> None:
        """Select or replace the learning strategy."""
        self.strategy = strategy
        self.estimator = None
        self.predictions = None

    def learning(
        self, strategy: LearningStrategy | None = None
    ) -> dict[str, float]:
        """Evaluate one strategy, or all six if none has been selected."""
        self._require_preprocessed()

        selected = strategy if strategy is not None else self.strategy
        strategies = [selected] if selected is not None else self.strategies

        return {
            strategy.name: float(strategy.execute(self.train, self.label))
            for strategy in strategies
        }

    def postprocessing(
        self, strategy: LearningStrategy | None = None
    ) -> list[int]:
        """Fit the selected strategy on the full train set and predict."""
        self._require_preprocessed()

        selected = strategy if strategy is not None else self.strategy
        if selected is None:
            raise RuntimeError("modeling()으로 학습 전략을 먼저 선택하세요.")

        estimator = selected.create_pipeline()
        estimator.fit(self.train, self.label)
        predictions = [int(value) for value in estimator.predict(self.test)]

        self.strategy = selected
        self.estimator = estimator
        self.predictions = predictions

        return predictions

    def submit(
        self, output_path: str | Path | None = None
    ) -> list[dict[str, int]]:
        """Return Kaggle submission data; optionally save it to a local CSV."""
        if self.predictions is None:
            raise RuntimeError("postprocessing()을 먼저 실행하세요.")

        rows = [
            {"PassengerId": passenger_id, "Survived": survived}
            for passenger_id, survived in zip(self.test_ids, self.predictions)
        ]

        if output_path is not None:
            with Path(output_path).open(
                "w", encoding="utf-8", newline=""
            ) as file:
                writer = csv.DictWriter(
                    file, fieldnames=["PassengerId", "Survived"]
                )
                writer.writeheader()
                writer.writerows(rows)

        return rows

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

    def get_features(self):
        """피처별 데이터 타입, 척도, 결측치 수, IQR(1.5배) 기준 이상치 수를 계산한다."""
        train = pd.read_csv(TRAIN_CSV)
        features = []
        for feature, (korean_name, scale) in FEATURE_META.items():
            column = train[feature]
            outlier_count = None
            if pd.api.types.is_numeric_dtype(column) and scale != "명목":
                q1, q3 = column.quantile(0.25), column.quantile(0.75)
                iqr = q3 - q1
                outlier_count = int(((column < q1 - 1.5 * iqr) | (column > q3 + 1.5 * iqr)).sum())
            features.append({
                "feature": feature,
                "korean_name": korean_name,
                "data_type": str(column.dtype),
                "scale": scale,
                "missing_count": int(column.isna().sum()),
                "outlier_count": outlier_count,
            })
        return features

    def preview_preprocessing(self, selections: list[dict]):
        """선택한 피처에 처리 방법을 적용한 결과를 저장하지 않고 미리보기로 반환한다."""
        train = pd.read_csv(TRAIN_CSV)
        columns = []
        keep_mask = pd.Series(True, index=train.index)
        for selection in selections:
            feature, method = selection["feature"], selection["method"]
            column = train[feature]
            is_numeric = pd.api.types.is_numeric_dtype(column)
            if method in ("binning", "standardization") and not is_numeric:
                raise ValueError(f"{feature}: 구간화·표준화는 숫자형 피처에만 적용할 수 있습니다.")

            if method == "drop_feature":
                continue
            if method == "label_encoding":
                codes, _ = pd.factorize(column)
                columns.append(pd.Series(codes, index=train.index, name=feature).replace(-1, pd.NA).astype("Int64"))
            elif method == "one_hot_encoding":
                columns.append(pd.get_dummies(column, prefix=feature, dtype=int))
            elif method == "binning":
                columns.append(pd.cut(column, bins=5, labels=False).astype("Int64").rename(feature))
            elif method == "standardization":
                columns.append(((column - column.mean()) / column.std()).rename(feature))
            elif method == "mark_missing_value":
                columns.append(column.fillna(-1 if is_numeric else "missing"))
            else:
                if method == "drop_missing_rows":
                    keep_mask &= column.notna()
                columns.append(column)

        result = pd.concat(columns, axis=1)[keep_mask] if columns else pd.DataFrame(index=train.index)[keep_mask]
        return {
            "row_count": len(result),
            "columns": [str(name) for name in result.columns],
            "rows": json.loads(result.head(10).to_json(orient="records", force_ascii=False)),
        }

    def get_summary(self):
        """학습·테스트 개수와 전략 6개의 정확도(높은 순)를 함께 반환한다."""
        algorithms = [
            {"name": name, "accuracy": accuracy}
            for name, accuracy in _strategy_scores()
        ]
        return {**self.get_counts(), "algorithms": algorithms}

    def predict(self, sex: str, age: float, pclass: int):
        best_name, best_model, age_median = _train_prediction_model()
        passenger = pd.DataFrame([{"Sex": sex, "Age": age, "Pclass": pclass}])
        probability = float(best_model.predict_proba(_features(passenger, age_median))[0][1])
        return {
            "survived": probability >= 0.5,
            "probability": probability,
            "model": best_name,
        }

    def _require_preprocessed(self) -> None:
        if self.train is None or self.test is None or self.label is None:
            raise RuntimeError("preprocess()를 먼저 실행하세요.")
