import { formatUsd } from "../utils/format.js";

// Shows the newest prediction, or an error, or what to do first.
export default function PredictionResult({ result, error, loading }) {
  let content = <p className="muted">Fill in the form and press “Predict price”.</p>;

  if (loading) {
    content = <p className="muted">Asking the model… The first request can take a minute if the server was asleep.</p>;
  } else if (error) {
    content = <p className="error">{error}</p>;
  } else if (result) {
    content = (
      <>
        <p className="price">{formatUsd(result.predicted_price_usd)}</p>
        <p className="muted">
          Predictions are off by {formatUsd(result.typical_error_usd)} on average.
        </p>
      </>
    );
  }

  return (
    // aria-live makes screen readers announce the result when it arrives.
    <section className="card result" aria-live="polite">
      <h2>Predicted median price</h2>
      {content}
    </section>
  );
}
