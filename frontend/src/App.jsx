import { useState } from "react";
import History from "./components/History.jsx";
import ModelInfo from "./components/ModelInfo.jsx";
import PredictionForm from "./components/PredictionForm.jsx";
import PredictionResult from "./components/PredictionResult.jsx";
import { useHistory } from "./hooks/useHistory.js";
import { predictPrice } from "./services/api.js";

export default function App() {
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const history = useHistory();

  async function handlePredict(features) {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const prediction = await predictPrice(features);
      setResult(prediction);
      history.add({
        id: crypto.randomUUID?.() ?? String(Date.now()),
        createdAt: new Date().toISOString(),
        features,
        price: prediction.predicted_price_usd,
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page">
      <header>
        <h1>House Price Predictor</h1>
        <p>
          Describe a California neighbourhood and a trained machine learning model
          estimates its median house price, in 1990 dollars.
        </p>
      </header>

      <main>
        <div className="columns">
          <PredictionForm onSubmit={handlePredict} loading={loading} />
          <PredictionResult result={result} error={error} loading={loading} />
        </div>
        <History entries={history.entries} onClear={history.clear} />
        <ModelInfo />
      </main>
    </div>
  );
}
