import type { z } from 'zod';

/** GET a JSON resource and validate it. Throws on network, HTTP or schema errors. */
export async function getJson<S extends z.ZodType>(
  url: string,
  schema: S,
  fetchImpl: typeof fetch = fetch,
): Promise<z.infer<S>> {
  const res = await fetchImpl(url, { headers: { Accept: 'application/json' } });
  if (!res.ok) throw new Error(`Request failed with ${res.status}`);
  const body: unknown = await res.json();
  return schema.parse(body);
}
