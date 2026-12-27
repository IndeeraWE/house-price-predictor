# House Price Predictor

A trained machine learning model with a website. Describe a California
neighbourhood and the model predicts its median house price.

- **Model:** scikit-learn gradient boosting, trained on the California Housing
  dataset (1990 US census)
- **Backend:** Python and FastAPI
- **Frontend:** React and Vite

On 4,128 neighbourhoods it never saw during training, the model is off by about
$29,600 on average (R² 0.85). Always guessing the average price is off by $90,600.

Prices are in 1990 dollars, and the data has no prices above $500,000, so this is
a learning project and not a tool for valuing real homes.

## Folder structure

```
house-price-predictor/
├── backend/
│   ├── app/
│   │   ├── main.py          API endpoints
│   │   ├── schemas.py       Request and response formats, input limits
│   │   ├── predictor.py     Loads the model and predicts
│   │   └── config.py        Paths and settings
│   ├── ml/train.py          Trains and scores the model
│   ├── ml/export_map.py     Creates the price map data for the website
│   ├── models/              The saved model and its scores
│   ├── tests/               API tests
│   └── requirements*.txt
├── frontend/
│   └── src/
│       ├── components/      Map, form, result, history, model information
│       ├── data/            Median prices drawn on the map
│       ├── hooks/           Prediction history, saved in the browser
│       ├── services/api.js  HTTP calls to the backend
│       ├── utils/           Input definitions and formatting
│       └── App.jsx
├── .github/workflows/       Automatic tests and website publishing
└── render.yaml              Backend hosting settings
```

## Run it on your computer

You need Python 3.11 or newer and Node.js 22.12 or newer. Use two terminals.

**1. Backend**

```bash
cd backend
python3.13 -m venv .venv          # or python3.11 / python3.12
source .venv/bin/activate         # Windows: .venv\Scripts\activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload
```

The API documentation is at http://localhost:8000/docs.

**2. Frontend**

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

## Train and test

The trained model is included, so training is optional. In `backend`, with the
virtual environment active:

```bash
python -m ml.train    # downloads the data, trains, saves to models/
python -m ml.export_map  # rebuilds the website's price map (optional)
pytest                # runs the API tests
```

## API

| Method | Path           | Purpose                             |
| ------ | -------------- | ----------------------------------- |
| GET    | `/api/health`  | Is the API running?                 |
| GET    | `/api/model`   | Training details and scores         |
| POST   | `/api/predict` | Predict a price from eight inputs   |

```bash
curl -X POST http://localhost:8000/api/predict \
  -H "Content-Type: application/json" \
  -d '{"median_income": 8, "house_age": 40, "average_rooms": 6,
       "average_bedrooms": 1, "population": 1200, "average_occupancy": 2.5,
       "latitude": 37.77, "longitude": -122.43}'
```

## Put it online

GitHub Pages can host the React site but cannot run Python, so the backend runs
on Render.

1. Push this repository to GitHub.
2. On https://render.com choose **New > Blueprint** and select the repository.
   Set `ALLOWED_ORIGINS` to `https://YOUR-USERNAME.github.io`.
3. On GitHub open **Settings > Pages** and set **Source** to **GitHub Actions**.
   (With a free GitHub account the repository must be public.)
4. Open **Settings > Secrets and variables > Actions > Variables** and add
   `VITE_API_URL` with the backend address Render shows you.
5. Open **Actions > Deploy frontend > Run workflow**.

The site appears at `https://YOUR-USERNAME.github.io/house-price-predictor/`.
On Render's free plan the backend sleeps when unused, so the first request can
take about a minute.
