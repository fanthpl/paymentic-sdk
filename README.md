# @fanth/paymentic-sdk

TypeScript SDK for the [Paymentic REST API](https://docs.paymentic.com/api/v1.2/payment-api/paymentic-payment-api) ([docs](https://docs.paymentic.com/docs/intro)).

## Install

```bash
npm install @fanth/paymentic-sdk
```

With [pnpm](https://pnpm.io/):

```bash
pnpm add @fanth/paymentic-sdk
```

## Usage

See examples in [examples](./examples) directory.

```ts
import { PaymenticClient } from "@fanth/paymentic-sdk";

const client = new PaymenticClient({
    pointId: process.env.PAYMENTIC_POINT_ID!,
    apiToken: process.env.PAYMENTIC_API_TOKEN!,
    signatureKey: process.env.PAYMENTIC_SIGNATURE_KEY!,
    sandbox: process.env.PAYMENTIC_IS_SANDBOX === "true",
});

const transaction = await client.transactions.create({
    amount: "10.00",
    currency: "PLN",
    title: "Order #1",
});
```

### Webhook notifications

Use `parseWebhook` to verify and parse incoming Paymentic webhook calls. It checks the `X-Paymentic-Signature` header against the raw body and throws `PaymenticInvalidSignatureError` if it's missing or invalid.

```ts
// e.g. a Next.js route handler / any Request-based HTTP framework
export async function POST(request: Request) {
    const notification = await client.parseWebhook(request);

    if (notification.event === "PAYMENT.TRANSACTION_STATUS_CHANGED" && notification.status === "PAID") {
        // mark the order as paid
    }

    return new Response("OK", { status: 200 });
}
```

> Note: `parseWebhook` reads the body via `request.text()`, so pass it the raw `Request` before any other code consumes the body.

### Available methods

| Method                                 | Endpoint                                                                        |
| -------------------------------------- | ------------------------------------------------------------------------------- |
| `transactions.create(body)`            | `POST /payment/points/{pointId}/transactions`                                   |
| `transactions.list(params?)`           | `GET /payment/points/{pointId}/transactions`                                    |
| `transactions.get(transactionId)`      | `GET /payment/points/{pointId}/transactions/{transactionId}`                    |
| `transactions.capture(transactionId)`  | `PATCH /payment/points/{pointId}/transactions/{transactionId}/capture`          |
| `points.getChannels()`                 | `GET /payment/points/{pointId}/channels`                                        |
| `refunds.create(transactionId, body)`  | `POST /payment/points/{pointId}/transactions/{transactionId}/refunds`           |
| `refunds.get(transactionId, refundId)` | `GET /payment/points/{pointId}/transactions/{transactionId}/refunds/{refundId}` |
| `blik.process(transactionId, body)`    | `POST /payment/points/{pointId}/transactions/{transactionId}/blik`              |
| `blik.unregisterAlias(aliasId)`        | `DELETE /payment/points/{pointId}/blik/aliases/{aliasId}`                       |
| `cards.process(transactionId, body)`   | `POST /payment/points/{pointId}/transactions/{transactionId}/cards`             |
| `cards.listTokens(params?)`            | `GET /payment/points/{pointId}/cards/tokens`                                    |
| `cards.getToken(tokenId)`              | `GET /payment/points/{pointId}/cards/tokens/{tokenId}`                          |
| `cards.unregisterToken(tokenId)`       | `DELETE /payment/points/{pointId}/cards/tokens/{tokenId}`                       |
| `ping()`                               | `GET /payment/ping`                                                             |

> `createTransaction`, `getTransaction` and `getPointChannels` still work but are deprecated.

```ts
const { data, pagination } = await client.transactions.list({
    filter: { status: "PAID" },
    page: { number: 1, size: 25 },
});
```
