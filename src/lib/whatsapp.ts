// TODO: preencher número da escola (apenas dígitos, com DDI 55 + DDD + número)
export const WHATSAPP_NUMBER = "5543999999999";

export const WHATSAPP_MESSAGE =
  "Olá! Gostaria de tirar dúvidas sobre os Cursos de Férias 2027 da Escola de Dança Augusto Bogo.";

export function getWhatsAppUrl(customMessage = WHATSAPP_MESSAGE): string {
  const digits = WHATSAPP_NUMBER.replace(/\D/g, "");
  return `https://wa.me/${digits}?text=${encodeURIComponent(customMessage)}`;
}
