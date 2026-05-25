from pathlib import Path
import os
from typing import Any

MODELS_DIR = Path(__file__).parent / "trained"
RECOMMENDER_PATH = MODELS_DIR / "payload.pkl"


class MLModels:
    """
    Хранилище ML моделей в памяти приложения.
    Не знает как работает пайплайн — только загружает и отдаёт.
    """

    def __init__(self):
        self.recommender: Any | None = None
        self._loaded = False

    async def load(self):
        if os.getenv("ENABLE_ML_RECOMMENDER", "").lower() not in {"1", "true", "yes"}:
            print("ML recommender disabled; weighted recommendation fallback is active.")
            return

        if not RECOMMENDER_PATH.exists():
            print(f"ML model file not found: {RECOMMENDER_PATH}; using fallback.")
            return

        try:
            from app.ml.recommender import CareerRecommender

            self.recommender = CareerRecommender.load(str(RECOMMENDER_PATH))
            self._loaded = True
        except Exception as exc:
            self.recommender = None
            self._loaded = False
            print(f"ML recommender unavailable; using fallback: {type(exc).__name__}")

    def clear(self):
        self.recommender = None
        self._loaded = False

    @property
    def is_ready(self) -> bool:
        return self._loaded


ml_models = MLModels()
