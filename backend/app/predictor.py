"""Loads the saved model and makes predictions with it."""

import json

import joblib
import pandas as pd

from app.config import METRICS_PATH, MODEL_PATH
from app.schemas import HouseFeatures, ModelInfo

# API field name -> column name the model was trained with.
FIELD_TO_COLUMN = {
    "median_income": "MedInc",
    "house_age": "HouseAge",
    "average_rooms": "AveRooms",
    "average_bedrooms": "AveBedrms",
    "population": "Population",
    "average_occupancy": "AveOccup",
    "latitude": "Latitude",
    "longitude": "Longitude",
}
COLUMN_TO_FIELD = {column: field for field, column in FIELD_TO_COLUMN.items()}

# The model predicts in units of $100,000.
PRICE_UNIT = 100_000


class PricePredictor:
    def __init__(self) -> None:
        if not MODEL_PATH.exists() or not METRICS_PATH.exists():
            raise RuntimeError(
                "No trained model found. Run 'python -m ml.train' in the backend folder."
            )
        # Only load model files you made yourself: joblib files can run code.
        self._model = joblib.load(MODEL_PATH)

        metrics = json.loads(METRICS_PATH.read_text())
        # Report importances under the names the API uses.
        for item in metrics["feature_importance"]:
            item["feature"] = COLUMN_TO_FIELD[item["feature"]]
        self.info = ModelInfo(**metrics)

    def predict(self, house: HouseFeatures) -> int:
        """Return the predicted median house price in US dollars."""
        values = house.model_dump()
        # The columns must have the same names and order as in training.
        row = pd.DataFrame(
            [{column: values[field] for field, column in FIELD_TO_COLUMN.items()}],
            columns=self._model.feature_names_in_,
        )
        price = float(self._model.predict(row)[0]) * PRICE_UNIT
        # Tree boosting can dip slightly below zero; a price cannot.
        return max(0, round(price))
