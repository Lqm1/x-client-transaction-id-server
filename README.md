# X-Client-Transaction-ID Server

A small API server that generates `x-client-transaction-id` values for a given HTTP method and pathname. Built with [Hono](https://hono.dev), it runs on [Bun](https://bun.sh), Docker, and Cloudflare Workers.

[![Deploy to Cloudflare](https://deploy.workers.cloudflare.com/button)](https://deploy.workers.cloudflare.com/?url=https://github.com/Lqm1/x-client-transaction-id-server)

## API

### `GET /x-client-transaction-id`

| Query parameter | Description  | Example                                            |
| --------------- | ------------ | -------------------------------------------------- |
| `method`        | HTTP method  | `GET`                                              |
| `pathname`      | URL pathname | `/graphql/1VOOyvKkiI3FMmkeDNxM9A/UserByScreenName` |

Both parameters are required.

```bash
curl "http://localhost:3000/x-client-transaction-id?method=GET&pathname=/graphql/1VOOyvKkiI3FMmkeDNxM9A/UserByScreenName"
```

```json
{
  "x-client-transaction-id": "generated-transaction-id-here"
}
```

### API documentation

- `GET /ui`: Swagger UI
- `GET /doc`: OpenAPI document

## Deployment

### Cloudflare Workers

Click the **Deploy to Cloudflare** button above. Cloudflare copies this repository to your GitHub or GitLab account and deploys it to Workers.

The server caches the X page it reads for 5 minutes using the Cache API. Cloudflare documents this API as having no effect on `*.workers.dev`, so connect a [custom domain](https://developers.cloudflare.com/workers/configuration/routing/custom-domains/) if you want caching.

### Docker

Run the pre-built image from GitHub Container Registry:

```bash
docker run -d --name x-client-transaction-id-server -p 3000:3000 ghcr.io/lqm1/x-client-transaction-id-server:master
```

Or build it yourself:

```bash
docker build -t x-client-transaction-id-server .
docker run -d --name x-client-transaction-id-server -p 3000:3000 x-client-transaction-id-server
```

The server will be available at http://localhost:3000.

## Development

Requires [Bun](https://bun.sh).

```bash
git clone https://github.com/Lqm1/x-client-transaction-id-server.git
cd x-client-transaction-id-server
bun install
bun run dev
```

The server starts at http://localhost:3000 and restarts when files change.

## License

MIT
