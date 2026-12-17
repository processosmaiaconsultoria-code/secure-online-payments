import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
  calculateCartSummary,
  digitsOnly,
  isValidCpfCnpj,
  MAX_CREDIT_CARD_INSTALLMENTS,
} from "@/lib/cart";
import {
  asaasRequest,
  confirmCoursePayment,
  findOrCreateAsaasCustomer,
  getAsaasDueDate,
  type AsaasPayment,
} from "@/lib/asaas.server";

export type AsaasBillingType = "PIX" | "CREDIT_CARD" | "BOLETO";

export type AsaasCheckoutResult = {
  orderId: string;
  statusToken: string;
  paymentId: string;
  status: string;
  billingType: AsaasBillingType;
  totalAmount: number;
  installmentCount: number;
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
  orderId: string;
  status: string;
  confirmed: boolean;
  invoiceUrl: string | null;
  bankSlipUrl: string | null;
};

const checkoutInputSchema = z.object({
  orderId: z.string().uuid(),
  items: z
    .array(
      z.object({
        courseId: z.string().min(1).max(100),
        size: z.enum(["individual", "couple"]),
      }),
    )
    .min(1, "Adicione pelo menos um curso ao carrinho.")
    .max(9)
    .refine((items) => new Set(items.map((item) => item.courseId)).size === items.length, "Remova cursos duplicados."),
  voucher: z.string().max(40).optional().default(""),
  billingType: z.enum(["PIX", "CREDIT_CARD", "BOLETO"]),
  installmentCount: z.number().int().min(1).max(MAX_CREDIT_CARD_INSTALLMENTS).default(1),
  customer: z.object({
    name: z.string().trim().min(3, "Informe seu nome completo.").max(120),
    email: z.string().trim().email("Informe um e-mail válido.").max(160),
    mobilePhone: z
      .string()
      .max(30)
      .transform((val) => digitsOnly(val))
      .refine((val) => val.length >= 10 && val.length <= 11, "Informe um WhatsApp/telefone válido com DDD."),
    cpfCnpj: z
      .string()
      .max(30)
      .transform((val) => digitsOnly(val))
      .refine((val) => isValidCpfCnpj(val), "Informe um CPF ou CNPJ válido."),
    partnerName: z.string().trim().max(120).optional().default(""),
  }),
}).refine(
  (data) => data.billingType === "CREDIT_CARD" || data.installmentCount === 1,
  "O parcelamento está disponível somente no cartão de crédito.",
);

const statusInputSchema = z.object({
  orderId: z.string().uuid(),
  statusToken: z.string().uuid(),
});

async function getPixQrCode(paymentId: string): Promise<AsaasCheckoutResult["pixQrCode"]> {
  try {
    const qr = await asaasRequest<{ encodedImage: string; payload: string; expirationDate?: string | null }>(
      `payments/${encodeURIComponent(paymentId)}/pixQrCode`,
    );
    return {
      encodedImage: qr.encodedImage,
      payload: qr.payload,
      expirationDate: qr.expirationDate ?? null,
    };
  } catch (error) {
    console.error("Falha ao obter QR Code Pix no Asaas:", error);
    return null;
  }
}

function toCheckoutResult(
  order: {
    id: string;
    status_token: string;
    status: string;
    billing_type: string;
    total_amount: number;
    installment_count: number;
    asaas_payment_id: string | null;
    invoice_url: string | null;
    bank_slip_url: string | null;
    due_date: string | null;
  },
  pixQrCode: AsaasCheckoutResult["pixQrCode"],
): AsaasCheckoutResult {
  if (!order.asaas_payment_id || !order.due_date) {
    throw new Error("A cobrança ainda não foi vinculada ao pedido.");
  }

  return {
    orderId: order.id,
    statusToken: order.status_token,
    paymentId: order.asaas_payment_id,
    status: order.status,
    billingType: order.billing_type as AsaasBillingType,
    totalAmount: Number(order.total_amount),
    installmentCount: order.installment_count,
    orderReference: order.id,
    invoiceUrl: order.invoice_url,
    bankSlipUrl: order.bank_slip_url,
    dueDate: order.due_date,
    pixQrCode,
  };
}

