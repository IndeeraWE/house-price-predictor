"""API tests. They use the real saved model. Run "pytest" in the backend folder."""

import pytest
from fastapi.testclient import TestClient

from app.main import app

SAN_FRANCISCO = {
    "median_income": 8.0,
    "house_age": 40,
    "average_rooms": 6.0,
    "average_bedrooms": 1.0,
    "population": 1200,
    "average_occupancy": 2.5,
    "latitude": 37.77,
    "longitude": -122.43,
}


@pytest.fixture(scope="module")
def client():
    # "with" runs the startup code, which loads the model.
    with TestClient(app) as test_client:
        yield test_client


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_model_info_beats_baseline(client):
    info = client.get("/api/model").json()
    assert info["r2"] > 0.8
    assert info["mae_usd"] < info["baseline_mae_usd"] / 2
    # Importances use the same names as the prediction request.
    assert {i["feature"] for i in info["feature_importance"]} == set(SAN_FRANCISCO)


def test_prediction_is_plausible_and_reacts_to_income(client):
    rich = client.post("/api/predict", json=SAN_FRANCISCO)
    poor = client.post("/api/predict", json={**SAN_FRANCISCO, "median_income": 1.5})
    assert rich.status_code == poor.status_code == 200
    rich_price = rich.json()["predicted_price_usd"]
    assert 300_000 < rich_price < 600_000
    assert poor.json()["predicted_price_usd"] < rich_price


@pytest.mark.parametrize(
    "change",
    [{"latitude": 51.5}, {"median_income": -1}, {"house_age": "old"}, {"typo": 1}],
)
def test_invalid_values_are_rejected(client, change):
    response = client.post("/api/predict", json={**SAN_FRANCISCO, **change})
    assert response.status_code == 422


def test_missing_value_is_rejected(client):
    body = {k: v for k, v in SAN_FRANCISCO.items() if k != "population"}
    assert client.post("/api/predict", json=body).status_code == 422


def test_cors_allows_only_known_origins(client):
    ok = client.get("/api/health", headers={"Origin": "http://localhost:5173"})
    bad = client.get("/api/health", headers={"Origin": "https://evil.example"})
    assert ok.headers["access-control-allow-origin"] == "http://localhost:5173"
    assert "access-control-allow-origin" not in bad.headers
