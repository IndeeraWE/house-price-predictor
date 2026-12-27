// Describes the model inputs. The form, history and chart are built from this.
// Keep names and limits the same as HouseFeatures in backend/app/schemas.py.
import { formatUsd } from "./format.js";

// "step" is for the slider only. Any number within the limits can be typed.
// "log" gives small values more room on the slider.
export const FEATURES = [
  { name: "median_income", label: "Median income", hint: (v) => `× $10,000, so ${formatUsd(v * 10_000)} a year`, min: 0.5, max: 15, step: 0.1 },
  { name: "house_age", label: "House age", hint: () => "Median, in years", min: 1, max: 52, step: 1 },
  { name: "average_rooms", label: "Rooms", hint: () => "Average per household", min: 1, max: 20, step: 0.1 },
  { name: "average_bedrooms", label: "Bedrooms", hint: () => "Average per household", min: 0.5, max: 5, step: 0.1 },
  { name: "average_occupancy", label: "Household size", hint: () => "Average people per household", min: 0.7, max: 10, step: 0.1 },
  { name: "population", label: "Population", hint: () => "People living in the area", min: 3, max: 36000, step: 1, log: true },
  { name: "latitude", label: "Latitude", min: 32.5, max: 42 },
  { name: "longitude", label: "Longitude", min: -124.4, max: -114.3 },
];

export const FEATURE_LABELS = Object.fromEntries(FEATURES.map((f) => [f.name, f.label]));

// Made-up neighbourhoods at real locations, to fill the form with one click.
export const EXAMPLES = [
  {
    name: "San Francisco",
    values: { median_income: 8, house_age: 40, average_rooms: 6, average_bedrooms: 1, population: 1200, average_occupancy: 2.5, latitude: 37.77, longitude: -122.43 },
  },
  {
    name: "Los Angeles",
    values: { median_income: 3.5, house_age: 35, average_rooms: 4.8, average_bedrooms: 1.1, population: 1500, average_occupancy: 3.1, latitude: 34.05, longitude: -118.3 },
  },
  {
    name: "Fresno",
    values: { median_income: 2.5, house_age: 25, average_rooms: 5, average_bedrooms: 1.1, population: 1400, average_occupancy: 3.2, latitude: 36.75, longitude: -119.77 },
  },
];

// The form keeps text while the user types; the API needs numbers.
export const toNumbers = (values) =>
  Object.fromEntries(FEATURES.map(({ name }) => [name, Number(values[name])]));

export const sameFeatures = (a, b) => FEATURES.every(({ name }) => a[name] === b[name]);
