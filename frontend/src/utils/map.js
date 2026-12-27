// Turns latitude and longitude into positions on the map, and back.
import priceMap from "../data/price-map.json";

const WEST = -124.6;
const NORTH = 42.15;
// One degree of longitude is shorter than one of latitude this far north.
const X_SCALE = 79;
const Y_SCALE = 100;

export const MAP_WIDTH = 837;
export const MAP_HEIGHT = 975;

export const project = (lat, lon) => [(lon - WEST) * X_SCALE, (NORTH - lat) * Y_SCALE];

// The model only knows places it has data for, so a click in the ocean or in
// Nevada moves to the nearest square with data.
const SNAP_DISTANCE = 0.2;

export function locationAt(x, y) {
  const lat = NORTH - y / Y_SCALE;
  const lon = WEST + x / X_SCALE;
  let nearest = null;
  let shortest = Infinity;
  for (const [cellLat, cellLon] of priceMap.cells) {
    const distance = Math.hypot(cellLat - lat, (cellLon - lon) * (X_SCALE / Y_SCALE));
    if (distance < shortest) {
      shortest = distance;
      nearest = [cellLat, cellLon];
    }
  }
  const [latitude, longitude] = shortest > SNAP_DISTANCE ? nearest : [lat, lon];
  return { latitude: Number(latitude.toFixed(2)), longitude: Number(longitude.toFixed(2)) };
}

// Price classes, cheapest first. "below" is in $1,000s. Colours: styles.css.
export const PRICE_CLASSES = [
  { below: 75, label: "Under $75k" },
  { below: 125, label: "$75–125k" },
  { below: 200, label: "$125–200k" },
  { below: 300, label: "$200–300k" },
  { below: Infinity, label: "$300k+" },
];

export const CELLS = priceMap.cells.map(([lat, lon, price]) => {
  const [x, y] = project(lat, lon);
  return { x, y, level: PRICE_CLASSES.findIndex(({ below }) => price < below) };
});

export const STATE_MEDIAN_USD = priceMap.median_usd;

// Simplified state border as [latitude, longitude], clockwise from the north-west.
const BORDER = [
  [42, -124.21], [42, -120], [39, -120], [35, -114.63], [34.87, -114.63], [34.45, -114.38],
  [34.27, -114.14], [34.1, -114.42], [33.93, -114.53], [33.55, -114.53], [33.4, -114.72],
  [33.03, -114.52], [32.72, -114.72], [32.53, -117.12], [32.67, -117.24], [32.85, -117.28],
  [33.2, -117.39], [33.46, -117.71], [33.6, -117.93], [33.74, -118.2], [33.72, -118.35],
  [33.8, -118.4], [34.01, -118.5], [34.03, -118.7], [34.0, -118.81], [34.15, -119.21],
  [34.28, -119.3], [34.41, -119.69], [34.46, -120.03], [34.45, -120.47], [34.58, -120.65],
  [34.9, -120.67], [35.15, -120.65], [35.17, -120.76], [35.25, -120.9], [35.37, -120.87],
  [35.45, -120.95], [35.66, -121.28], [36.0, -121.5], [36.3, -121.9], [36.6, -121.97],
  [36.64, -121.93], [36.6, -121.86], [36.8, -121.79], [36.97, -121.92], [36.95, -122.06],
  [37.11, -122.33], [37.5, -122.5], [37.78, -122.52], [37.83, -122.54], [37.9, -122.7],
  [38.0, -123.02], [38.24, -122.98], [38.31, -123.07], [38.77, -123.53], [38.95, -123.74],
  [39.4, -123.82], [39.8, -123.86], [40.02, -124.08], [40.26, -124.36], [40.44, -124.41],
  [40.8, -124.2], [41.06, -124.16], [41.46, -124.07], [41.75, -124.23],
];
export const BORDER_POINTS = BORDER.map(([lat, lon]) => project(lat, lon).join(",")).join(" ");

export const CITIES = [
  { name: "San Francisco", lat: 37.77, lon: -122.43, side: "left" },
  { name: "Sacramento", lat: 38.58, lon: -121.49, side: "right" },
  { name: "Fresno", lat: 36.75, lon: -119.77, side: "right" },
  { name: "Los Angeles", lat: 34.0, lon: -118.45, side: "left" },
  { name: "San Diego", lat: 32.72, lon: -117.2, side: "left" },
];
