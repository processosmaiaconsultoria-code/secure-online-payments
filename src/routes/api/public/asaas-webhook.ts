import { timingSafeEqual } from "crypto";
import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { confirmCoursePayment } from "@/lib/asaas.server";

const webhookSchema = z.object({
  id: z.string().min(1).max(200),
  event: z.string().min(1).max(100),
  payment: z.object({
    id: z.string().min(1).max(200),
    externalReference: z.string().nullable().optional(),
  }).passthrough().optional(),
});

function tokensMatch(received: string, expected: string) {
  const receivedBuffer = Buffer.from(received);
  const expectedBuffer = Buffer.from(expected);
  return receivedBuffer.length === expectedBuffer.length && timingSafeEqual(receivedBuffer, expectedBuffer);
}

export const Route = createFileRoute("/api/public/asaas-webhook")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const expectedToken = process.env["ASAAS_CONNECTION_WEBHOOK_TOKEN"];
        const receivedToken = request.headers.get("asaas-access-token") ?? "";
        if (!expectedToken || !tokensMatch(receivedToken, expectedToken)) {
          return Response.json({ received: false }, { status: 401 });
        }

        let body: unknown;
        try {
          body = await request.json();
        } catch {
          return Response.json({ received: false }, { status: 400 });
        }

        const parsed = webhookSchema.safeParse(body);
        if (!parsed.success) return Response.json({ received: false }, { status: 400 });

        const payload = parsed.data;
        if (!payload.event.startsWith("PAYMENT_")) return Response.json({ received: true });
        if (!payload.payment) return Response.json({ received: false }, { status: 400 });

        try {
          await confirmCoursePayment(payload.payment.id, payload.id, payload.event);
          return Response.json({ received: true });
        } catch (error) {
          console.error("Falha ao processar notificação do Asaas:", error);
          const mayBelongToOrder = z.string().uuid().safeParse(payload.payment.externalReference).success;
          return Response.json({ received: false }, { status: mayBelongToOrder ? 500 : 200 });
        }
      },
    },
  },
});
