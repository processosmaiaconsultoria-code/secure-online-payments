import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { calculateCartSummary, digitsOnly, isValidCpfCnpj } from "@/lib/cart";

export type AsaasBillingType = "PIX" | "CREDIT_CARD" | "BOLETO";

export type AsaasCheckoutResult = {
  paymentId: string;
  status: string;
  billingType: AsaasBillingType;
  totalAmount: number;
  orderReference: string;
  invoiceUrl: string | null;
  bankSlipUrl: string | null;
  dueDate: string;
  pixQrCode: {
    encodedImage: string;
    payload: string;
    expirationDate: string | null;
  } | null;
};

export type AsaasPaymentStatusResult = {
  paymentId: string;
  status: string;
  confirmed: boolean;
  invoiceUrl: string | null;
  bankSlipUrl: string | null;
};

const checkoutInputSchema = z.object({
  items: z
    .array(
      z.object({
        courseId: z.string().min(1),
        size: z.enum(["individual", "couple"]),
      }),
    )
    .min(1, "Adicione pelo menos um curso ao carrinho."),
  voucher: z.string().optional().default(""),
  billingType: z.enum(["PIX", "CREDIT_CARD", "BOLETO"]),
  customer: z.object({
    name: z.string().trim().min(3, "Informe seu nome completo."),
    email: z.string().trim().email("Informe um e-mail válido."),
    mobilePhone: z
      .string()
      .transform((val) => digitsOnly(val))
      .refine((val) => val.length >= 10 && val.length <= 11, "Informe um WhatsApp/telefone válido com DDD."),
    cpfCnpj: z
      .string()
      .transform((val) => digitsOnly(val))
      .refine((val) => isValidCpfCnpj(val), "Informe um CPF ou CNPJ válido."),
    partnerName: z.string().trim().optional().default(""),
  }),
});

const statusInputSchema = z.object({
  paymentId: z.string().trim().min(1),
});

function getAsaasConfig() {
  const apiKey = process.env["ASAAS_API_KEY"]?.trim();
  if (!apiKey) {
    throw new Error(
      "Integração Asaas não configurada: adicione a chave ASAAS_API_KEY nas configurações de Secrets do Lovable.",
    );
  }

  const explicitBaseUrl = process.env["ASAAS_BASE_URL"]?.trim();
  if (explicitBaseUrl) {
    return { apiKey, baseUrl: explicitBaseUrl.replace(/\/$/, "") };
  }

  const envFlag = process.env["ASAAS_ENVIRONMENT"]?.trim().toLowerCase();
  const isSandbox =
    envFlag === "sandbox" || apiKey.toLowerCase().includes("hmlg") || apiKey.toLowerCase().includes("sandbox");

  return {
    apiKey,
    baseUrl: isSandbox ? "https://api-sandbox.asaas.com/v3" : "https://api.asaas.com/v3",
  };
}

async function asaasRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const { apiKey, baseUrl } = getAsaasConfig();

  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "User-Agent": "augustobogo-cursos-ferias/1.0",
      access_token: apiKey,
      ...(init?.headers ?? {}),
    },
  });

  const rawText = await response.text();
  let parsed: unknown = null;
  try {
    parsed = rawText ? JSON.parse(rawText) : null;
  } catch {
    parsed = null;
  }

  if (!response.ok) {
    const errors =
      parsed && typeof parsed === "object" && "errors" in parsed && Array.isArray(parsed.errors)
        ? (parsed.errors as Array<{ description?: string }>)
            .map((e) => e.description)
            .filter(Boolean)
            .join("; ")
        : "";
    throw new Error(errors || `Erro na comunicação com o Asaas (HTTP ${response.status}).`);
  }

  return parsed as T;
}

function getDueDate(billingType: AsaasBillingType): string {
  const now = new Date();
  if (billingType === "BOLETO") {
    now.setDate(now.getDate() + 2);
  }
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(now);
}

