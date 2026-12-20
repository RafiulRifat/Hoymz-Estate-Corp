export async function api(path, method = "GET", data, headers = {}) {
  const r = await fetch("/api/" + path, {
    method,
    credentials: "same-origin",
    signal: AbortSignal.timeout(15000),
    headers: {
      ...headers,
      ...(data ? { "Content-Type": "application/json" } : {}),
    },
    body: data ? JSON.stringify(data) : undefined,
  });
  if (!r.headers.get("content-type")?.includes("application/json"))
    throw Error("Member services are unavailable. Try again later.");
  const result = await r.json();
  if (!r.ok) throw Error(result?.message || "Could not save your changes.");
  return result;
}
export function read(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem("homyz." + key)) ?? fallback;
  } catch {
    return fallback;
  }
}
export function store(key, value) {
  localStorage.setItem("homyz." + key, JSON.stringify(value));
}
