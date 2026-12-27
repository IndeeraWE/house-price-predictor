"""The HTTP API.

Run from the backend folder:

    uvicorn app.main:app --reload

Interactive documentation is then at http://localhost:8000/docs
"""

from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware

from app.config import ALLOWED_ORIGINS
from app.predictor import PricePredictor
from app.schemas import HealthResponse, HouseFeatures, ModelInfo, PredictionResponse


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Load the model once at startup, not on every request.
    app.state.predictor = PricePredictor()
    yield


app = FastAPI(title="House Price Predictor API", version="1.0.0", lifespan=lifespan)

# Browsers block calls to another origin unless the API allows that origin.
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


@app.get("/api/health")
def health() -> HealthResponse:
    """Tells the hosting service that the API is up."""
    return HealthResponse(status="ok")


@app.get("/api/model")
def model_info(request: Request) -> ModelInfo:
    """How the model was trained and how well it scored."""
    return request.app.state.predictor.info


@app.post("/api/predict")
def predict(house: HouseFeatures, request: Request) -> PredictionResponse:
    """Predict the median house price for one neighbourhood."""
    predictor: PricePredictor = request.app.state.predictor
    return PredictionResponse(
        predicted_price_usd=predictor.predict(house),
        typical_error_usd=predictor.info.mae_usd,
    )
