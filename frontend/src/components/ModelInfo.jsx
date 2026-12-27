import { useEffect, useState } from "react";
import { getModelInfo } from "../services/api.js";
import { FEATURE_LABELS } from "../utils/features.js";
import { formatUsd } from "../utils/format.js";

// Shows how well the model scored and which inputs matter most to it.
export default function ModelInfo() {
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    getModelInfo().then(setInfo).catch((err) => setError(err.message));
  }, []);

  return (
    <section className="card">
      <h2>About the model</h2>
      {error && <p className="error">{error}</p>}
      {!info && !error && <p className="muted">Loading…</p>}
      {info && <Details info={info} />}
    </section>
  );
}

function Details({ info }) {
  const largest = info.feature_importance[0].importance;

  return (
    <>
      <p className="muted">
        {info.model_name}, trained on {info.train_rows.toLocaleString("en-US")} neighbourhoods
        from {info.dataset} and tested on {info.test_rows.toLocaleString("en-US")} others.
      </p>

      <dl className="stats">
        <div>
          <dt>Average error</dt>
          <dd>{formatUsd(info.mae_usd)}</dd>
        </div>
        <div>
          <dt>Error when always guessing the average price</dt>
          <dd>{formatUsd(info.baseline_mae_usd)}</dd>
        </div>
        <div>
          <dt>R² score (1 is perfect)</dt>
          <dd>{info.r2.toFixed(2)}</dd>
        </div>
      </dl>

      <h3>What the model relies on</h3>
      <p className="muted">How much the R² score drops when one input is shuffled.</p>
      {/* A list with the value beside every bar, so it also reads as text. */}
      <ul className="bars">
        {info.feature_importance.map(({ feature, importance }) => (
          <li key={feature} title={`${FEATURE_LABELS[feature]}: ${importance.toFixed(3)}`}>
            <span>{FEATURE_LABELS[feature]}</span>
            <span className="track" aria-hidden="true">
              <span className="bar" style={{ width: `${Math.max(0, (importance / largest) * 100)}%` }} />
            </span>
            <span className="number">{importance.toFixed(2)}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
