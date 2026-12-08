// Tiny client for Upstash Redis over its REST API (no extra packages). Used by /api/hit (records each visit)
// and the private visits page. Needs the env vars Vercel adds when you connect an Upstash Redis database to the
// project (Storage tab): KV_REST_API_URL + KV_REST_API_TOKEN (custom prefix "KV"), STORAGE_REST_API_URL +
// STORAGE_REST_API_TOKEN (prefix "STORAGE"), or UPSTASH_REDIS_REST_URL + UPSTASH_REDIS_REST_TOKEN.
// Files starting with "_" in /api are helpers, not routes.

const env = process.env;
const URL_ = env.KV_REST_API_URL || env.STORAGE_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
const TOKEN = env.KV_REST_API_TOKEN || env.STORAGE_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;

export const storeReady = () => Boolean(URL_ && TOKEN);

// Runs several Redis commands in one request: pipeline([['HINCRBY', 'k', 'f', '1'], …]) → [result, …]
export async function pipeline(commands) {
  const res = await fetch(URL_.replace(/\/$/, '') + '/pipeline', {
    method: 'POST',
    headers: { Authorization: `Bearer ${TOKEN}`, 'Content-Type': 'application/json' },
    body: JSON.stringify(commands),
  });
  if (!res.ok) throw new Error(`Redis ${res.status}`);
  return (await res.json()).map((r) => r.result);
}

// Keys
export const K = {
  regions: 'loc:regions', // hash: "US-OR" → page views
  cities: 'loc:cities', // hash: "Portland|OR|US" → page views
  recent: 'loc:recent', // list: newest page views first, as JSON
};
export const RECENT_MAX = 1000;
