import axios, { AxiosError, type AxiosInstance } from "axios";
import crypto from "crypto";
import type {
    PaymenticAddEmailSuppressionsResponse,
    PaymenticEmailMessageResponse,
    PaymenticEmailSuppressionResponse,
    PaymenticListEmailSuppressionsParams,
    PaymenticListEmailSuppressionsResponse,
    PaymenticSendEmailRequest,
    PaymenticSendSmsRequest,
    PaymenticSmsMessageResponse,
    PaymenticCreateRefundRequest,
    PaymenticCreateRefundResponse,
    PaymenticCreateTransactionRequest,
    PaymenticCreateTransactionResponse,
    PaymenticGetCardTokenResponse,
    PaymenticGetCardTokensParams,
    PaymenticGetCardTokensResponse,
    PaymenticGetPointChannelsResponse,
    PaymenticGetRefundResponse,
    PaymenticGetTransactionDetailsResponse,
    PaymenticGetTransactionsParams,
    PaymenticGetTransactionsResponse,
    PaymenticPingResponse,
    PaymenticProcessBlikRequest,
    PaymenticProcessBlikResponse,
    PaymenticProcessCardRequest,
    PaymenticProcessCardResponse,
    PaymenticWebhookEvent,
    PaymenticWebhookNotification,
} from "./types.js";

export interface PaymenticConfig {
    /** Required only for payment endpoints (transactions, refunds, points, blik, cards). */
    pointId?: string;
    apiToken: string;
    signatureKey: string;
    sandbox: boolean;
}

function idempotencyHeaders(idempotencyKey?: string): Record<string, string> {
    return idempotencyKey ? { "X-Idempotency-Key": idempotencyKey } : {};
}

export class PaymenticInvalidSignatureError extends Error {
    constructor() {
        super("Invalid Paymentic webhook signature");
    }
}

export class PaymenticClient {
    private readonly api: AxiosInstance;
    private readonly baseUrl: string;

    constructor(private readonly config: PaymenticConfig) {
        this.baseUrl = this.config.sandbox ? "https://api.sandbox.paymentic.com/v1_2" : "https://api.paymentic.com/v1_2";
        this.api = axios.create({
            baseURL: this.baseUrl,
            headers: {
                Authorization: `Bearer ${this.config.apiToken}`,
            },
        });
        this.api.interceptors.response.use(
            (response) => response,
            (error: AxiosError) => {
                console.error({ message: "Paymentic API error", errorResponse: JSON.stringify(error.response?.data) });
                throw error;
            }
        );
    }

    readonly transactions = {
        create: async (body: PaymenticCreateTransactionRequest): Promise<PaymenticCreateTransactionResponse> => {
            const response = await this.api.post<PaymenticCreateTransactionResponse>(this.pointPath("/transactions"), body);
            return response.data;
        },

        /** Lists transactions of the configured point, nested params serialize to e.g. filter[status]=PAID. */
        list: async (params: PaymenticGetTransactionsParams = {}): Promise<PaymenticGetTransactionsResponse> => {
            const response = await this.api.get<PaymenticGetTransactionsResponse>(this.pointPath("/transactions"), { params });
            return response.data;
        },

        /** Fetches details of a single transaction. */
        get: async (transactionId: string): Promise<PaymenticGetTransactionDetailsResponse> => {
            const response = await this.api.get<PaymenticGetTransactionDetailsResponse>(
                this.pointPath(`/transactions/${transactionId}`)
            );
            return response.data;
        },

        /** Captures a paid transaction (when created with autoCapture: false). */
        capture: async (transactionId: string): Promise<void> => {
            await this.api.patch(this.pointPath(`/transactions/${transactionId}/capture`));
        },
    };

