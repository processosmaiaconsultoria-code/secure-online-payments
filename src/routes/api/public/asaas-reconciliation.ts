import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { asaasRequest, confirmCoursePayment, type AsaasPayment } from "@/lib/asaas.server";

type PaymentList = {
  data?: AsaasPayment[];
  hasMore?: boolean;
};

async function listPayments(query: string) {
  const payments: AsaasPayment[] = [];
  let offset = 0;

  do {
    const separator = query.includes("?") ? "&" : "?";
    const page = await asaasRequest<PaymentList>(`${query}${separator}limit=100&offset=${offset}`);
    payments.push(...(page.data ?? []));
    if (!page.hasMore) break;
    offset += 100;
  } while (offset <= 10_000);

  return payments;
}

function isoDate(date: Date) {
  return date.toISOString().slice(0, 10);
}

export const Route = createFileRoute("/api/public/asaas-reconciliation")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const { authenticateCronRequest } = await import("@/integrations/supabase/cron-auth");
        const authFailure = await authenticateCronRequest(request);
        if (authFailure) return authFailure;

        const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
        const { data: oldestOrder, error: oldestError } = await supabaseAdmin
          .from("course_orders")
          .select("created_at")
          .in("status", ["pending", "disputed"])
          .order("created_at", { ascending: true })
          .limit(1)
          .maybeSingle();
        if (oldestError) return Response.json({ reconciled: false }, { status: 500 });

        const settledSince = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000);
        const createdSince = oldestOrder ? new Date(oldestOrder.created_at) : settledSince;
        const [settled, confirmed] = await Promise.all([
          listPayments(`payments?paymentDate[ge]=${isoDate(settledSince)}`),
          listPayments(`payments?status=CONFIRMED&dateCreated[ge]=${isoDate(createdSince)}`),
        ]);

        const paymentByReference = new Map<string, AsaasPayment>();
        for (const payment of [...settled, ...confirmed]) {
          const reference = z.string().uuid().safeParse(payment.externalReference);
          if (reference.success && !paymentByReference.has(reference.data)) {
            paymentByReference.set(reference.data, payment);
          }
        }

        const references = [...paymentByReference.keys()];
        const { data: orders, error: ordersError } = references.length > 0
          ? await supabaseAdmin
              .from("course_orders")
              .select("id")
              .in("id", references)
              .in("status", ["pending", "disputed"])
          : { data: [], error: null };
        if (ordersError) return Response.json({ reconciled: false }, { status: 500 });

        let checked = 0;
        for (const order of orders ?? []) {
          const payment = paymentByReference.get(order.id);
          if (!payment) continue;
          await confirmCoursePayment(payment.id);
          checked += 1;
        }

        const { data: disputedOrders, error: disputedError } = await supabaseAdmin
          .from("course_orders")
          .select("asaas_payment_id")
          .eq("status", "disputed")
          .not("asaas_payment_id", "is", null);
        if (disputedError) return Response.json({ reconciled: false }, { status: 500 });

        for (const order of disputedOrders ?? []) {
          if (!order.asaas_payment_id) continue;
          await confirmCoursePayment(order.asaas_payment_id);
          checked += 1;
        }

        return Response.json({ reconciled: true, checked });
      },
    },
  },
});