export const createAsaasCheckout = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => checkoutInputSchema.parse(data))
  .handler(async ({ data }): Promise<AsaasCheckoutResult> => {
    const summary = calculateCartSummary(data.items, data.voucher);
    if (summary.count === 0 || summary.total < 5) {
      throw new Error("Nenhum curso válido foi encontrado no carrinho.");
    }

    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const orderSelect = "id, status_token, status, billing_type, total_amount, installment_count, asaas_customer_id, asaas_payment_id, asaas_installment_id, invoice_url, bank_slip_url, due_date, customer_cpf_cnpj";

    let { data: order, error: orderLookupError } = await supabaseAdmin
      .from("course_orders")
      .select(orderSelect)
      .eq("id", data.orderId)
      .maybeSingle();

    if (orderLookupError) throw new Error("Não foi possível preparar o pedido. Tente novamente.");

    const orderItems = summary.items.map((item) => ({
      order_id: data.orderId,
      course_id: item.course.id,
      course_title: item.course.title,
      enrollment_size: item.size,
      meetings: item.course.meetings,
      participant_count: item.size === "couple" ? 2 : 1,
      unit_amount: item.unitPrice,
    }));

    if (order) {
      const sameOrder =
        Number(order.total_amount) === summary.total &&
        order.billing_type === data.billingType &&
        order.installment_count === data.installmentCount &&
        order.customer_cpf_cnpj === data.customer.cpfCnpj;
      if (!sameOrder) throw new Error("Os dados do pedido mudaram. Revise a inscrição e tente novamente.");

      const { count, error: itemCountError } = await supabaseAdmin
        .from("course_order_items")
        .select("id", { count: "exact", head: true })
        .eq("order_id", order.id);
      if (itemCountError) throw new Error("Não foi possível verificar os cursos do pedido.");
      if (count === 0) {
        const { error: retryItemsError } = await supabaseAdmin.from("course_order_items").insert(orderItems);
        if (retryItemsError) throw new Error("Não foi possível registrar os cursos do pedido. Tente novamente.");
      }
    } else {
      const dueDate = getAsaasDueDate(data.billingType);
      const { data: insertedOrder, error: insertError } = await supabaseAdmin
        .from("course_orders")
        .insert({
          id: data.orderId,
          customer_name: data.customer.name,
          customer_email: data.customer.email,
          customer_mobile_phone: data.customer.mobilePhone,
          customer_cpf_cnpj: data.customer.cpfCnpj,
          partner_name: summary.hasCoupleItem ? data.customer.partnerName || null : null,
          voucher_used: summary.hasVoucher,
          billing_type: data.billingType,
          total_amount: summary.total,
          installment_count: data.installmentCount,
          due_date: dueDate,
        })
        .select(orderSelect)
        .single();

      if (insertError) {
        console.error(`Falha ao registrar pedido: ${insertError.message}`);
        throw new Error("Não foi possível registrar o pedido. Tente novamente.");
      }
      order = insertedOrder;

      const { error: itemsError } = await supabaseAdmin.from("course_order_items").insert(orderItems);
      if (itemsError) throw new Error("Não foi possível registrar os cursos do pedido. Tente novamente.");
    }

    if (order.asaas_payment_id) {
      const pixQrCode = data.billingType === "PIX" ? await getPixQrCode(order.asaas_payment_id) : null;
      return toCheckoutResult(order, pixQrCode);
    }

    let customerId = order.asaas_customer_id;
    if (!customerId) {
      customerId = await findOrCreateAsaasCustomer(data.customer);
      const { error: customerUpdateError } = await supabaseAdmin
        .from("course_orders")
        .update({ asaas_customer_id: customerId, updated_at: new Date().toISOString() })
        .eq("id", order.id);
      if (customerUpdateError) throw new Error("Não foi possível vincular o cliente ao pedido.");
    }

    const existingCharges = await asaasRequest<{ data?: AsaasPayment[] }>(
      `payments?externalReference=${encodeURIComponent(order.id)}`,
    );
    let payment = existingCharges.data?.[0];

    if (!payment) {
      const courseDescriptions = summary.items
        .map((item) => `${item.course.shortTitle} (${item.size === "couple" ? "Casal" : "Individual"})`)
        .join(", ");
      const description = `Cursos de Férias 2027: ${courseDescriptions}${summary.hasVoucher ? " — Voucher aluno regular aplicado" : ""}`.slice(0, 500);
      const chargeBody: Record<string, unknown> = {
        customer: customerId,
        billingType: data.billingType,
        dueDate: order.due_date,
        description,
        externalReference: order.id,
      };

      if (data.billingType === "CREDIT_CARD" && data.installmentCount > 1) {
        chargeBody["totalValue"] = summary.total;
        chargeBody["installmentCount"] = data.installmentCount;
      } else {
        chargeBody["value"] = summary.total;
      }

      payment = await asaasRequest<AsaasPayment>("payments", { method: "POST", body: chargeBody });
    }

    const { data: updatedOrder, error: paymentUpdateError } = await supabaseAdmin
      .from("course_orders")
      .update({
        asaas_customer_id: customerId,
        asaas_payment_id: payment.id,
        asaas_installment_id: payment.installment ?? null,
        invoice_url: payment.invoiceUrl ?? null,
        bank_slip_url: payment.bankSlipUrl ?? null,
        due_date: payment.dueDate ?? order.due_date,
        updated_at: new Date().toISOString(),
      })
      .eq("id", order.id)
      .is("asaas_payment_id", null)
      .select(orderSelect)
      .maybeSingle();

    if (paymentUpdateError) throw new Error("Não foi possível vincular a cobrança ao pedido.");
    if (!updatedOrder) {
      const { data: currentOrder, error: currentOrderError } = await supabaseAdmin
        .from("course_orders")
        .select(orderSelect)
        .eq("id", order.id)
        .single();
      if (currentOrderError) throw new Error("Não foi possível concluir o pedido.");
      order = currentOrder;
    } else {
      order = updatedOrder;
    }

    const pixQrCode = data.billingType === "PIX" ? await getPixQrCode(payment.id) : null;
    return toCheckoutResult(order, pixQrCode);
  });

