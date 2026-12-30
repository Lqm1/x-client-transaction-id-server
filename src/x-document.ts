import "./caches-polyfill.js";
import { parseHTML } from "linkedom";
import { fetchXDocument } from "x-client-transaction-id";

const X_DOCUMENT_URL = "https://x.com/i/jf/";

export async function getXDocument(): Promise<Document> {
  const cache = await caches.open("x-document");

  const cached = await cache.match(X_DOCUMENT_URL);
  if (cached) {
    return parseHTML(await cached.text()).document;
  }

  const document = await fetchXDocument();
  await cache.put(
    X_DOCUMENT_URL,
    new Response(document.toString(), {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        // @b9g/cache only honors max-age
        "Cache-Control": "max-age=300, s-maxage=300",
      },
    })
  );
  return document;
}
