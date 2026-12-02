// Server-side client for the Go back. Only ever runs on the front server:
// the browser never sees the back's URL.

const BACK_URL = (process.env.TISSEO_FRONT_BACK_URL ?? "http://localhost:8080").replace(/\/+$/, "");
const TIMEOUT_MS = 3000;

export type Stop = { id: string; name: string };

export class BackError extends Error {}

async function get(path: string): Promise<Response> {
  try {
    return await fetch(BACK_URL + path, { signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (e) {
    throw new BackError(`Back injoignable (${(e as Error).message})`);
  }
}

async function getJson<T>(path: string): Promise<T | null> {
  const res = await get(path);
  if (res.status === 404) return null;
  if (!res.ok) throw new BackError(`Le back a répondu ${res.status} sur ${path}`);
  return (await res.json()) as T;
}

export const listStops = async (): Promise<Stop[]> => (await getJson<Stop[]>("/stops/")) ?? [];

export const listPasses = (id: string): Promise<string[] | null> =>
  getJson<string[]>(`/stop/${encodeURIComponent(id)}`);

/** Name of the back instance that answered, or null if unreachable / unset. */
export async function backName(): Promise<string | null> {
  try {
    const res = await get("/server");
    if (!res.ok) return null;
    // The back serves the name as a bare string, possibly JSON-quoted.
    const text = (await res.text()).trim();
    return text.replace(/^"|"$/g, "") || null;
  } catch {
    return null;
  }
}
