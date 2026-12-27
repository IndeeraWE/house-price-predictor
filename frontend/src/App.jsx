import { useState } from "react";
import History from "./components/History.jsx";
import ModelInfo from "./components/ModelInfo.jsx";
import PredictionForm from "./components/PredictionForm.jsx";
import PredictionResult from "./components/PredictionResult.jsx";
import PriceMap from "./components/PriceMap.jsx";
import { useHistory } from "./hooks/useHistory.js";
import { predictPrice } from "./services/api.js";
import { EXAMPLES, sameFeatures, toNumbers } from "./utils/features.js";

export default function App() {
  // Inputs hold text while the user types; they become numbers on submit.
  const [values, setValues] = useState(EXAMPLES[0].values);
  // The newest prediction, together with the inputs it was made for.
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const history = useHistory();

  const change = (changes) => setValues((old) => ({ ...old, ...changes }));
  const outdated = result !== null && !sameFeatures(result.features, toNumbers(values));

  async function handlePredict(features) {
    setLoading(true);
    setError("");
    setResult(null);
    try {
      const prediction = await predictPrice(features);
      setResult({ ...prediction, features });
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
    <main>
      <div className="hero">
        <header>
          <h1>What was a California home worth in 1990?</h1>
          <p>
            Choose a place and describe the neighbourhood. A machine learning model
            trained on census data estimates its median house price.
          </p>
        </header>
        <PriceMap
          latitude={values.latitude}
          longitude={values.longitude}
          price={result && !outdated ? result.predicted_price_usd : null}
          onPick={change}
        />
        <PredictionForm values={values} onChange={change} onSubmit={handlePredict} loading={loading} />
        <PredictionResult result={result} outdated={outdated} error={error} loading={loading} />
      </div>
      <div className="details">
        <History entries={history.entries} onClear={history.clear} />
        <ModelInfo />
      </div>
    </main>
  );
}
