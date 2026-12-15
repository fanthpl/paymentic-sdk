export type PaymentMethod = "BLIK" | "PBL" | "CARD" | "MW" | "PAYSAFE" | "PAYPAL" | "BNPL" | "MOBILE_WALLET" | (string & {});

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
        | "BLIK_CODE_NOT_FOUND"
        | "BLIK_CODE_EXPIRED"
        | "BLIK_SYSTEM_DECLINED"
        | "BLIK_CUSTOMER_DECLINED"
        | "BLIK_INSUFFICIENT_FUNDS"
        | "BLIK_TIMEOUT"
        | "BLIK_CUSTOMER_LIMIT"
        | "BLIK_ALIAS_NONUNIQUE"
        | "BLIK_PAYID_NOT_SUPPORTED"
        | "BLIK_ALIAS_ALREADY_EXISTS"
        | "BLIK_SECURITY_DECLINED"
        | "BLIK_ERROR";
    externalId: string;
}

export interface PaymenticCardTokenStatusChangedNotification extends PaymenticWebhookEnvelope {
    event: "PAYMENT.CARD_TOKEN_STATUS_CHANGED";
    tokenId: string;
    pointId: string;
    status: PaymenticCardTokenStatus;
    usage: PaymenticCardTokenUsage;
    customerReference: string;
    expiresAt?: string | null;
}

export type PaymenticWebhookNotification =
    | PaymenticTransactionStatusChangedNotification
    | PaymenticBlikAliasStatusChangedNotification
    | PaymenticRefundStatusChangedNotification
    | PaymenticTransactionBlikStatusChangedNotification
    | PaymenticCardTokenStatusChangedNotification;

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
    pagination: PaymenticPagination;
}

export interface PaymenticPagination {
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
    /** 6-digit BLIK code. Required for CODE. */
    code?: string;
    /** PAYID registration only. */
    refuseNoPayId?: boolean | null;
    /** Alias to register (type CODE) or charge (type ALIAS). */
    alias?: {
        /** UID requires channel `blik-oneclick`, PAYID `blik-recurring`. */
        type?: "UID" | "PAYID";
        value: string;
        /** Required for registration. */
        label?: string;
        /** UID only. */
        appId?: string;
        /** PAYID charge only. Processes the payment immediately. */
        noDelay?: boolean | null;
        /** Required for PAYID registration. PLN only. */
        autopayment?: {
            /** A - fixed amount */
            model: "A";
            /** Number (1-999) followed by D(ay), W(eek), M(onth) or Y(ear), e.g. "1M" */
            frequency: string;
            /** Amount of a single charge */
            limitAmount: string;
            /** Maximum total of all charges */
            totalLimitAmount: string;
            /** First charge date (YYYY-MM-DD). Defaults to today. */
            initiationDate?: string | null;
            expirationDate: string;
        };
    };
}

export interface PaymenticProcessBlikResponse {
    data: {
        actionId: string;
        alias?: object | null;
    };
}

export type PaymenticCardTokenStatus = "CREATED" | "ACTIVE" | "EXPIRED" | "UNREGISTERED";
export type PaymenticCardTokenUsage = "ONE_CLICK" | "RECURRING" | "UNSCHEDULED";

