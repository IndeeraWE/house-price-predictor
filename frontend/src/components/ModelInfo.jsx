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
    <section>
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
      <p className="muted intro">
        {info.model_name}, trained on {info.train_rows.toLocaleString("en-US")} neighbourhoods
        from {info.dataset} and tested on {info.test_rows.toLocaleString("en-US")} others.
        Its R² score is {info.r2.toFixed(2)}, where 1 is perfect.
      </p>

      <div className="charts">
        <div>
          <h3>How far off it is</h3>
          <p className="muted">Average error on neighbourhoods it never saw. Shorter is better.</p>
          <Bars
            rows={[
              { label: "This model", value: info.mae_usd, text: formatUsd(info.mae_usd) },
              {
                label: "Always guessing the average",
                value: info.baseline_mae_usd,
                text: formatUsd(info.baseline_mae_usd),
                quiet: true,
              },
            ]}
            largest={info.baseline_mae_usd}
          />
        </div>
        <div>
          <h3>What it relies on</h3>
          <p className="muted">How much the R² score drops when one input is shuffled.</p>
          <Bars
            rows={info.feature_importance.map(({ feature, importance }) => ({
              label: FEATURE_LABELS[feature],
              value: importance,
              text: importance.toFixed(2),
            }))}
            largest={largest}
          />
        </div>
      </div>
    </>
  );
}

// A list with the value beside every bar, so it also reads as text.
function Bars({ rows, largest }) {
  return (
    <ul className="bars">
      {rows.map(({ label, value, text, quiet }) => (
        <li key={label}>
          <span>{label}</span>
          <span className="track" aria-hidden="true">
            <span
              className={quiet ? "bar quiet" : "bar"}
              style={{ width: `${Math.max(0, (value / largest) * 100)}%` }}
            />
          </span>
          <span className="number">{text}</span>
        </li>
      ))}
    </ul>
  );
}
