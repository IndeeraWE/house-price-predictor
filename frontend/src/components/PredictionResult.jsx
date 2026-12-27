import { formatUsd } from "../utils/format.js";
import { STATE_MEDIAN_USD } from "../utils/map.js";

// Prices in the data stop at $500,000, so the scale does too.
const SCALE_MAX = 500_000;
const percent = (usd) => `${Math.min(100, Math.max(0, (usd / SCALE_MAX) * 100))}%`;

// Shows the newest prediction, or an error, or what to do first.
export default function PredictionResult({ result, outdated, error, loading }) {
  let content = <p>Pick a spot on the map, adjust the details, then press “Predict price”.</p>;

  if (loading) {
    content = <p>Asking the model… The first request can take a minute if the server was asleep.</p>;
  } else if (error) {
    content = <p className="error">{error}</p>;
  } else if (result) {
    content = <Estimate result={result} outdated={outdated} />;
  }

  return (
    // aria-live makes screen readers announce the result when it arrives.
    <section className="result" aria-live="polite">
      <h2>Predicted median price</h2>
      {content}
    </section>
  );
}

function Estimate({ result, outdated }) {
  const price = result.predicted_price_usd;
  const error = result.typical_error_usd;
  const difference = Math.round((price / STATE_MEDIAN_USD - 1) * 100);
  const comparison =
    difference === 0 ? "About the same as" : `${Math.abs(difference)}% ${difference > 0 ? "above" : "below"}`;

  return (
    <div className={outdated ? "estimate outdated" : "estimate"}>
      <p className="price">{formatUsd(price)}</p>
      <p>{comparison} the state median of {formatUsd(STATE_MEDIAN_USD)}.</p>
      <div className="scale" aria-hidden="true">
        <span
          className="range"
          style={{ left: percent(price - error), right: `calc(100% - ${percent(price + error)})` }}
        />
        <span className="median" style={{ left: percent(STATE_MEDIAN_USD) }} />
        <span className="marker" style={{ left: percent(price) }} />
      </div>
      <div className="scale-ends" aria-hidden="true"><span>$0</span><span>$500k</span></div>
      <p className="note">
        {outdated
          ? "You changed the inputs. Predict again to update this price."
          : `The model is off by ${formatUsd(error)} on average, shown as the band.`}
      </p>
    </div>
  );
}
