"""Shapes of the JSON the API accepts and returns.

FastAPI checks every request against these classes and answers with a 422
error if a value is missing or out of range. The limits stay close to the
training data, because the model cannot be trusted far outside it.
"""

from pydantic import BaseModel, ConfigDict, Field


class HouseFeatures(BaseModel):
    """One neighbourhood, described by the eight inputs the model uses."""

    # Reject unknown fields so that a typo is reported instead of ignored.
    # allow_inf_nan=False rejects Infinity and NaN.
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    median_income: float = Field(ge=0.5, le=15, description="In units of $10,000")
    house_age: float = Field(ge=1, le=52, description="Median house age in years")
    average_rooms: float = Field(ge=1, le=20, description="Rooms per household")
    average_bedrooms: float = Field(ge=0.5, le=5, description="Bedrooms per household")
    population: float = Field(ge=3, le=36_000, description="People in the area")
    average_occupancy: float = Field(ge=0.7, le=10, description="People per household")
    latitude: float = Field(ge=32.5, le=42, description="Degrees north")
    longitude: float = Field(ge=-124.4, le=-114.3, description="Degrees east")


class PredictionResponse(BaseModel):
    predicted_price_usd: int
    # Average error on the test rows, so the website can show how far off a
    # prediction typically is.
    typical_error_usd: int


class FeatureImportance(BaseModel):
    feature: str
    importance: float


class ModelInfo(BaseModel):
    """Contents of models/metrics.json."""

    # Pydantic reserves names starting with "model_"; allow "model_name".
    model_config = ConfigDict(protected_namespaces=())

    model_name: str
    dataset: str
    trained_at: str
    sklearn_version: str
    train_rows: int
    test_rows: int
    r2: float
    mae_usd: int
    rmse_usd: int
    baseline_mae_usd: int
    feature_importance: list[FeatureImportance]


class HealthResponse(BaseModel):
    status: str
