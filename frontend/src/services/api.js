// All HTTP calls to the FastAPI backend live in this file.

const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/+$/, "");

async function request(path, options) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, options);
  } catch {
    // fetch only throws when no answer arrived at all.
    throw new Error("Cannot reach the prediction server. Check that it is running, then try again.");
  }

  if (!response.ok) {
    // For invalid input FastAPI sends { detail: [{ loc: ["body", field], msg }] }.
    const body = await response.json().catch(() => null);
    const message = Array.isArray(body?.detail)
      ? body.detail.map((item) => `${item.loc.at(-1)}: ${item.msg}`).join(". ")
      : `The server answered with error ${response.status}.`;
    throw new Error(message);
  }

  return response.json();
}

export function getModelInfo() {
  return request("/api/model");
}

export function predictPrice(features) {
  return request("/api/predict", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(features),
  });
}
