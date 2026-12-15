import * as Dialog from "@radix-ui/react-dialog";
import { ShieldCheck, X } from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";

export type LegalDocumentType = "privacy" | "terms" | null;

export const COMPANY_LEGAL_INFO = {
  name: "Escola de Dança Augusto Bogo",
  cnpj: "08.957.154/0001-88",
  address: "R. Belo Horizonte, 110 - Centro, Londrina - PR, 86020-060",
  cityState: "Londrina/PR",
  // TODO: preencher e-mail oficial do encarregado de dados (DPO) da escola, se houver um específico
  privacyEmail: "contato@augustobogo.com.br",
} as const;

const PRIVACY_BANNER_KEY = "bogo_lgpd_notice_v1";

export function LegalModal({
  documentType,
  onClose,
}: {
  documentType: LegalDocumentType;
  onClose: () => void;
}) {
  return (
    <Dialog.Root open={documentType !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-[60] bg-black/65 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-[60] max-h-[calc(100dvh-2rem)] w-[calc(100%-1.5rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-card p-6 text-foreground shadow-dialog outline-none sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-xs font-semibold text-foreground">
              <ShieldCheck className="size-3.5 text-course" />
              {documentType === "privacy" ? "LGPD · LEI Nº 13.709/2018" : "COMÉRCIO ELETRÔNICO · CDC"}
            </span>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Fechar documento legal">
                <X className="size-5" />
              </Button>
            </Dialog.Close>
          </div>

          <Dialog.Title className="mt-4 font-display text-2xl font-normal sm:text-3xl">
            {documentType === "privacy"
              ? "Política de Privacidade (LGPD)"
              : "Termos de Inscrição e Compra Online"}
          </Dialog.Title>
          <Dialog.Description className="mt-2 text-sm text-muted-foreground">
            {COMPANY_LEGAL_INFO.name} · CNPJ {COMPANY_LEGAL_INFO.cnpj} · {COMPANY_LEGAL_INFO.cityState}
          </Dialog.Description>

          {documentType === "privacy" ? (
            <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted-foreground">
              <section>
                <h3 className="font-semibold text-foreground">1. Controlador dos Dados</h3>
                <p className="mt-1">
                  O tratamento dos dados pessoais coletados nesta página é realizado por{" "}
                  <strong className="text-foreground">{COMPANY_LEGAL_INFO.name}</strong>, inscrita no CNPJ{" "}
                  <strong className="text-foreground">{COMPANY_LEGAL_INFO.cnpj}</strong>, com sede em{" "}
                  {COMPANY_LEGAL_INFO.address}.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-foreground">2. Dados Coletados e Finalidade</h3>
                <p className="mt-1">
                  Coletamos apenas os dados estritamente necessários para efetivar sua inscrição e emissão da cobrança:
                  nome completo, e-mail, WhatsApp/telefone, CPF ou CNPJ e, no caso de inscrição de casal, o nome opcional
                  do(a) acompanhante. A base legal é a execução de contrato e o cumprimento de obrigação legal/fiscal
                  (Art. 7º, incisos II e V da Lei nº 13.709/2018).
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-foreground">3. Pagamentos e Compartilhamento</h3>
                <p className="mt-1">
                  Os pagamentos são processados por instituição de pagamento certificada em ambiente criptografado. Seus
                  dados de cartão não são armazenados nesta página. Não vendemos, alugamos ou cedemos seus dados
                  pessoais para fins de marketing de terceiros.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-foreground">4. Armazenamento Local e Cookies</h3>
                <p className="mt-1">
                  Este site utiliza apenas armazenamento local essencial no seu navegador (<code>localStorage</code>) para
                  preservar os cursos adicionados ao carrinho e registrar o fechamento do aviso de privacidade. Não
                  utilizamos cookies de rastreamento publicitário.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-foreground">5. Direitos do Titular (Art. 18 da LGPD)</h3>
                <p className="mt-1">
                  Você pode solicitar, a qualquer momento, a confirmação da existência de tratamento, acesso, correção de
                  dados incompletos/desatualizados, anonimização ou eliminação de dados pessoais, entrando em contato
                  pelo e-mail{" "}
                  <a
                    href={`mailto:${COMPANY_LEGAL_INFO.privacyEmail}`}
                    className="font-semibold text-foreground underline underline-offset-4"
                  >
                    {COMPANY_LEGAL_INFO.privacyEmail}
                  </a>{" "}
                  ou presencialmente na sede da escola.
                </p>
              </section>
            </div>
          ) : (
            <div className="mt-6 space-y-4 text-[15px] leading-relaxed text-muted-foreground">
              <section>
                <h3 className="font-semibold text-foreground">1. Identificação do Fornecedor</h3>
                <p className="mt-1">
                  <strong className="text-foreground">{COMPANY_LEGAL_INFO.name}</strong> · CNPJ{" "}
                  <strong className="text-foreground">{COMPANY_LEGAL_INFO.cnpj}</strong> · Endereço:{" "}
                  {COMPANY_LEGAL_INFO.address}.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-foreground">2. Objeto e Reserva de Vaga</h3>
                <p className="mt-1">
                  As inscrições referem-se aos Cursos de Férias 2027 presenciais em Londrina/PR (11 de janeiro a 04 de
                  fevereiro de 2027, com recesso de Carnaval de 08 a 11/02/2027). Cada turma possui capacidade máxima de
                  30 alunos e a vaga é garantida exclusivamente pela ordem de confirmação do pagamento online.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-foreground">3. Cancelamento e Reembolso</h3>
                <p className="mt-1">
                  Você pode solicitar o cancelamento com reembolso integral até 2 (dois) dias antes do início do curso
                  escolhido, respeitando também o direito de arrependimento previsto no Art. 49 do Código de Defesa do
                  Consumidor.
                </p>
              </section>

              <section>
                <h3 className="font-semibold text-foreground">4. Foro</h3>
                <p className="mt-1">
                  Fica eleito o foro da Comarca de Londrina, Estado do Paraná, para dirimir quaisquer dúvidas oriundas
                  destes Termos, com observância das normas do Código de Defesa do Consumidor.
                </p>
              </section>
            </div>
          )}

          <div className="mt-7 flex justify-end">
            <Dialog.Close asChild>
              <Button variant="dark" className="min-h-11">
                Fechar
              </Button>
            </Dialog.Close>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

export function PrivacyNoticeBanner({
  onOpenPrivacy,
}: {
  onOpenPrivacy: () => void;
}) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      const ack = window.localStorage.getItem(PRIVACY_BANNER_KEY);
      if (!ack) setVisible(true);
    } catch {
      setVisible(false);
    }
  }, []);

  if (!visible) return null;

  function dismiss() {
    setVisible(false);
    try {
      window.localStorage.setItem(PRIVACY_BANNER_KEY, "1");
    } catch {
      // Ignore storage errors
    }
  }

  return (
    <aside
      aria-label="Aviso de privacidade e armazenamento local"
      className="fixed bottom-18 left-4 right-4 z-30 mx-auto max-w-xl rounded-2xl border border-border bg-card/95 p-4 text-xs text-muted-foreground shadow-dialog backdrop-blur-md md:bottom-4 md:left-6 md:right-auto"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="leading-relaxed">
          Usamos armazenamento local apenas para manter seu carrinho de cursos, sem rastreamento publicitário.{" "}
          <button
            type="button"
            onClick={onOpenPrivacy}
            className="cursor-pointer font-semibold text-foreground underline underline-offset-4 hover:text-course"
          >
            Política de Privacidade (LGPD)
          </button>
          .
        </p>
        <Button type="button" variant="dark" size="sm" onClick={dismiss} className="min-h-10 shrink-0">
          Entendi
        </Button>
      </div>
    </aside>
  );
}
