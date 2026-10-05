export type PaymentMethod = "BLIK" | "PBL" | "CARD" | "MW" | "PAYSAFE" | "PAYPAL" | "BNPL" | (string & {});

export interface PaymenticCart {
    name?: string | null;
    quantity?: number | null;
    unitPrice?: string | null;
    /** Required only when quantity > 1 */
    totalAmount?: string | null;
    type?: "PRODUCT" | "SHIPPING" | "DISCOUNT" | "SURCHARGE" | "GIFT_CARD" | null;
    productType?: "PHYSICAL" | "DIGITAL" | "SERVICE" | "VIRTUAL" | null;
    sku?: string | null;
}

export interface PaymenticCreateTransactionRequest {
    /** Amount in minor precision with up to 2 decimals */
    amount: string;
    /** ISO 4217 3-letter currency code. Defaults to PLN when omitted. */
    currency?: "PLN" | "EUR" | null;
    title: string;
    description?: string | null;
    externalReferenceId?: string | null;
    redirect?: {
        success?: string | null;
        failure?: string | null;
    } | null;
    customer?: {
        name?: string | null;
        email?: string | null;
        emailVerified?: boolean | null;
        phone?: string | null;
        phoneVerified?: boolean | null;
        /** ISO 3166-1 alpha-2 */
        country?: string | null;
        /** ISO 639-1 alpha-2 */
        locale?: string | null;
        ip?: string | null;
        userAgent?: string | null;
        fingerprint?: string | null;
    } | null;
    order?: {
        id?: string | null;
        shippingMethod?:
            | "VIRTUAL"
            | "TRACKED_DELIVERY"
            | "UNTRACKED_DELIVERY"
            | "IN_STORE_PICKUP"
            | "PARCEL_PICKUP"
            | "LOCKER_PICKUP"
            | "HYBRID"
            | "OTHER"
            | null;
        trackingNumber?: string | null;
        customerType?: "B2B" | "B2C" | null;
    } | null;
    billingAddress?: {
        firstName?: string | null;
        lastName?: string | null;
        street?: string | null;
        buildingNumber?: string | null;
        flat?: string | null;
        city?: string | null;
        region?: string | null;
        postalCode?: string | null;
        state?: string | null;
        /** ISO-3166-1 alpha-2 */
        country?: string | null;
        company?: string | null;
    } | null;
    shippingAddress?: {
        firstName?: string | null;
        lastName?: string | null;
        street?: string | null;
        buildingNumber?: string | null;
        flat?: string | null;
        city?: string | null;
        region?: string | null;
        postalCode?: string | null;
        state?: string | null;
        /** ISO-3166-1 alpha-2 */
        country?: string | null;
        company?: string | null;
    } | null;
    cart?: PaymenticCart[] | null;
    paymentMethod?: PaymentMethod | null;
    paymentChannel?: string | null;
    /**
     * Whitelist of payment methods (optionally narrowed to a specific channel) that the gateway will present to the customer.
     * Cannot be combined with hiddenPaymentMethods, paymentMethod or paymentChannel.
     * When paymentChannel is null, all channels of that method are allowed.
     */
    allowedPaymentMethods?:
        | {
              paymentMethod: PaymentMethod;
              paymentChannel?: string | null;
          }[]
        | null;
    /**
     * List of payment methods (optionally narrowed to a specific channel) that the gateway will hide from the customer.
     * Cannot be combined with allowedPaymentMethods, paymentMethod or paymentChannel.
     * When paymentChannel is null, all channels of that method are hidden.
     */
    hiddenPaymentMethods?:
        | {
              paymentMethod: PaymentMethod;
              paymentChannel?: string | null;
          }[]
        | null;
    /** If true, store customer payment instrument for recurring transactions. */
    createRegistration?: boolean | null;
    whitelabel?: boolean | null;
    autoCapture?: boolean | null;
    expiresAt?: string | null;
}

export interface PaymenticCreateTransactionResponse {
    data: {
        /** Transaction ID */
        id: string;
        /** Transaction URL */
        redirectUrl: string;
        whitelabel?: object | null;
    };
}

