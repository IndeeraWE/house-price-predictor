import { memo } from "react";
import { formatUsd } from "../utils/format.js";
import {
  BORDER_POINTS, CELLS, CITIES, MAP_HEIGHT, MAP_WIDTH, PRICE_CLASSES, locationAt, project,
} from "../utils/map.js";

// Labels are HTML on top of the drawing, so they stay readable on phones.
function position(lat, lon) {
  const [x, y] = project(lat, lon);
  return { left: `${(x / MAP_WIDTH) * 100}%`, top: `${(y / MAP_HEIGHT) * 100}%` };
}

// Never changes, so it is drawn once and not on every move of the pin.
const Drawing = memo(function Drawing() {
  return (
    <>
      <svg viewBox={`0 0 ${MAP_WIDTH} ${MAP_HEIGHT}`} aria-hidden="true">
        <polygon className="land" points={BORDER_POINTS} />
        {CELLS.map(({ x, y, level }) => (
          <circle key={`${x},${y}`} className={`level-${level}`} cx={x} cy={y} r="3.9" />
        ))}
      </svg>
      {CITIES.map(({ name, lat, lon, side }) => (
        <span key={name} className={`city ${side}`} style={position(lat, lon)} aria-hidden="true">
          {name}
        </span>
      ))}
    </>
  );
});

// Click or drag to choose a location. The latitude and longitude fields in the
// form do the same job for keyboard and screen reader users.
export default function PriceMap({ latitude, longitude, price, onPick }) {
  function pick(event) {
    const box = event.currentTarget.getBoundingClientRect();
    onPick(
      locationAt(
        ((event.clientX - box.left) / box.width) * MAP_WIDTH,
        ((event.clientY - box.top) / box.height) * MAP_HEIGHT,
      ),
    );
  }

  const lat = Number(latitude);
  const lon = Number(longitude);
  const onMap = lat >= 32.5 && lat <= 42 && lon >= -124.4 && lon <= -114.3;

  return (
    <div className="map-area">
      <div
        className="map"
        onClick={pick}
        onPointerMove={(event) => {
          if (event.pointerType === "mouse" && event.buttons === 1) pick(event);
        }}
      >
        <Drawing />
        {onMap && (
          <span className={`pin ${lon > -118 ? "flip" : ""}`} style={position(lat, lon)}>
            {price != null && <strong>{formatUsd(price)}</strong>}
          </span>
        )}
      </div>
      <div className="legend">
        <span>Median price, 1990</span>
        <ul>
          {PRICE_CLASSES.map(({ label }, level) => (
            <li key={label}><i className={`level-${level}`} aria-hidden="true" />{label}</li>
          ))}
        </ul>
      </div>
    </div>
  );
}