export const getAsaasPaymentStatus = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => statusInputSchema.parse(data))
  .handler(async ({ data }): Promise<AsaasPaymentStatusResult> => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const orderSelect = "id, status, asaas_payment_id, invoice_url, bank_slip_url, last_status_check_at";
    const { data: order, error } = await supabaseAdmin
      .from("course_orders")
      .select(orderSelect)
      .eq("id", data.orderId)
      .eq("status_token", data.statusToken)
      .maybeSingle();

    if (error || !order) throw new Error("Não foi possível consultar esse pedido.");

    const shouldCheckProvider =
      order.status === "pending" &&
      order.asaas_payment_id &&
      (!order.last_status_check_at || Date.now() - new Date(order.last_status_check_at).getTime() >= 15_000);

    if (shouldCheckProvider && order.asaas_payment_id) {
      await supabaseAdmin
        .from("course_orders")
        .update({ last_status_check_at: new Date().toISOString() })
        .eq("id", order.id)
        .eq("status", "pending");
      await confirmCoursePayment(order.asaas_payment_id);
    }

    const { data: currentOrder, error: currentError } = await supabaseAdmin
      .from("course_orders")
      .select(orderSelect)
      .eq("id", data.orderId)
      .eq("status_token", data.statusToken)
      .single();

    if (currentError) throw new Error("Não foi possível atualizar a situação do pagamento.");

    return {
      orderId: currentOrder.id,
      status: currentOrder.status,
      confirmed: currentOrder.status === "paid",
      invoiceUrl: currentOrder.invoice_url,
      bankSlipUrl: currentOrder.bank_slip_url,
    };
  });
