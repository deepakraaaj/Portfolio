import type { AppBuild } from "@/lib/download/builds";

export class AssetUnavailable extends Error {
  constructor() {
    super("Download temporarily unavailable");
    this.name = "AssetUnavailable";
  }
}

const API = "https://api.github.com";
const LATEST_TTL_MS = 5 * 60_000;

type Asset = { id: number; name: string };
const latestCache = new Map<string, { at: number; assets: Asset[] }>();

export function __clearCache(): void {
  latestCache.clear();
}

async function latestAssets(build: AppBuild, token: string, fetchFn: typeof fetch): Promise<Asset[]> {
  const key = `${build.owner}/${build.repo}`;
  const hit = latestCache.get(key);
  if (hit && Date.now() - hit.at < LATEST_TTL_MS) return hit.assets;
  const res = await fetchFn(`${API}/repos/${key}/releases/latest`, {
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
    },
  });
  if (!res.ok) throw new AssetUnavailable();
  const body = (await res.json()) as { assets?: Asset[] };
  const assets = Array.isArray(body.assets) ? body.assets : [];
  latestCache.set(key, { at: Date.now(), assets });
  return assets;
}

// Only a signed CDN URL may reach the browser. A renamed repo answers 301 with an
// api.github.com URL, which would download GitHub JSON and burn an allowance.
function isSignedAssetUrl(location: string): boolean {
  try {
    const u = new URL(location);
    const host = u.hostname.toLowerCase();
    return u.protocol === "https:" && host !== "github.com" && !host.endsWith(".github.com");
  } catch {
    return false;
  }
}

// Errors are deliberately generic: never include URLs, repo paths or upstream messages.
export async function resolveAssetUrl(
  build: AppBuild,
  token: string,
  fetchFn: typeof fetch = fetch,
): Promise<string> {
  try {
    const assets = await latestAssets(build, token, fetchFn);
    const asset = assets.find((a) => build.asset.test(a.name));
    if (!asset) throw new AssetUnavailable();
    const res = await fetchFn(`${API}/repos/${build.owner}/${build.repo}/releases/assets/${asset.id}`, {
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/octet-stream",
        "X-GitHub-Api-Version": "2022-11-28",
      },
      redirect: "manual",
    });
    const location = res.headers.get("location");
    if ((res.status !== 302 && res.status !== 307) || !location || !isSignedAssetUrl(location))
      throw new AssetUnavailable();
    return location;
  } catch (e) {
    throw e instanceof AssetUnavailable ? e : new AssetUnavailable();
  }
}
