import "dotenv/config";
import { PaymenticClient } from "@fanth/paymentic-sdk";

const client = new PaymenticClient({
    pointId: process.env.PAYMENTIC_POINT_ID!,
    apiToken: process.env.PAYMENTIC_API_TOKEN!,
    signatureKey: process.env.PAYMENTIC_SIGNATURE_KEY!,
    sandbox: process.env.PAYMENTIC_IS_SANDBOX === "true",
});

const transaction = await client.transactions.create({
    title: "testowa transakcja",
    amount: "1.00",
    paymentMethod: "CARD",
    paymentChannel: "card-recurring",
    customer: {
        email: "john.doe@example.com",
    },
});

console.log(transaction);

const cardResponse = await client.cards.process(transaction.data.id, {
    tokenType: "SDK_CARD",
    token: "...",
    cardHolder: "John Doe",
    browser: {
        userAgent:
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/58.0.3029.110 Safari/537.3",
        language: "pl-PL",
        colorDepth: 24,
        screenWidth: 1920,
        screenHeight: 1080,
        timezoneOffset: -120,
        javaEnabled: false,
        javascriptEnabled: true,
    },
    tokenization: {
        customerReference: "customer_1",
        usage: "RECURRING",
        agreement: {
            label: "Plan Premium",
            frequency: "1D",
            initiationDate: "2026-10-13",
            expirationDate: "2027-10-13T23:59:59Z",
        },
    },
});

console.log(cardResponse);
