import { useEffect, useState } from "react";

const STORAGE_KEY = "house-price-history";
const MAX_ENTRIES = 20;

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    // Storage is blocked or holds broken data: start with an empty list.
    return [];
  }
}

// Past predictions, kept in this browser only (they are not sent anywhere).
export function useHistory() {
  const [entries, setEntries] = useState(load);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // Storage is blocked: the list still works until the page is closed.
    }
  }, [entries]);

  const add = (entry) => setEntries((old) => [entry, ...old].slice(0, MAX_ENTRIES));
  const clear = () => setEntries([]);

  return { entries, add, clear };
}