export interface PaymenticProcessCardRequest {
    tokenType: "SDK_CARD" | "SDK_GOOGLE_PAY" | "SDK_APPLE_PAY" | "CARD";
    /** One-time token from the card SDK. Required for SDK_* types. */
    token?: string;
    /** Stored card token id. Required for CARD. */
    tokenId?: string;
    /** MIT - merchant initiated charge. Required for CARD. */
    initiationType?: "MIT";
    /** Required for SDK_CARD */
    cardHolder?: string | null;
    /** Stores the card (SDK_CARD only). */
    tokenization?: {
        /** Your customer identifier */
        customerReference: string;
        /** Requires the matching card-* channel */
        usage: PaymenticCardTokenUsage;
        /** Required for RECURRING and UNSCHEDULED */
        agreement?: {
            label: string;
            /** Required for RECURRING, forbidden for UNSCHEDULED */
            frequency?: "1D" | "1W" | "2W" | "1M" | "3M" | "6M" | "1Y";
            /** First charge date (YYYY-MM-DD), RECURRING only. Defaults to today. */
            initiationDate?: string | null;
            /** Omit for no end date */
            expirationDate?: string | null;
        };
    };
    /** EMV 3-D Secure challenge presentation */
    challenge?: {
        /** REDIRECT (default) or 3DS_SDK */
        type?: "3DS_SDK" | "REDIRECT";
        /** REDIRECT only. Defaults to the transaction redirect URLs. */
        returnUrl?: string | null;
    };
    /** Payer browser data for 3-D Secure (EMV 3DS). Required for SDK_* token types. */
    browser?: {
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
            type: "REDIRECT" | "3DS_SDK";
            method: "GET" | "POST";
            url: string;
            form?: object | null;
            contentType?: string | null;
            raw?: string | null;
        } | null;
        /** Card token created with `tokenization`, or null */
        cardToken?: {
            id: string;
            status: PaymenticCardTokenStatus;
            usage: PaymenticCardTokenUsage;
        } | null;
    };
}

export interface PaymenticCardToken {
    id: string;
    status: PaymenticCardTokenStatus;
    usage: PaymenticCardTokenUsage;
    customerReference: string;
    card: {
        brand?: string | null;
        last4?: string | null;
        expiryMonth?: number | null;
        expiryYear?: number | null;
        /** ISO 3166-1 alpha-2 */
        issuerCountry?: string | null;
        fundingType?: "DEBIT" | "CREDIT" | "PREPAID" | null;
    };
    /** Agreement of a RECURRING or UNSCHEDULED token, null for ONE_CLICK */
    agreement?: {
        label: string;
        frequency?: string | null;
        initiationDate?: string | null;
        expirationDate?: string | null;
    } | null;
    createdAt: string;
}

export interface PaymenticGetCardTokensParams {
    filter?: {
        /** ACTIVE when omitted */
        status?: PaymenticCardTokenStatus;
        customerReference?: string;
    };
    page?: {
        number?: number;
        /** 1-100 */
        size?: number;
    };
}

export interface PaymenticGetCardTokensResponse {
    data: PaymenticCardToken[];
    pagination: PaymenticPagination;
}

