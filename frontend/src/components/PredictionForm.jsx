import { useState } from "react";
import { EXAMPLES, FEATURES } from "../utils/features.js";

// Collects the eight model inputs and passes them on as numbers.
export default function PredictionForm({ onSubmit, loading }) {
  // Inputs hold text while the user types; they become numbers on submit.
  const [values, setValues] = useState(EXAMPLES[0].values);

  function handleSubmit(event) {
    event.preventDefault();
    // The browser has already checked required, min and max at this point.
    onSubmit(Object.fromEntries(FEATURES.map(({ name }) => [name, Number(values[name])])));
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>Neighbourhood</h2>

      <div className="examples">
        <span>Fill with an example:</span>
        {EXAMPLES.map((example) => (
          <button
            key={example.name}
            type="button"
            className="secondary"
            onClick={() => setValues(example.values)}
          >
            {example.name}
          </button>
        ))}
      </div>

      <div className="fields">
        {FEATURES.map(({ name, label, hint, min, max }) => (
          <div key={name} className="field">
            <label htmlFor={name}>{label}</label>
            <input
              id={name}
              type="number"
              step="any"
              required
              min={min}
              max={max}
              value={values[name]}
              aria-describedby={`${name}-hint`}
              onChange={(event) => setValues({ ...values, [name]: event.target.value })}
            />
            <small id={`${name}-hint`}>{hint}</small>
          </div>
        ))}
      </div>

      <button type="submit" disabled={loading}>
        {loading ? "Predicting…" : "Predict price"}
      </button>
    </form>
  );
}
