import { EXAMPLES, FEATURES, sameFeatures, toNumbers } from "../utils/features.js";

const SLIDERS = FEATURES.filter(({ step }) => step);
const COORDINATES = FEATURES.filter(({ step }) => !step);

// Collects the eight model inputs. App owns the values, because the map
// changes them too.
export default function PredictionForm({ values, onChange, onSubmit, loading }) {
  const numbers = toNumbers(values);

  function handleSubmit(event) {
    event.preventDefault();
    // The browser has already checked required, min and max at this point.
    onSubmit(numbers);
  }

  const numberInput = ({ name, min, max }) => (
    <input
      id={name}
      type="number"
      step="any"
      required
      min={min}
      max={max}
      value={values[name]}
      onChange={(event) => onChange({ [name]: event.target.value })}
    />
  );

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <h2>Describe the neighbourhood</h2>

      <div className="examples" role="group" aria-label="Fill with an example">
        {EXAMPLES.map((example) => (
          <button
            key={example.name}
            type="button"
            aria-pressed={sameFeatures(numbers, example.values)}
            onClick={() => onChange(example.values)}
          >
            {example.name}
          </button>
        ))}
      </div>

      <div className="coordinates">
        {COORDINATES.map((feature) => (
          <div key={feature.name}>
            <label htmlFor={feature.name}>{feature.label}</label>
            {numberInput(feature)}
          </div>
        ))}
      </div>

      {SLIDERS.map((feature) => (
        <div key={feature.name} className="field">
          <label htmlFor={feature.name}>{feature.label}</label>
          <small>{feature.hint(numbers[feature.name])}</small>
          {numberInput(feature)}
          <Slider
            feature={feature}
            value={numbers[feature.name]}
            onChange={(value) => onChange({ [feature.name]: value })}
          />
        </div>
      ))}

      <button type="submit" className="primary" disabled={loading}>
        {loading ? "Predicting…" : "Predict price"}
      </button>
    </form>
  );
}

function Slider({ feature: { label, min, max, step, log }, value, onChange }) {
  const clamped = Math.min(max, Math.max(min, value));
  const toSlider = log ? Math.log : (v) => v;
  const fromSlider = log ? (v) => Math.round(Math.exp(v)) : (v) => Number(v.toFixed(1));
  const low = toSlider(min);
  const high = toSlider(max);
  const position = toSlider(clamped);

  return (
    <input
      type="range"
      aria-label={`${label} slider`}
      aria-valuetext={String(value)}
      min={low}
      max={high}
      // Steps count from "min", so "any" is needed to reach round numbers.
      step="any"
      value={position}
      style={{ "--fill": `${((position - low) / (high - low)) * 100}%` }}
      onChange={(event) => {
        const next = fromSlider(Number(event.target.value));
        onChange(Math.min(max, Math.max(min, Math.round(next / step) * step)).toFixed(step < 1 ? 1 : 0));
      }}
    />
  );
}
