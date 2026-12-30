import { CustomCacheStorage } from "@b9g/cache";
import { MemoryCache } from "@b9g/cache/memory";
import { parseHTML } from "linkedom";
import { fetchXDocument } from "x-client-transaction-id";

const APP_SHELL_URL = "https://x.com/i/jf/";
const CACHE_NAME = "x-client-transaction-id";
const CACHE_TTL_SECONDS = 300;

interface CacheLike {
  match(request: Request): Promise<Response | undefined>;
  put(request: Request, response: Response): Promise<void>;
}

interface CacheStorageLike {
  open(name: string): Promise<CacheLike>;
}

function isCacheStorage(value: unknown): value is CacheStorageLike {
  return (
    typeof value === "object" &&
    value !== null &&
    "open" in value &&
    typeof value.open === "function"
  );
}

let fallbackCacheStorage: CacheStorageLike | undefined;

function getFallbackCacheStorage(): CacheStorageLike {
  fallbackCacheStorage ??= new CustomCacheStorage(
    (name) => new MemoryCache(name, { maxEntries: 1 })
  );
  return fallbackCacheStorage;
}

async function openCache(): Promise<CacheLike> {
  const root: unknown = globalThis;
  if (root && typeof root === "object" && "caches" in root) {
    const { caches } = root;
    if (isCacheStorage(caches)) {
      try {
        return await caches.open(CACHE_NAME);
      } catch {
        // Fall through to the in-memory fallback when the Cache API rejects
      }
    }
  }

  return getFallbackCacheStorage().open(CACHE_NAME);
}

async function readCachedHtml(cache: CacheLike): Promise<string | undefined> {
  try {
    const response = await cache.match(new Request(APP_SHELL_URL));
    return response ? await response.text() : undefined;
  } catch {
    return undefined;
  }
}

async function writeCachedHtml(cache: CacheLike, html: string): Promise<void> {
  try {
    await cache.put(
      new Request(APP_SHELL_URL),
      new Response(html, {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": `max-age=${CACHE_TTL_SECONDS}, s-maxage=${CACHE_TTL_SECONDS}`,
        },
      })
    );
  } catch {
    // Cache storage is best-effort; failures must not break ID generation
  }
}

async function loadXDocument(): Promise<Document> {
  const cache = await openCache();

  const cachedHtml = await readCachedHtml(cache);
  if (cachedHtml !== undefined) {
    // linkedom's Document is structurally compatible with the DOM Document used by x-client-transaction-id
    const document = parseHTML(cachedHtml).document as unknown as Document;
    return document;
  }

  const document = await fetchXDocument();
  await writeCachedHtml(cache, document.toString());
  return document;
}

let documentPromise: Promise<Document> | undefined;

export function getXDocument(): Promise<Document> {
  documentPromise ??= loadXDocument().catch((error) => {
    documentPromise = undefined;
    throw error;
  });
  return documentPromise;
}
