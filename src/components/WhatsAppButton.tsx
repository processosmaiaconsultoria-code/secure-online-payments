import { MessageCircle } from "lucide-react";

import { getWhatsAppUrl } from "@/lib/whatsapp";

export function WhatsAppButton() {
  return (
    <a
      href={getWhatsAppUrl()}
      target="_blank"
      rel="noreferrer"
      aria-label="Tirar dúvidas no WhatsApp da Escola de Dança Augusto Bogo"
      className="fixed right-4 bottom-20 z-40 inline-flex min-h-12 items-center gap-2 rounded-full bg-[#25D366] px-4 py-3 text-sm font-bold text-[#0E0B10] shadow-lg transition-transform duration-300 hover:scale-105 focus-visible:outline-2 focus-visible:outline-ring md:right-6 md:bottom-6"
    >
      <MessageCircle className="size-5 shrink-0" />
      <span className="hidden sm:inline">WhatsApp</span>
    </a>
  );
}
