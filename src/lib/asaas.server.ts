import { z } from "zod";

import { supabaseAdmin } from "@/integrations/supabase/client.server";

const GATEWAY_URL = "https://connector-gateway.lovable.dev/asaas";

export type AsaasPayment = {
  id: string;
  status: string;
  externalReference?: string | null;
  invoiceUrl?: string | null;
  bankSlipUrl?: string | null;
  dueDate?: string;
  value?: number;
  originalValue?: number | null;
  installment?: string | null;
};

export async function asaasRequest<T>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const lovableApiKey = process.env["LOVABLE_API_KEY"];
  const connectionKey = process.env["ASAAS_CONNECTION_KEY"];

  if (!lovableApiKey || !connectionKey) {
    throw new Error("A conexão com o Asaas não está disponível no momento.");
  }

  const response = await fetch(`${GATEWAY_URL}/${path.replace(/^\//, "")}`, {
    method: init.method ?? "GET",
    headers: {
      Authorization: `Bearer ${lovableApiKey}`,
      "X-Connection-Api-Key": connectionKey,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    ...(init.body === undefined ? {} : { body: JSON.stringify(init.body) }),
  });

  const rawText = await response.text();
  if (!response.ok) {
    console.error(`[Asaas] ${init.method ?? "GET"} ${path} falhou [${response.status}]: ${rawText}`);
    throw new Error("Não foi possível comunicar com o Asaas. Tente novamente.");
  }

  if (!rawText) return null as T;

  try {
    return JSON.parse(rawText) as T;
  } catch {
    console.error(`[Asaas] Resposta inválida em ${path}.`);
    throw new Error("O Asaas retornou uma resposta inválida. Tente novamente.");
  }
}

export async function findOrCreateAsaasCustomer(input: {
  name: string;
  email: string;
  mobilePhone: string;
  cpfCnpj: string;
}) {
  const existing = await asaasRequest<{ data?: Array<{ id: string }> }>(
    `customers?cpfCnpj=${encodeURIComponent(input.cpfCnpj)}`,
  );
  const existingId = existing.data?.[0]?.id;
  if (existingId) return existingId;

  const created = await asaasRequest<{ id: string }>("customers", {
    method: "POST",
    body: {
      name: input.name,
      email: input.email,
      mobilePhone: input.mobilePhone,
      cpfCnpj: input.cpfCnpj,
      notificationDisabled: true,
    },
  });

  return created.id;
}

export function getAsaasDueDate(billingType: "PIX" | "CREDIT_CARD" | "BOLETO") {
  const now = new Date();
  if (billingType === "BOLETO") now.setDate(now.getDate() + 2);

  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

function eventPaymentStatus(eventType: string | undefined, paymentStatus: string) {
  switch (eventType) {
    case "PAYMENT_REFUNDED":
      return "REFUNDED";
    case "PAYMENT_CHARGEBACK_REQUESTED":
      return "CHARGEBACK_REQUESTED";
    case "PAYMENT_CHARGEBACK_DISPUTE":
      return "CHARGEBACK_DISPUTE";
    case "PAYMENT_DELETED":
      return "DELETED";
    default:
      return paymentStatus;
  }
}

export async function confirmCoursePayment(paymentId: string, eventId?: string, eventType?: string) {
  if (eventId) {
    const { data: existingEvent, error: eventError } = await supabaseAdmin
      .from("asaas_payment_events")
      .select("id")
      .eq("id", eventId)
      .maybeSingle();

    if (eventError) throw new Error("Não foi possível verificar o evento de pagamento.");
    if (existingEvent) return { matched: true, duplicate: true };
  }

  const payment = await asaasRequest<AsaasPayment>(`payments/${encodeURIComponent(paymentId)}`);
  const reference = z.string().uuid().safeParse(payment.externalReference);
  if (!reference.success) return { matched: false, duplicate: false };

  const { data: order, error: orderError } = await supabaseAdmin
    .from("course_orders")
    .select("id")
    .eq("id", reference.data)
    .maybeSingle();

  if (orderError) throw new Error("Não foi possível localizar o pedido do pagamento.");
  if (!order) return { matched: false, duplicate: false };

  const effectiveStatus = eventPaymentStatus(eventType, payment.status);
  const confirmationId = eventId ?? `poll:${payment.id}:${effectiveStatus}:${payment.originalValue ?? payment.value ?? 0}`;
  const { error: processError } = await supabaseAdmin.rpc("process_asaas_order_event", {
    p_event_id: confirmationId,
    p_order_id: order.id,
    p_payment_id: payment.id,
    p_installment_id: payment.installment ?? "",
    p_payment_status: effectiveStatus,
    p_original_value: payment.originalValue ?? 0,
    p_value: payment.value ?? 0,
  });

  if (processError) {
    console.error(`[Asaas] Falha ao confirmar pedido: ${processError.message}`);
    throw new Error("Não foi possível confirmar o pagamento do pedido.");
  }

  return { matched: true, duplicate: false };
}