    readonly refunds = {
        create: async (transactionId: string, body: PaymenticCreateRefundRequest): Promise<PaymenticCreateRefundResponse> => {
            const response = await this.api.post<PaymenticCreateRefundResponse>(
                this.pointPath(`/transactions/${transactionId}/refunds`),
                body
            );
            return response.data;
        },

        get: async (transactionId: string, refundId: string): Promise<PaymenticGetRefundResponse> => {
            const response = await this.api.get<PaymenticGetRefundResponse>(
                this.pointPath(`/transactions/${transactionId}/refunds/${refundId}`)
            );
            return response.data;
        },
    };

    readonly points = {
        /** Lists payment channels available for the configured point. */
        getChannels: async (): Promise<PaymenticGetPointChannelsResponse> => {
            const response = await this.api.get<PaymenticGetPointChannelsResponse>(this.pointPath("/channels"));
            return response.data;
        },
    };

    readonly blik = {
        /** Processes a whitelabel BLIK payment using a 6-digit code or alias. */
        process: async (transactionId: string, body: PaymenticProcessBlikRequest): Promise<PaymenticProcessBlikResponse> => {
            const response = await this.api.post<PaymenticProcessBlikResponse>(
                this.pointPath(`/transactions/${transactionId}/blik`),
                body
            );
            return response.data;
        },

        /** Unregisters an ACTIVE BLIK alias. */
        unregisterAlias: async (aliasId: string): Promise<void> => {
            await this.api.delete(this.pointPath(`/blik/aliases/${aliasId}`));
        },
    };

    readonly cards = {
        /** Processes a card payment using a token. Check data.nextAction for a 3DS challenge. */
        process: async (transactionId: string, body: PaymenticProcessCardRequest): Promise<PaymenticProcessCardResponse> => {
            const response = await this.api.post<PaymenticProcessCardResponse>(
                this.pointPath(`/transactions/${transactionId}/cards`),
                body
            );
            return response.data;
        },

        /** Lists stored card tokens of the configured point (ACTIVE by default). */
        listTokens: async (params: PaymenticGetCardTokensParams = {}): Promise<PaymenticGetCardTokensResponse> => {
            const response = await this.api.get<PaymenticGetCardTokensResponse>(this.pointPath("/cards/tokens"), { params });
            return response.data;
        },

        /** Fetches a stored card token in any status. */
        getToken: async (tokenId: string): Promise<PaymenticGetCardTokenResponse> => {
            const response = await this.api.get<PaymenticGetCardTokenResponse>(this.pointPath(`/cards/tokens/${tokenId}`));
            return response.data;
        },

        /** Unregisters an ACTIVE card token. */
        unregisterToken: async (tokenId: string): Promise<void> => {
            await this.api.delete(this.pointPath(`/cards/tokens/${tokenId}`));
        },
    };

    readonly sms = {
        /** Sends a single SMS. A retry with the same idempotencyKey within 2h returns the same message without re-charging. */
        send: async (body: PaymenticSendSmsRequest, idempotencyKey?: string): Promise<PaymenticSmsMessageResponse> => {
            const response = await this.api.post<PaymenticSmsMessageResponse>("/messaging/sms/messages", body, {
                headers: idempotencyHeaders(idempotencyKey),
            });
            return response.data;
        },

        get: async (messageId: string): Promise<PaymenticSmsMessageResponse> => {
            const response = await this.api.get<PaymenticSmsMessageResponse>(`/messaging/sms/messages/${messageId}`);
            return response.data;
        },
    };

