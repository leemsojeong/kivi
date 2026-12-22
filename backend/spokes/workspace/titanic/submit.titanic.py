import sys
from pathlib import Path

TITANIC_DIR = Path(__file__).resolve().parent
sys.path.insert(0, str(TITANIC_DIR.parent))  # backend 폴더: titanic 패키지를 import하기 위해

from backend.spokes.workspace.titanic.app.services.titanic_service import TitanicService

OUTPUT_PATH = TITANIC_DIR / "submission.csv"


def main() -> None:
    service = TitanicService()
    service.preprocess()

    # 스코어링: 등록된 전략을 모두 평가하고 정확도가 가장 높은 전략을 고른다.
    scores = service.learning()
    best_name = max(scores, key=scores.get)
    best_strategy = next(s for s in service.strategies if s.name == best_name)
    print(f"선택한 전략: {best_name} (5-fold 정확도 {scores[best_name]:.4f})")

    # 후처리: 선택한 전략을 train 전체로 학습하고 test를 예측한다.
    service.modeling(best_strategy)
    service.postprocessing()

    # 제출: PassengerId, Survived 형태로 CSV를 저장한다.
    rows = service.submit(OUTPUT_PATH)
    print(f"저장 완료: {OUTPUT_PATH} ({len(rows)}행)")


if __name__ == "__main__":
    main()
