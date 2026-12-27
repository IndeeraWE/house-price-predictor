import { formatUsd } from "../utils/format.js";

// Table of earlier predictions made in this browser.
export default function History({ entries, onClear }) {
  if (entries.length === 0) return null;

  return (
    <section className="card">
      <div className="card-header">
        <h2>Your predictions</h2>
        <button type="button" className="secondary" onClick={onClear}>
          Clear all
        </button>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              <th>Time</th>
              <th>Location</th>
              <th className="number">Income</th>
              <th className="number">House age</th>
              <th className="number">Price</th>
            </tr>
          </thead>
          <tbody>
            {entries.map(({ id, createdAt, features, price }) => (
              <tr key={id}>
                <td>{new Date(createdAt).toLocaleString()}</td>
                <td>{features.latitude}, {features.longitude}</td>
                <td className="number">{formatUsd(features.median_income * 10_000)}</td>
                <td className="number">{features.house_age}</td>
                <td className="number"><strong>{formatUsd(price)}</strong></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