    readonly email = {
        /** Sends an email. A retry with the same idempotencyKey within 24h returns the same message without re-charging. */
        send: async (body: PaymenticSendEmailRequest, idempotencyKey?: string): Promise<PaymenticEmailMessageResponse> => {
            const response = await this.api.post<PaymenticEmailMessageResponse>("/messaging/email/messages", body, {
                headers: idempotencyHeaders(idempotencyKey),
            });
            return response.data;
        },

        get: async (messageId: string): Promise<PaymenticEmailMessageResponse> => {
            const response = await this.api.get<PaymenticEmailMessageResponse>(`/messaging/email/messages/${messageId}`);
            return response.data;
        },

        suppressions: {
            /** Blocks the given addresses. */
            add: async (emails: string[]): Promise<PaymenticAddEmailSuppressionsResponse> => {
                const response = await this.api.post<PaymenticAddEmailSuppressionsResponse>("/messaging/email/suppressions", {
                    emails,
                });
                return response.data;
            },

            list: async (params: PaymenticListEmailSuppressionsParams = {}): Promise<PaymenticListEmailSuppressionsResponse> => {
                const response = await this.api.get<PaymenticListEmailSuppressionsResponse>("/messaging/email/suppressions", {
                    params,
                });
                return response.data;
            },

            /** Unblocks an address. */
            remove: async (email: string): Promise<PaymenticEmailSuppressionResponse> => {
                const response = await this.api.delete<PaymenticEmailSuppressionResponse>("/messaging/email/suppressions", {
                    params: { email },
                });
                return response.data;
            },

            /** Unblocks an address by suppression ID. */
            removeById: async (suppressionId: string): Promise<PaymenticEmailSuppressionResponse> => {
                const response = await this.api.delete<PaymenticEmailSuppressionResponse>(
                    `/messaging/email/suppressions/${suppressionId}`
                );
                return response.data;
            },
        },
    };

    /** Checks connectivity and returns info about the API token. */
    async ping(): Promise<PaymenticPingResponse> {
        const response = await this.api.get<PaymenticPingResponse>("/payment/ping");
        return response.data;
    }

    /** @deprecated Use `transactions.create` instead. */
    createTransaction(body: PaymenticCreateTransactionRequest): Promise<PaymenticCreateTransactionResponse> {
        return this.transactions.create(body);
    }

    /** @deprecated Use `transactions.get` instead. */
    getTransaction(transactionId: string): Promise<PaymenticGetTransactionDetailsResponse> {
        return this.transactions.get(transactionId);
    }

    /** @deprecated Use `points.getChannels` instead. */
    getPointChannels(): Promise<PaymenticGetPointChannelsResponse> {
        return this.points.getChannels();
    }

    private pointPath(path: string): string {
        if (!this.config.pointId) {
            throw new Error("Paymentic pointId is required for payment endpoints");
        }
        return `/payment/points/${this.config.pointId}${path}`;
    }

    private isValidSignature(payload: string, signature: string): boolean {
        // in php: base64_encode(hash_hmac('sha512', $payload, $signatureKey, true));
        const expected = crypto.createHmac("sha512", this.config.signatureKey).update(payload, "utf8").digest("base64");

        const expectedBuffer = Buffer.from(expected);
        const signatureBuffer = Buffer.from(signature);

        // Length check guards timingSafeEqual, which throws on mismatched lengths
        if (expectedBuffer.length !== signatureBuffer.length) {
            return false;
        }

        return crypto.timingSafeEqual(expectedBuffer, signatureBuffer);
    }

    /**
     * Verifies and parses an incoming Paymentic webhook request.
     * Throws PaymenticInvalidSignatureError if the signature does not match.
     */
    async parseWebhook(request: Request): Promise<PaymenticWebhookNotification> {
        const event = request.headers.get("x-paymentic-event") as PaymenticWebhookEvent;
        const notificationId = request.headers.get("x-paymentic-notification-id") ?? "";
        const time = request.headers.get("x-paymentic-time") ?? "";
        const signature = request.headers.get("x-paymentic-signature") ?? "";
        // User-Agent is "Paymentic/<version>", e.g. "Paymentic/1.1"
        const version = (request.headers.get("user-agent") ?? "").split("/")[1] ?? "";

        const rawBody = await request.text();
        const signaturePayload = `${event}|${version}|${rawBody}|${notificationId}|${time}`;
        if (!this.isValidSignature(signaturePayload, signature)) {
            throw new PaymenticInvalidSignatureError();
        }

        const body = JSON.parse(rawBody);
        return { ...body, event, notificationId, time };
    }
}