export interface PaymenticGetCardTokenResponse {
    data: PaymenticCardToken;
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

export type PaymenticMessagePriority = "LOW" | "MEDIUM" | "HIGH";
export type PaymenticMessageSource = "WEB" | "API" | "SYSTEM";

export interface PaymenticSendSmsRequest {
    /** Alphanumeric sender ID (max 11 characters). Omitted - client default sender. */
    sender?: string | null;
    /** Recipient number in E.164 format */
    recipient: string;
    text: string;
    /** Enforce unicode encoding (UCS-2) */
    unicode?: boolean | null;
    /** Max 36 characters */
    externalReferenceId?: string | null;
    priority?: PaymenticMessagePriority | null;
}

export interface PaymenticSmsMessage {
    id: string;
    status: "QUEUED" | "SENT" | "DELIVERED" | "FAILED";
    sender?: string | null;
    recipient: string;
    text: string;
    segmentsCount: number;
    /** Net cost charged to the wallet */
    totalCost: string;
    source: PaymenticMessageSource;
    priority: PaymenticMessagePriority;
    externalReferenceId?: string | null;
    createdAt: string;
    sentAt?: string | null;
    deliveredAt?: string | null;
}

export interface PaymenticSmsMessageResponse {
    data: PaymenticSmsMessage;
}

export interface PaymenticEmailAttachment {
    filename: string;
    /** Base64 encoded file */
    content: string;
    contentType: string;
    disposition?: "ATTACHMENT" | "INLINE" | null;
    /** Required for INLINE */
    contentId?: string | null;
}

export interface PaymenticSendEmailRequest {
    /** Address on a verified domain of the client */
    from: string;
    fromName?: string | null;
    to: string[];
    cc?: string[] | null;
    bcc?: string[] | null;
    replyTo?: string[] | null;
    subject: string;
    /** Required without text */
    html?: string | null;
    /** Required without html */
    text?: string | null;
    headers?: Record<string, string> | null;
    attachments?: PaymenticEmailAttachment[] | null;
    metadata?: Record<string, unknown> | null;
    /** Max 36 characters */
    externalReferenceId?: string | null;
    priority?: PaymenticMessagePriority | null;
}

export interface PaymenticEmailRecipient {
    email: string;
    type: "TO" | "CC" | "BCC";
    status: "QUEUED" | "SENT" | "DELIVERED" | "DELAYED" | "BOUNCED" | "COMPLAINED" | "SUPPRESSED" | "FAILED";
    /** Covered by the free monthly quota */
    isFree: boolean;
    bounceType?: "PERMANENT" | "TRANSIENT" | "UNDETERMINED" | null;
    bounceSubType?:
        | "GENERAL"
        | "NO_EMAIL"
        | "SUPPRESSED"
        | "ON_SUPPRESSION_LIST"
        | "MAILBOX_FULL"
        | "MESSAGE_TOO_LARGE"
        | "CONTENT_REJECTED"
        | "ATTACHMENT_REJECTED"
        | "UNDETERMINED"
        | null;
    deliveredAt?: string | null;
    bouncedAt?: string | null;
    complainedAt?: string | null;
}

export interface PaymenticEmailMessage {
    id: string;
    status: "QUEUED" | "SENT" | "PARTIALLY_DELIVERED" | "DELIVERED" | "FAILED";
    from: string;
    fromName?: string | null;
    replyTo: string[];
    subject: string;
    recipients: PaymenticEmailRecipient[];
    recipientsCount: number;
    freeRecipientsCount: number;
    billableRecipientsCount: number;
    attachmentsCount: number;
    attachmentsBillableMb: number;
    /** Net */
    recipientsCost: string;
    /** Net */
    attachmentsCost: string;
    /** Net, charged to the wallet */
    totalCost: string;
    source: PaymenticMessageSource;
    priority: PaymenticMessagePriority;
    externalReferenceId?: string | null;
    metadata?: Record<string, unknown> | null;
    failureCode?:
        | "SENDING_PAUSED"
        | "DOMAIN_SENDING_PAUSED"
        | "PROVIDER_LIMIT"
        | "PROVIDER_UNAVAILABLE"
        | "OUTCOME_UNKNOWN"
        | "REJECTED"
        | "SEND_ERROR"
        | "DOMAIN_NOT_VERIFIED"
        | "ATTACHMENTS_MISSING"
        | "EXPIRED"
        | null;
    createdAt: string;
    sentAt?: string | null;
    failedAt?: string | null;
}

export interface PaymenticEmailMessageResponse {
    data: PaymenticEmailMessage;
}

export type PaymenticEmailSuppressionReason = "BOUNCE" | "COMPLAINT" | "MANUAL" | "UNSUBSCRIBE";

export interface PaymenticEmailSuppression {
    id: string;
    email: string;
    reason: PaymenticEmailSuppressionReason;
    isAddedByClient: boolean;
    isRemovable: boolean;
    createdAt: string;
}

export interface PaymenticEmailSuppressionResponse {
    data: PaymenticEmailSuppression;
}

export interface PaymenticAddEmailSuppressionsResponse {
    data: {
        added: PaymenticEmailSuppression[];
        existing: PaymenticEmailSuppression[];
    };
}

export interface PaymenticListEmailSuppressionsParams {
    reason?: PaymenticEmailSuppressionReason;
    /** Exact address */
    email?: string;
    page?: number;
    perPage?: number;
}

export interface PaymenticListEmailSuppressionsResponse {
    data: PaymenticEmailSuppression[];
    meta: {
        currentPage: number;
        perPage: number;
        total: number;
        lastPage: number;
    };
}
