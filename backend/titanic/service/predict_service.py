import pandas as pd

from .titanic_service import _features, _train_prediction_model


class PredictService:
    """화면에서 입력한 성별·나이·객실 등급으로 생존 여부를 예측한다."""

    def predict(self, sex: str, age: float, pclass: int) -> dict[str, bool | float | str]:
        # 학습된 모델(교차검증 1위)과 학습 데이터 나이 중앙값을 가져온다. 처음 한 번만 학습한다.
        model_name, model, age_median = _train_prediction_model()

        # 입력값을 모델 입력 형태(sex, age, pclass)로 바꾼다.
        passenger = pd.DataFrame([{"Sex": sex, "Age": age, "Pclass": pclass}])
        features = _features(passenger, age_median)

        # 생존(1) 확률이 0.5 이상이면 생존으로 판단한다.
        probability = float(model.predict_proba(features)[0][1])
        return {
            "survived": probability >= 0.5,
            "probability": probability,
            "model": model_name,
        }
