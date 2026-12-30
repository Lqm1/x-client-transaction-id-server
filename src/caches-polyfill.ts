import { CustomCacheStorage } from "@b9g/cache";
import { MemoryCache } from "@b9g/cache/memory";

globalThis.caches ??= new CustomCacheStorage((name) => new MemoryCache(name));