export interface PaymenticGetPointChannelsResponse {
    data: {
        /** Channel ID, e.g. "mbank" */
        id: string;
        /** Whether the channel is available for use */
        available: boolean;
        method: PaymentMethod;
        name: string;
        image: {
            default?: string | null;
        };
        /** Minimum and maximum transaction amount */
        amount: {
            minimum: string;
            maximum: string;
        };
        aliases?: string[] | null;
        /** ISO 4217 3-letter currency codes */
        currencies: string[];
        commission: {
            value?: string | null;
            minimum?: string | null;
            /** Whether commission is fixed */
            fixed?: string | null;
        };
        authorization: {
            type: ("REDIRECT" | "MULTI_FACTOR" | "SCAN_CODE" | "APP_NOTIFICATION")[];
        };
        paymentType: "INSTANT" | "PRE_AUTHORIZATION" | "OFFLINE";
        compliance?:
            | {
                  id: string;
                  type: "DISPLAYABLE" | "ACCEPTABLE";
                  required: boolean;
                  checked?: boolean | null;
                  content: {
                      text?: string;
                      html?: string;
                      markdown?: string;
                  };
                  links: {
                      id: string;
                      label: string;
                      url: string;
                  }[];
              }[]
            | null;
        enablingAt?: string | null;
        disablingAt?: string | null;
    }[];
}

export interface PaymenticGetTransactionDetailsResponse {
    data: {
        /** Transaction ID */
        id: string;
        status: PaymenticTransactionStatus;
        /** Transaction amount as a string-encoded decimal */
        amount: string;
        /** ISO 4217 3-letter currency code */
        currency: string;
        title: string;
        commission?: string | null;
        description?: string | null;
        customer: PaymenticCreateTransactionRequest["customer"];
        order: PaymenticCreateTransactionRequest["order"];
        billingAddress?: PaymenticCreateTransactionRequest["billingAddress"];
        shippingAddress?: PaymenticCreateTransactionRequest["shippingAddress"];
        externalReferenceId?: string | null;
        redirect: {
            success?: string | null;
            failure?: string | null;
        };
        paymentMethod?: PaymentMethod | null;
        paymentChannel?: string | null;
        whitelabel: boolean;
        cart?: PaymenticCart[] | null;
        autoCapture: boolean;
        isCaptured: boolean;
        capturedAt?: string | null;
        paidAt?: string | null;
        createdAt?: string | null;
        expiresAt?: string | null;
    };
}

interface PaymenticWebhookEnvelope {
    /** From the X-Paymentic-Notification-Id header, use for idempotency */
    notificationId: string;
    /** From the X-Paymentic-Time header */
    time: string;
}

export interface PaymenticTransactionStatusChangedNotification extends PaymenticWebhookEnvelope {
    event: "PAYMENT.TRANSACTION_STATUS_CHANGED";
    transactionId: string;
    pointId: string;
    status: "CREATED" | "PENDING" | "PAID" | "CANCELED" | "EXPIRED" | "FAILED";
    amount: string;
    currency: "PLN" | "EUR";
    commission?: string | null;
    externalReferenceId?: string | null;
    paymentMethod?: PaymentMethod | null;
    paymentChannel?: string | null;
}

export interface PaymenticBlikAliasStatusChangedNotification extends PaymenticWebhookEnvelope {
    event: "PAYMENT.BLIK_ALIAS_STATUS_CHANGED";
    aliasId: string;
    pointId: string;
    status: "CREATED" | "ACTIVE" | "UNREGISTERED" | "EXPIRED";
    type: "UID" | "PAYID";
    value: string;
    expiresAt?: string | null;
}

export interface PaymenticRefundStatusChangedNotification extends PaymenticWebhookEnvelope {
    event: "PAYMENT.REFUND_STATUS_CHANGED";
    refundId: string;
    transactionId: string;
    pointId: string;
    status: "CREATED" | "ACCEPTED" | "PENDING" | "DONE" | "REJECTED" | "CANCELLED";
    amount: string;
    externalReferenceId?: string | null;
}

export interface PaymenticTransactionBlikStatusChangedNotification extends PaymenticWebhookEnvelope {
    event: "PAYMENT.TRANSACTION_BLIK_STATUS_CHANGED";
    transactionId: string;
    actionId: string;
    externalStatus:
        | "BLIK_AUTHORIZED"
        | "BLIK_CUSTOMER_DECLINED"
        | "BLIK_SYSTEM_DECLINED"
        | "BLIK_INSUFFICIENT_FUNDS"
        | "BLIK_TIMEOUT"
        | "BLIK_CUSTOMER_LIMIT";
    externalId: string;
}

export type PaymenticWebhookNotification =
    | PaymenticTransactionStatusChangedNotification
    | PaymenticBlikAliasStatusChangedNotification
    | PaymenticRefundStatusChangedNotification
    | PaymenticTransactionBlikStatusChangedNotification;

