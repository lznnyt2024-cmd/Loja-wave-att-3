import { logger } from "./logger";

const ABACATEPAY_BASE_URL = "https://api.abacatepay.com/v1";

interface AbacatePayProductInput {
  externalId: string;
  name: string;
  description?: string;
  quantity: number;
  price: number;
}

interface CreateBillingInput {
  products: AbacatePayProductInput[];
  returnUrl: string;
  completionUrl: string;
}

interface AbacatePayBilling {
  id: string;
  url: string;
  status: "PENDING" | "EXPIRED" | "CANCELLED" | "PAID" | "REFUNDED";
  devMode: boolean;
}

interface AbacatePayResponse<T> {
  data: T | null;
  error: string | null;
}

function getApiKey(): string {
  const apiKey = process.env.ABACATEPAY_API_KEY;
  if (!apiKey) {
    throw new Error("ABACATEPAY_API_KEY must be set to process payments.");
  }
  return apiKey;
}

async function abacatePayFetch<T>(path: string, init: RequestInit): Promise<T> {
  const response = await fetch(`${ABACATEPAY_BASE_URL}${path}`, {
    ...init,
    headers: {
      accept: "application/json",
      "content-type": "application/json",
      authorization: `Bearer ${getApiKey()}`,
      ...init.headers,
    },
  });

  const body = (await response.json()) as AbacatePayResponse<T>;

  if (!response.ok || body.error) {
    logger.error(
      { status: response.status, error: body.error },
      "AbacatePay request failed",
    );
    throw new Error(
      body.error ?? `AbacatePay request failed (${response.status})`,
    );
  }

  if (body.data === null) {
    throw new Error("AbacatePay returned an empty response");
  }

  return body.data;
}

export async function createBilling(
  input: CreateBillingInput,
): Promise<AbacatePayBilling> {
  return abacatePayFetch<AbacatePayBilling>("/billing/create", {
    method: "POST",
    body: JSON.stringify({
      frequency: "ONE_TIME",
      methods: ["PIX", "CARD"],
      products: input.products,
      returnUrl: input.returnUrl,
      completionUrl: input.completionUrl,
    }),
  });
}

export async function getBillingStatus(
  billingId: string,
): Promise<AbacatePayBilling | null> {
  const billings = await abacatePayFetch<AbacatePayBilling[]>(
    "/billing/list",
    { method: "GET" },
  );
  return billings.find((billing) => billing.id === billingId) ?? null;
}