async function findOrCreateAsaasCustomer(input: {
  name: string;
  email: string;
  mobilePhone: string;
  cpfCnpj: string;
}): Promise<string> {
  const existing = await asaasRequest<{ data?: Array<{ id: string }> }>(
    `/customers?cpfCnpj=${encodeURIComponent(input.cpfCnpj)}`,
    { method: "GET" },
  );

  const existingId = existing.data?.[0]?.id;
  if (existingId) {
    return existingId;
  }

  const created = await asaasRequest<{ id: string }>("/customers", {
    method: "POST",
    body: JSON.stringify({
      name: input.name,
      email: input.email,
      mobilePhone: input.mobilePhone,
      cpfCnpj: input.cpfCnpj,
      notificationDisabled: false,
    }),
  });

  return created.id;
}

export const createAsaasCheckout = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => checkoutInputSchema.parse(data))
  .handler(async ({ data }): Promise<AsaasCheckoutResult> => {
    const summary = calculateCartSummary(data.items, data.voucher);
    if (summary.count === 0 || summary.total <= 0) {
      throw new Error("Nenhum curso válido foi encontrado no carrinho.");
    }

    const customerId = await findOrCreateAsaasCustomer(data.customer);
    const dueDate = getDueDate(data.billingType);
    const orderReference = `BOGO2027-${Date.now()}`;

    const courseDescriptions = summary.items
      .map((item) => `${item.course.shortTitle} (${item.size === "couple" ? "Casal" : "Individual"})`)
      .join(", ");

    const extraNotes = [
      summary.hasVoucher ? "Voucher aluno regular aplicado" : "",
      data.customer.partnerName ? `Par: ${data.customer.partnerName}` : "",
    ]
      .filter(Boolean)
      .join(" | ");

    const description = `Cursos de Férias 2027: ${courseDescriptions}${extraNotes ? ` — ${extraNotes}` : ""}`.slice(0, 500);

    const payment = await asaasRequest<{
      id: string;
      status: string;
      invoiceUrl?: string | null;
      bankSlipUrl?: string | null;
      dueDate?: string;
    }>("/payments", {
      method: "POST",
      body: JSON.stringify({
        customer: customerId,
        billingType: data.billingType,
        value: summary.total,
        dueDate,
        description,
        externalReference: orderReference,
      }),
    });

    let pixQrCode: AsaasCheckoutResult["pixQrCode"] = null;
    if (data.billingType === "PIX") {
      try {
        const qr = await asaasRequest<{
          encodedImage: string;
          payload: string;
          expirationDate?: string | null;
        }>(`/payments/${encodeURIComponent(payment.id)}/pixQrCode`, {
          method: "GET",
        });
        pixQrCode = {
          encodedImage: qr.encodedImage,
          payload: qr.payload,
          expirationDate: qr.expirationDate ?? null,
        };
      } catch (error) {
        console.error("Falha ao obter QR Code Pix no Asaas:", error);
      }
    }

    return {
      paymentId: payment.id,
      status: payment.status,
      billingType: data.billingType,
      totalAmount: summary.total,
      orderReference,
      invoiceUrl: payment.invoiceUrl ?? null,
      bankSlipUrl: payment.bankSlipUrl ?? null,
      dueDate: payment.dueDate ?? dueDate,
      pixQrCode,
    };
  });

export const getAsaasPaymentStatus = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => statusInputSchema.parse(data))
  .handler(async ({ data }): Promise<AsaasPaymentStatusResult> => {
    const payment = await asaasRequest<{
      id: string;
      status: string;
      invoiceUrl?: string | null;
      bankSlipUrl?: string | null;
    }>(`/payments/${encodeURIComponent(data.paymentId)}`, {
      method: "GET",
    });

    const confirmed =
      payment.status === "RECEIVED" ||
      payment.status === "CONFIRMED" ||
      payment.status === "RECEIVED_IN_CASH";

    return {
      paymentId: payment.id,
      status: payment.status,
      confirmed,
      invoiceUrl: payment.invoiceUrl ?? null,
      bankSlipUrl: payment.bankSlipUrl ?? null,
    };
  });
