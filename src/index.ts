import { OpenAPIHono, createRoute, z } from "@hono/zod-openapi";
import { swaggerUI } from "@hono/swagger-ui";
import { logger } from "hono/logger";
import { ClientTransaction } from "x-client-transaction-id";
import { getXDocument } from "./document-cache";

let transactionPromise: Promise<ClientTransaction> | undefined;

function getTransaction(): Promise<ClientTransaction> {
  transactionPromise ??= getXDocument()
    .then((document) => ClientTransaction.create(document))
    .catch((error) => {
      transactionPromise = undefined;
      throw error;
    });
  return transactionPromise;
}

const app = new OpenAPIHono();

app.use(logger());

const transactionIdRoute = createRoute({
  method: "get",
  path: "/x-client-transaction-id",
  request: {
    query: z.object({
      method: z.string().openapi({
        examples: ["GET", "POST"],
      }),
      pathname: z.string().openapi({
        examples: [
          "/graphql/HeWHY26ItCfUmm1e6ITjeA/UserTweets",
          "/graphql/1VOOyvKkiI3FMmkeDNxM9A/UserByScreenName",
        ],
      }),
    }),
  },
  responses: {
    200: {
      description: "Generated transaction ID",
      content: {
        "application/json": {
          schema: z.object({
            "x-client-transaction-id": z.string(),
          }),
        },
      },
    },
  },
});

app.openapi(transactionIdRoute, async (c) => {
  const { method, pathname } = c.req.valid("query");
  const transaction = await getTransaction();
  const xClientTransactionId = await transaction.generateTransactionId(
    method,
    pathname
  );
  return c.json(
    {
      "x-client-transaction-id": xClientTransactionId,
    },
    200
  );
});

app.doc("/doc", {
  openapi: "3.0.0",
  info: {
    version: "1.0.0",
    title: "X-Client-Transaction-ID Server",
  },
});

app.get("/ui", swaggerUI({ url: "/doc" }));

export default app;
