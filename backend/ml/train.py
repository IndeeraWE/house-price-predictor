"""Train the house price model and save it for the API.

Run from the backend folder:

    python -m ml.train

Writes models/model.joblib (the model) and models/metrics.json (its scores).
"""

import json
from datetime import datetime, timezone

import joblib
import sklearn
from sklearn.datasets import fetch_california_housing
from sklearn.dummy import DummyRegressor
from sklearn.ensemble import HistGradientBoostingRegressor
from sklearn.inspection import permutation_importance
from sklearn.metrics import mean_absolute_error, r2_score, root_mean_squared_error
from sklearn.model_selection import train_test_split

from app.config import DATA_DIR, METRICS_PATH, MODEL_PATH

# A fixed seed makes every training run give the same result.
RANDOM_STATE = 42

# The dataset stores prices in units of $100,000.
PRICE_UNIT = 100_000


def main() -> None:
    # 1. Load the data (downloaded the first time, then read from backend/data).
    dataset = fetch_california_housing(data_home=DATA_DIR, as_frame=True)
    features, prices = dataset.data, dataset.target

    # 2. Hold back 20% of the rows. The model never sees them during training,
    #    so scores on them estimate how it does on new data.
    x_train, x_test, y_train, y_test = train_test_split(
        features, prices, test_size=0.2, random_state=RANDOM_STATE
    )

    # 3. Train. Early stopping uses part of the *training* data to decide when
    #    adding more trees no longer helps.
    model = HistGradientBoostingRegressor(
        learning_rate=0.05,
        max_iter=1000,
        max_leaf_nodes=31,
        l2_regularization=1.0,
        early_stopping=True,
        random_state=RANDOM_STATE,
    )
    model.fit(x_train, y_train)

    # 4. Score on the held-back rows, next to a baseline that always guesses
    #    the average price. A useful model must clearly beat the baseline.
    predictions = model.predict(x_test)
    baseline = DummyRegressor(strategy="mean").fit(x_train, y_train)

    # 5. Permutation importance: how much the R2 score drops when one input
    #    is shuffled. A bigger drop means the model relies on it more.
    importance = permutation_importance(
        model, x_test, y_test, n_repeats=5, random_state=RANDOM_STATE
    )

    metrics = {
        "model_name": type(model).__name__,
        "dataset": "California Housing (1990 US census)",
        "trained_at": datetime.now(timezone.utc).isoformat(timespec="seconds"),
        "sklearn_version": sklearn.__version__,
        "train_rows": len(x_train),
        "test_rows": len(x_test),
        "r2": round(float(r2_score(y_test, predictions)), 4),
        "mae_usd": round(float(mean_absolute_error(y_test, predictions)) * PRICE_UNIT),
        "rmse_usd": round(
            float(root_mean_squared_error(y_test, predictions)) * PRICE_UNIT
        ),
        "baseline_mae_usd": round(
            float(mean_absolute_error(y_test, baseline.predict(x_test))) * PRICE_UNIT
        ),
        "feature_importance": sorted(
            (
                {"feature": name, "importance": round(float(value), 4)}
                for name, value in zip(features.columns, importance.importances_mean)
            ),
            key=lambda item: item["importance"],
            reverse=True,
        ),
    }

    # 6. Save the model and its scores together.
    MODEL_PATH.parent.mkdir(parents=True, exist_ok=True)
    joblib.dump(model, MODEL_PATH, compress=3)
    METRICS_PATH.write_text(json.dumps(metrics, indent=2) + "\n")

    print(json.dumps(metrics, indent=2))
    print(f"\nSaved model to {MODEL_PATH}")


if __name__ == "__main__":
    main()
