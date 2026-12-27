"""Summarise the training data for the price map on the website.

Run from the backend folder:

    python -m ml.export_map

Writes frontend/src/data/price-map.json: the median price in every 0.1 degree
square that has data, as [latitude, longitude, price in $1,000s].
"""

import json

from sklearn.datasets import fetch_california_housing

from app.config import DATA_DIR

OUTPUT = DATA_DIR.parent.parent / "frontend" / "src" / "data" / "price-map.json"


def main() -> None:
    data = fetch_california_housing(data_home=DATA_DIR, as_frame=True).frame
    squares = (
        data.assign(lat=data["Latitude"].round(1), lon=data["Longitude"].round(1))
        .groupby(["lat", "lon"])["MedHouseVal"]
        .median()
    )
    cells = [
        [round(lat, 1), round(lon, 1), round(price * 100)]
        for (lat, lon), price in squares.items()
    ]
    median = round(float(data["MedHouseVal"].median()) * 100_000)

    OUTPUT.parent.mkdir(parents=True, exist_ok=True)
    OUTPUT.write_text(json.dumps({"median_usd": median, "cells": cells}, separators=(",", ":")) + "\n")
    print(f"Saved {len(cells)} squares to {OUTPUT}")


if __name__ == "__main__":
    main()