export type PaymenticWebhookEvent = PaymenticWebhookNotification["event"];

export type PaymenticTransactionStatus = "CREATED" | "PENDING" | "PAID" | "FAILED" | "EXPIRED";
export type PaymenticRefundStatus = "CREATED" | "ACCEPTED" | "PENDING" | "DONE" | "REJECTED" | "CANCELLED";

export interface PaymenticGetTransactionsParams {
    filter?: {
        status?: PaymenticTransactionStatus;
        amount?: string;
        externalReferenceId?: string;
        orderId?: string;
        customerName?: string;
        customerEmail?: string;
        blikId?: string;
        cardBin?: string;
        providerId?: string;
        /** Date range in format: YYYY-MM-DDTHH:MM:SSZ,YYYY-MM-DDTHH:MM:SSZ */
        createdAt?: string;
        /** Date range in format: YYYY-MM-DDTHH:MM:SSZ,YYYY-MM-DDTHH:MM:SSZ */
        paidAt?: string;
    };
    query?: {
        /** Full-text search across all searchable fields */
        full?: string;
        customerName?: string;
        customerEmail?: string;
        title?: string;
    };
    page?: {
        number?: number;
        /** 1-100 */
        size?: number;
    };
}

export interface PaymenticGetTransactionsResponse {
    data: {
        id: string;
        status: PaymenticTransactionStatus;
        amount: string;
        title: string;
        commission?: string | null;
        customerName?: string | null;
        customerEmail?: string | null;
        externalReferenceId?: string | null;
        paymentMethod?: PaymentMethod | null;
        paymentChannel?: string | null;
        orderId?: string | null;
        blikId?: string | null;
        cardBin?: string | null;
        paidAt?: string | null;
        createdAt?: string | null;
    }[];
    pagination: {
        page: number;
        pageSize: number;
        total: number;
        totalPages: number;
        from: number | null;
        to: number | null;
        links: {
            first: string | null;
            prev: string | null;
            next: string | null;
            last: string | null;
        };
    };
}

export interface PaymenticCreateRefundRequest {
    /** Amount in minor precision with up to 2 decimals */
    amount: string;
    reason?: string | null;
    externalReferenceId?: string;
}

export interface PaymenticCreateRefundResponse {
    data: {
        id: string;
        status: PaymenticRefundStatus;
    };
}

export interface PaymenticGetRefundResponse {
    data: {
        id: string;
        status: PaymenticRefundStatus;
        amount: string;
        reason?: string | null;
        externalReferenceId?: string | null;
        createdAt?: string | null;
        updatedAt?: string | null;
    };
}

export interface PaymenticProcessBlikRequest {
    type: "CODE" | "ALIAS";
    /** 6-digit BLIK code */
    code: string;
    alias?: {
        value: string;
        label?: string;
        appId?: string;
    };
}

export interface PaymenticProcessBlikResponse {
    data: {
        actionId: string;
        alias?: object | null;
    };
}

export interface PaymenticProcessCardRequest {
    tokenType: "SDK_CARD" | "SDK_GOOGLE_PAY" | "SDK_APPLE_PAY" | "GOOGLE_PAY" | "APPLE_PAY";
    /** One-time card token issued by the CARD-CDE SDK */
    token: string;
    /** Required for SDK_CARD */
    cardHolder?: string | null;
    /** Payer browser data for 3-D Secure (EMV 3DS) */
    browser: {
        userAgent: string;
        language: string;
        colorDepth: 1 | 4 | 8 | 15 | 16 | 24 | 30 | 32 | 48;
        screenWidth: number;
        screenHeight: number;
        timezoneOffset: number;
        javaEnabled: boolean;
        javascriptEnabled: boolean;
    };
}

export interface PaymenticProcessCardResponse {
    data: {
        actionId?: string | null;
        status: "CREATED" | "PENDING" | "PAID" | "SETTLED" | "FAILED" | "CANCELED";
        /** 3DS challenge for the payer, null when nothing is left to do */
        nextAction?: {
            type: string;
            method: string;
            url: string;
            form?: object | null;
            contentType?: string | null;
            raw?: string | null;
        } | null;
    };
}

export interface PaymenticPingResponse {
    data: {
        message: string;
        environment: "production" | "sandbox";
        tokenId: string;
        clientId: string;
        version: string;
        scopes: string[];
    };
}
