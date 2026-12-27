"""Settings shared by the API and the training script."""

import os
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent

# Files written by ml/train.py and read by the API.
MODEL_PATH = BACKEND_DIR / "models" / "model.joblib"
METRICS_PATH = BACKEND_DIR / "models" / "metrics.json"

# Raw dataset cache (not committed to git).
DATA_DIR = BACKEND_DIR / "data"

# Websites allowed to call this API from a browser, separated by commas.
# An origin is scheme + host only, e.g. https://username.github.io (no path).
ALLOWED_ORIGINS = [
    origin.strip().rstrip("/")
    for origin in os.getenv(
        "ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"
    ).split(",")
    if origin.strip()
]
