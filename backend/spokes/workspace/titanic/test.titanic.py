from backend.spokes.workspace.titanic.app.services.titanic_service import TitanicService
from backend.spokes.workspace.titanic.domain.strategies.decision_tree_strategy import DecisionTreeStrategy


class TestTitanic:
    def setup_method(self):
        self.service = TitanicService()
        self.service.preprocess()

    def test_preprocess(self):
        """전처리: train 891행·test 418행이 6개 피처로 결측치 없이 인코딩된다."""
        assert self.service.train.shape == (891, 6)
        assert self.service.test.shape == (418, 6)
        assert len(self.service.label) == 891
        assert len(self.service.test_ids) == 418
        assert not self.service.train.isna().any().any()
        assert not self.service.test.isna().any().any()

    def test_learning_scores_all_strategies(self):
        """스코어링: 전략을 고르지 않으면 6개 알고리즘 모두 0~1 사이 정확도를 낸다."""
        scores = self.service.learning()

        assert set(scores) == {
            "DecisionTree", "RandomForest", "LogisticRegression",
            "NaiveBayes", "SVM", "XGBoost",
        }
        for name, accuracy in scores.items():
            assert 0.0 <= accuracy <= 1.0, name

    def test_learning_scores_selected_strategy(self):
        """스코어링: modeling()으로 고른 전략 하나만 점수를 낸다."""
        self.service.modeling(DecisionTreeStrategy())

        scores = self.service.learning()

        assert list(scores) == ["DecisionTree"]

    def test_postprocessing_requires_strategy(self):
        """후처리: 전략을 고르지 않으면 RuntimeError로 실패한다."""
        try:
            self.service.postprocessing()
        except RuntimeError:
            return
        raise AssertionError("RuntimeError가 발생해야 합니다.")

    def test_postprocessing_predicts_test_set(self):
        """후처리: 고른 전략으로 test 418명 각각에 0 또는 1을 예측한다."""
        self.service.modeling(DecisionTreeStrategy())

        predictions = self.service.postprocessing()

        assert len(predictions) == 418
        assert set(predictions) <= {0, 1}
        assert self.service.predictions == predictions
        assert self.service.estimator is not None
