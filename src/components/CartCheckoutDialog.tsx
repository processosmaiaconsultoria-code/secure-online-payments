import * as Dialog from "@radix-ui/react-dialog";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Barcode,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  ExternalLink,
  Loader2,
  QrCode,
  RefreshCw,
  ShieldCheck,
  ShoppingBag,
  TicketPercent,
  Trash2,
  UserCheck,
  X,
} from "lucide-react";
import { useEffect, useState } from "react";

import { Button } from "@/components/ui/button";
import { courseCapacity, type EnrollmentSize } from "@/data/vacation-courses";
import {
  calculateCartSummary,
  formatCpfCnpj,
  formatPhoneBR,
  isValidCpfCnpj,
  digitsOnly,
  MAX_CREDIT_CARD_INSTALLMENTS,
  type CartItem,
} from "@/lib/cart";
import { cn } from "@/lib/utils";
import {
  createAsaasCheckout,
  getAsaasPaymentStatus,
  type AsaasBillingType,
  type AsaasCheckoutResult,
} from "@/lib/asaas-checkout";

type CheckoutStep = "cart" | "customer" | "payment" | "result";

type CartCheckoutDialogProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CartItem[];
  voucher: string;
  onVoucherChange: (voucher: string) => void;
  onUpdateSize: (courseId: string, size: EnrollmentSize) => void;
  onRemoveItem: (courseId: string) => void;
  onClearCart: () => void;
  formatCurrency: (value: number) => string;
  onOpenLegal?: (type: "privacy" | "terms") => void;
};

const stepLabels: Array<{ id: CheckoutStep; label: string; number: number }> = [
  { id: "cart", label: "Carrinho", number: 1 },
  { id: "customer", label: "Seus dados", number: 2 },
  { id: "payment", label: "Pagamento", number: 3 },
  { id: "result", label: "Confirmação", number: 4 },
];

export function CartCheckoutDialog({
  open,
  onOpenChange,
  items,
  voucher,
  onVoucherChange,
  onUpdateSize,
  onRemoveItem,
  onClearCart,
  formatCurrency,
  onOpenLegal,
}: CartCheckoutDialogProps) {
  const [step, setStep] = useState<CheckoutStep>("cart");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [mobilePhone, setMobilePhone] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const [partnerName, setPartnerName] = useState("");
  const [lgpdAccepted, setLgpdAccepted] = useState(false);
  const [customerError, setCustomerError] = useState("");

  const [billingType, setBillingType] = useState<AsaasBillingType>("PIX");
  const [installmentCount, setInstallmentCount] = useState(1);
  const [orderId, setOrderId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const [checkoutResult, setCheckoutResult] = useState<AsaasCheckoutResult | null>(null);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [paymentStatusLabel, setPaymentStatusLabel] = useState("");
  const [isCheckingStatus, setIsCheckingStatus] = useState(false);
  const [pollCount, setPollCount] = useState(0);
  const [pixCopied, setPixCopied] = useState(false);

  const summary = calculateCartSummary(items, voucher);

  useEffect(() => {
    if (!open) {
      if (paymentConfirmed) {
        setStep("cart");
        setCheckoutResult(null);
        setPaymentConfirmed(false);
        setPaymentStatusLabel("");
      }
      setSubmitError("");
      setCustomerError("");
    }
  }, [open, paymentConfirmed]);

  useEffect(() => {
    if (step !== "result") setOrderId(null);
  }, [step, items, voucher, billingType, installmentCount, name, email, mobilePhone, cpfCnpj, partnerName]);

  useEffect(() => {
    if (!open || step !== "result" || !checkoutResult || paymentConfirmed || pollCount >= 15) return;

    const interval = window.setInterval(() => {
      void handleCheckPaymentStatus(true);
      setPollCount((count) => count + 1);
    }, 20_000);

    return () => window.clearInterval(interval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, step, checkoutResult?.orderId, paymentConfirmed, pollCount]);

  function validateCustomerStep(): boolean {
    if (name.trim().length < 3) {
      setCustomerError("Informe seu nome completo.");
      return false;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setCustomerError("Informe um e-mail válido para receber a confirmação.");
      return false;
    }
    const phoneDigits = digitsOnly(mobilePhone);
    if (phoneDigits.length < 10 || phoneDigits.length > 11) {
      setCustomerError("Informe um WhatsApp/telefone válido com DDD.");
      return false;
    }
    if (!isValidCpfCnpj(cpfCnpj)) {
      setCustomerError("Informe um CPF ou CNPJ válido (obrigatório para emissão da cobrança).");
      return false;
    }
    if (!lgpdAccepted) {
      setCustomerError("Confirme a ciência da Política de Privacidade (LGPD) e dos Termos de Inscrição.");
      return false;
    }
    setCustomerError("");
    return true;
  }

  async function handleSubmitCheckout() {
    if (!validateCustomerStep()) {
      setStep("customer");
      return;
    }

    setIsSubmitting(true);
    setSubmitError("");

    try {
      const currentOrderId = orderId ?? window.crypto.randomUUID();
      setOrderId(currentOrderId);
      const result = await createAsaasCheckout({
        data: {
          orderId: currentOrderId,
          items: items.map((item) => ({ courseId: item.courseId, size: item.size })),
          voucher,
          billingType,
          installmentCount,
          customer: {
            name: name.trim(),
            email: email.trim(),
            mobilePhone,
            cpfCnpj,
            partnerName: summary.hasCoupleItem ? partnerName.trim() : "",
          },
        },
      });

      setCheckoutResult(result);
      setPollCount(0);
      setPaymentStatusLabel(result.status);
      setPaymentConfirmed(
        result.status === "RECEIVED" ||
          result.status === "CONFIRMED" ||
          result.status === "RECEIVED_IN_CASH",
      );
      setStep("result");
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Não foi possível gerar o pagamento no Asaas. Tente novamente.";
      setSubmitError(message);
    } finally {
      setIsSubmitting(false);
    }
  }

  async function handleCheckPaymentStatus(silent = false) {
    if (!checkoutResult) return;
    if (!silent) setIsCheckingStatus(true);
    try {
      const res = await getAsaasPaymentStatus({
        data: {
          orderId: checkoutResult.orderId,
          statusToken: checkoutResult.statusToken,
        },
      });
      setPaymentStatusLabel(res.status);
      if (res.confirmed) {
        setPaymentConfirmed(true);
        onClearCart();
      }
    } catch {
      // Ignore silent polling errors
    } finally {
      if (!silent) setIsCheckingStatus(false);
    }
  }

  async function handleCopyPix() {
    if (!checkoutResult?.pixQrCode?.payload) return;
    try {
      await navigator.clipboard.writeText(checkoutResult.pixQrCode.payload);
      setPixCopied(true);
      window.setTimeout(() => setPixCopied(false), 2500);
    } catch {
      setPixCopied(false);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/75 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-1.5rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-sm bg-card p-5 shadow-dialog outline-none data-[state=open]:animate-in data-[state=open]:zoom-in-95 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-sm bg-course px-3 py-1.5 text-[10px] font-semibold tracking-wide text-course-foreground">
                <ShoppingBag className="size-3.5" />
                INSCRIÇÃO ONLINE
              </span>
              {summary.count > 0 && step !== "result" && (
                <span className="text-xs font-semibold text-muted-foreground">
                  {summary.count} {summary.count === 1 ? "curso" : "cursos"}
                </span>
              )}
            </div>
            <Dialog.Close asChild>
              <Button variant="ghost" size="icon" aria-label="Fechar carrinho">
                <X className="size-5" />
              </Button>
            </Dialog.Close>
          </div>

          <Dialog.Title className="mt-4 text-2xl font-semibold leading-tight sm:text-3xl">
            {step === "cart" && "Seu carrinho de cursos"}
            {step === "customer" && "Seus dados para inscrição"}
            {step === "payment" && "Forma de pagamento"}
            {step === "result" && (paymentConfirmed ? "Inscrição confirmada!" : "Pagamento gerado")}
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            {step === "cart" && "Combine quantos cursos quiser e escolha entre inscrição individual ou casal."}
            {step === "customer" && "Dados utilizados para emissão da cobrança segura via Asaas e confirmação da vaga."}
            {step === "payment" && "Escolha como deseja pagar. A vaga é reservada automaticamente após a confirmação."}
            {step === "result" &&
              (paymentConfirmed
                ? "Seu pagamento foi aprovado e sua vaga está garantida."
                : "Conclua o pagamento abaixo para confirmar sua vaga automaticamente.")}
          </Dialog.Description>

          {/* Stepper */}
          <nav aria-label="Etapas da compra" className="mt-5 grid grid-cols-4 gap-2 border-y border-ink/10 py-3">
            {stepLabels.map((item) => {
              const currentIdx = stepLabels.findIndex((s) => s.id === step);
              const itemIdx = stepLabels.findIndex((s) => s.id === item.id);
              const isActive = item.id === step;
              const isDone = itemIdx < currentIdx || (item.id === "result" && paymentConfirmed);
              return (
                <div key={item.id} className="flex items-center gap-2">
                  <span
                    className={cn(
                      "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-bold",
                      isDone
                        ? "bg-course text-course-foreground"
                        : isActive
                          ? "bg-ink text-on-ink"
                          : "bg-surface text-muted-foreground",
                    )}
                  >
                    {isDone ? <Check className="size-3.5" /> : item.number}
                  </span>
                  <span
                    className={cn(
                      "truncate text-xs font-semibold",
                      isActive || isDone ? "text-ink" : "text-muted-foreground",
                    )}
                  >
                    {item.label}
                  </span>
                </div>
              );
            })}
          </nav>

          {/* STEP 1: CART */}
          {step === "cart" && (
            <div className="mt-5">
              {summary.count === 0 ? (
                <div className="rounded-sm border border-ink/10 bg-surface p-8 text-center">
                  <ShoppingBag className="mx-auto size-8 text-muted-foreground" />
                  <p className="mt-3 font-semibold text-ink">Seu carrinho está vazio</p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Escolha um ou mais cursos na programação para iniciar sua inscrição.
                  </p>
                  <Dialog.Close asChild>
                    <Button variant="dark" className="mt-5">
                      Ver cursos disponíveis
                    </Button>
                  </Dialog.Close>
                </div>
              ) : (
                <>
                  <ul className="space-y-3">
                    {summary.items.map(({ course, size, unitPrice, basePrice }) => (
                      <li
                        key={course.id}
                        className="rounded-sm border border-ink/10 bg-surface p-4"
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <p className="text-xs font-semibold text-course">{course.level}</p>
                            <h3 className="mt-0.5 text-base font-semibold text-ink">{course.title}</h3>
                            <p className="mt-1 text-xs text-muted-foreground">
                              {course.weekLabel} · {course.dates} · {course.time} · {course.meetings} encontros (até{" "}
                              {courseCapacity} alunos)
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(course.id)}
                            aria-label={`Remover ${course.title} do carrinho`}
                            className="cursor-pointer rounded-sm p-1.5 text-muted-foreground transition-colors hover:bg-card hover:text-destructive"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>

                        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-ink/10 pt-3">
                          <div className="inline-flex rounded-sm border border-ink/15 bg-card p-0.5">
                            <button
                              type="button"
                              onClick={() => onUpdateSize(course.id, "individual")}
                              className={cn(
                                "cursor-pointer rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors",
                                size === "individual"
                                  ? "bg-course text-course-foreground"
                                  : "text-muted-foreground hover:text-ink",
                              )}
                            >
                              1 pessoa
                            </button>
                            <button
                              type="button"
                              onClick={() => onUpdateSize(course.id, "couple")}
                              className={cn(
                                "cursor-pointer rounded-sm px-3 py-1.5 text-xs font-semibold transition-colors",
                                size === "couple"
                                  ? "bg-course text-course-foreground"
                                  : "text-muted-foreground hover:text-ink",
                              )}
                            >
                              Casal (2 pessoas)
                            </button>
                          </div>

                          <div className="text-right">
                            {unitPrice < basePrice && (
                              <span className="mr-2 text-xs text-muted-foreground line-through">
                                {formatCurrency(basePrice)}
                              </span>
                            )}
                            <span className="text-base font-semibold text-ink">{formatCurrency(unitPrice)}</span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-5 rounded-sm border border-ink/10 bg-surface p-4">
                    <label htmlFor="cart-voucher" className="flex items-center gap-2 text-sm font-semibold text-ink">
                      <TicketPercent className="size-4 text-course" />Voucher para alunos regulares
                    </label>
                    <input
                      id="cart-voucher"
                      value={voucher}
                      onChange={(event) => onVoucherChange(event.target.value)}
                      autoComplete="off"
                      spellCheck={false}
                      placeholder="Digite o código fornecido pela escola"
                      className="mt-2 min-h-11 w-full rounded-sm border border-ink/15 bg-card px-3 text-sm uppercase outline-none placeholder:normal-case placeholder:text-muted-foreground focus:border-course"
                    />
                    {voucher.trim() && (
                      <p className={cn("mt-2 text-xs", summary.hasVoucher ? "text-course" : "text-destructive")} role="status">
                        {summary.hasVoucher ? "Voucher aplicado ao resumo." : "Voucher não reconhecido. Confira o código."}
                      </p>
                    )}
                  </div>

                  <div className="mt-5 border-t border-ink/10 pt-4 text-sm">
                    {summary.discount > 0 && (
                      <>
                        <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>{formatCurrency(summary.subtotal)}</span></div>
                        <div className="mt-1 flex justify-between text-course"><span>Desconto do voucher</span><span>− {formatCurrency(summary.discount)}</span></div>
                      </>
                    )}
                    <div className="mt-2 flex items-baseline justify-between">
                      <span className="font-semibold text-ink">Total ({summary.count} {summary.count === 1 ? "curso" : "cursos"})</span>
                      <span className="text-2xl font-semibold text-ink">{formatCurrency(summary.total)}</span>
                    </div>
                  </div>

                  <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                    <Dialog.Close asChild>
                      <Button type="button" variant="outline">
                        Adicionar mais cursos
                      </Button>
                    </Dialog.Close>
                    <Button type="button" variant="dark" onClick={() => setStep("customer")}>
                      Continuar para seus dados
                      <ArrowRight className="size-4" />
                    </Button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* STEP 2: CUSTOMER DATA */}
          {step === "customer" && (
            <form
              className="mt-5 space-y-4"
              onSubmit={(event) => {
                event.preventDefault();
                if (validateCustomerStep()) setStep("payment");
              }}
            >
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="sm:col-span-2">
                  <label htmlFor="checkout-name" className="block text-sm font-semibold text-ink">
                    Nome completo *
                  </label>
                  <input
                    id="checkout-name"
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Como aparecerá na lista de presença"
                    className="mt-1.5 min-h-11 w-full rounded-sm border border-ink/15 bg-background px-3 text-sm outline-none focus:border-course"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-email" className="block text-sm font-semibold text-ink">
                    E-mail *
                  </label>
                  <input
                    id="checkout-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="voce@exemplo.com"
                    className="mt-1.5 min-h-11 w-full rounded-sm border border-ink/15 bg-background px-3 text-sm outline-none focus:border-course"
                  />
                </div>

                <div>
                  <label htmlFor="checkout-phone" className="block text-sm font-semibold text-ink">
                    WhatsApp / Telefone *
                  </label>
                  <input
                    id="checkout-phone"
                    type="tel"
                    required
                    value={mobilePhone}
                    onChange={(e) => setMobilePhone(formatPhoneBR(e.target.value))}
                    placeholder="(43) 99999-9999"
                    className="mt-1.5 min-h-11 w-full rounded-sm border border-ink/15 bg-background px-3 text-sm outline-none focus:border-course"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label htmlFor="checkout-cpfcnpj" className="block text-sm font-semibold text-ink">
                    CPF ou CNPJ *
                  </label>
                  <input
                    id="checkout-cpfcnpj"
                    type="text"
                    inputMode="numeric"
                    required
                    value={cpfCnpj}
                    onChange={(e) => setCpfCnpj(formatCpfCnpj(e.target.value))}
                    placeholder="000.000.000-00"
                    className="mt-1.5 min-h-11 w-full rounded-sm border border-ink/15 bg-background px-3 text-sm outline-none focus:border-course"
                  />
                  <p className="mt-1 text-xs text-muted-foreground">
                    Exigido para emissão da cobrança bancária (Pix, cartão ou boleto) e confirmação automática, conforme LGPD.
                  </p>
                </div>

                {summary.hasCoupleItem && (
                  <div className="sm:col-span-2">
                    <label htmlFor="checkout-partner" className="block text-sm font-semibold text-ink">
                      Nome do(a) acompanhante (opcional)
                    </label>
                    <input
                      id="checkout-partner"
                      type="text"
                      value={partnerName}
                      onChange={(e) => setPartnerName(e.target.value)}
                      placeholder="Nome de quem vai dançar com você na inscrição de casal"
                      className="mt-1.5 min-h-11 w-full rounded-sm border border-ink/15 bg-background px-3 text-sm outline-none focus:border-course"
                    />
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-border bg-surface p-3.5 text-xs leading-relaxed text-muted-foreground">
                    <input
                      type="checkbox"
                      checked={lgpdAccepted}
                      onChange={(e) => setLgpdAccepted(e.target.checked)}
                      className="mt-0.5 size-4 shrink-0 accent-course"
                    />
                    <span>
                      Li e concordo com a{" "}
                      <button
                        type="button"
                        onClick={() => onOpenLegal?.("privacy")}
                        className="cursor-pointer font-semibold text-foreground underline underline-offset-4 hover:text-course"
                      >
                        Política de Privacidade (LGPD)
                      </button>{" "}
                      e os{" "}
                      <button
                        type="button"
                        onClick={() => onOpenLegal?.("terms")}
                        className="cursor-pointer font-semibold text-foreground underline underline-offset-4 hover:text-course"
                      >
                        Termos de Inscrição
                      </button>
                      , autorizando o tratamento dos meus dados para emissão da cobrança e gestão da minha vaga.
                    </span>
                  </label>
                </div>
              </div>

              {customerError && (
                <p className="flex items-center gap-2 rounded-sm bg-destructive/10 p-3 text-xs font-medium text-destructive">
                  <AlertCircle className="size-4 shrink-0" />
                  {customerError}
                </p>
              )}

              <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-between">
                <Button type="button" variant="outline" onClick={() => setStep("cart")}>
                  <ArrowLeft className="size-4" />
                  Voltar ao carrinho
                </Button>
                <Button type="submit" variant="dark">
                  Escolher pagamento
                  <ArrowRight className="size-4" />
                </Button>
              </div>
            </form>
          )}

          {/* STEP 3: PAYMENT METHOD */}
          {step === "payment" && (
            <div className="mt-5 space-y-5">
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  {
                    id: "PIX" as const,
                    title: "Pix",
                    subtitle: "Aprovação imediata via QR Code",
                    icon: QrCode,
                  },
                  {
                    id: "CREDIT_CARD" as const,
                    title: "Cartão de Crédito",
                    subtitle: "Em até 3x no ambiente seguro Asaas",
                    icon: CreditCard,
                  },
                  {
                    id: "BOLETO" as const,
                    title: "Boleto Bancário",
                    subtitle: "Compensação em até 2 dias úteis",
                    icon: Barcode,
                  },
                ].map((option) => {
                  const Icon = option.icon;
                  const selected = billingType === option.id;
                  return (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => {
                        setBillingType(option.id);
                        if (option.id !== "CREDIT_CARD") setInstallmentCount(1);
                      }}
                      className={cn(
                        "cursor-pointer rounded-sm border p-4 text-left transition-colors",
                        selected
                          ? "border-course bg-surface"
                          : "border-ink/15 bg-card hover:border-ink/40",
                      )}
                    >
                      <Icon className={cn("size-5", selected ? "text-course" : "text-muted-foreground")} />
                      <p className="mt-2.5 text-sm font-semibold text-ink">{option.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{option.subtitle}</p>
                    </button>
                  );
                })}
              </div>

              {billingType === "CREDIT_CARD" && (
                <div className="rounded-sm border border-ink/10 bg-card p-4">
                  <label htmlFor="credit-installments" className="text-sm font-semibold text-ink">Parcelamento</label>
                  <select
                    id="credit-installments"
                    value={installmentCount}
                    onChange={(event) => setInstallmentCount(Number(event.target.value))}
                    className="mt-2 min-h-11 w-full rounded-sm border border-ink/15 bg-background px-3 text-sm outline-none focus:border-course"
                  >
                    {Array.from({ length: MAX_CREDIT_CARD_INSTALLMENTS }, (_, index) => index + 1).map((count) => (
                      <option key={count} value={count}>
                        {count === 1 ? `À vista · ${formatCurrency(summary.total)}` : `${count}x de ${formatCurrency(summary.total / count)} · total ${formatCurrency(summary.total)}`}
                      </option>
                    ))}
                  </select>
                  <p className="mt-2 text-xs leading-relaxed text-muted-foreground">Parcelamento do valor total, sujeito à aprovação do cartão pela operadora.</p>
                </div>
              )}

              <div className="rounded-sm border border-ink/10 bg-surface p-4">
                <p className="text-xs font-bold tracking-wide text-muted-foreground">RESUMO DO PEDIDO</p>
                <ul className="mt-2.5 space-y-1.5 text-sm">
                  {summary.items.map(({ course, size, unitPrice }) => (
                    <li key={course.id} className="flex justify-between gap-3">
                      <span className="text-ink">
                        {course.shortTitle}{" "}
                        <span className="text-xs text-muted-foreground">
                          ({size === "couple" ? "Casal" : "1 pessoa"})
                        </span>
                      </span>
                      <span className="shrink-0 font-semibold">{formatCurrency(unitPrice)}</span>
                    </li>
                  ))}
                </ul>
                {summary.discount > 0 && (
                  <div className="mt-3 flex justify-between border-t border-ink/10 pt-3 text-sm text-course"><span>Desconto do voucher</span><span>− {formatCurrency(summary.discount)}</span></div>
                )}
                <div className="mt-3 flex items-baseline justify-between border-t border-ink/10 pt-3">
                  <span className="text-sm font-semibold text-ink">Total a pagar{billingType === "CREDIT_CARD" && installmentCount > 1 ? ` em ${installmentCount}x` : ""}</span>
                  <span className="text-2xl font-semibold text-ink">{formatCurrency(summary.total)}</span>
                </div>
              </div>

              <div className="flex items-start gap-2.5 rounded-sm bg-surface p-3.5 text-xs leading-relaxed text-muted-foreground">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-course" />
                <span>
                  Pagamento processado via <strong>Asaas</strong> em ambiente criptografado. Seus dados de cartão nunca
                  passam por esta página.
                </span>
              </div>

              {submitError && (
                <p className="flex items-start gap-2 rounded-sm bg-destructive/10 p-3 text-xs font-medium text-destructive">
                  <AlertCircle className="mt-0.5 size-4 shrink-0" />
                  <span>{submitError}</span>
                </p>
              )}

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-between">
                <Button type="button" variant="outline" onClick={() => setStep("customer")} disabled={isSubmitting}>
                  <ArrowLeft className="size-4" />
                  Voltar aos dados
                </Button>
                <Button type="button" variant="dark" onClick={handleSubmitCheckout} disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Gerando pagamento...
                    </>
                  ) : (
                    <>
                      Finalizar e gerar pagamento
                      <ArrowRight className="size-4" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          )}

          {/* STEP 4: RESULT / CONFIRMATION */}
          {step === "result" && checkoutResult && (
            <div className="mt-5 space-y-5">
              {paymentConfirmed ? (
                <div className="rounded-sm border border-course/30 bg-surface p-6 text-center">
                  <CheckCircle2 className="mx-auto size-12 text-course" />
                  <h3 className="mt-3 text-xl font-semibold text-ink">Pagamento confirmado!</h3>
                  <p className="mt-2 text-sm text-muted-foreground">
                    Referência <strong>{checkoutResult.orderReference}</strong> · Valor{" "}
                    <strong>{formatCurrency(checkoutResult.totalAmount)}</strong>.
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                    Guarde a referência deste pedido. No dia da aula, chegue 15 minutos antes: o professor abre a sala.
                  </p>
                  <Dialog.Close asChild>
                    <Button variant="dark" className="mt-6 w-full sm:w-auto">
                      Concluir
                    </Button>
                  </Dialog.Close>
                </div>
              ) : (
                <>
                  {checkoutResult.billingType === "PIX" && checkoutResult.pixQrCode && (
                    <div className="rounded-sm border border-ink/10 bg-surface p-5 text-center">
                      <p className="text-sm font-semibold text-ink">
                        Escaneie o QR Code Pix para pagar {formatCurrency(checkoutResult.totalAmount)}
                      </p>
                      <div className="mx-auto mt-4 w-fit rounded-sm bg-white p-3 shadow-sm">
                        <img
                          src={`data:image/png;base64,${checkoutResult.pixQrCode.encodedImage}`}
                          alt="QR Code Pix para pagamento"
                          className="size-48 object-contain"
                        />
                      </div>
                      <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:justify-center">
                        <Button type="button" variant="dark" onClick={handleCopyPix}>
                          {pixCopied ? <Check className="size-4" /> : <Copy className="size-4" />}
                          {pixCopied ? "Código Pix copiado!" : "Copiar código Pix"}
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => void handleCheckPaymentStatus(false)}
                          disabled={isCheckingStatus}
                        >
                          {isCheckingStatus ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <RefreshCw className="size-4" />
                          )}
                          Já paguei — verificar
                        </Button>
                      </div>
                    </div>
                  )}

                  {checkoutResult.billingType === "PIX" && !checkoutResult.pixQrCode && checkoutResult.invoiceUrl && (
                    <div className="rounded-sm border border-ink/10 bg-surface p-5 text-center">
                      <QrCode className="mx-auto size-8 text-course" />
                      <p className="mt-3 text-sm font-semibold text-ink">Abra a fatura segura para obter o Pix</p>
                      <p className="mt-2 text-sm text-muted-foreground">O QR Code não pôde ser exibido aqui. Você pode concluir o mesmo pagamento na página do Asaas.</p>
                      <Button asChild variant="dark" className="mt-4">
                        <a href={checkoutResult.invoiceUrl} target="_blank" rel="noreferrer">Abrir fatura Pix <ExternalLink className="size-4" /></a>
                      </Button>
                    </div>
                  )}

                  {checkoutResult.billingType !== "PIX" && (
                    <div className="rounded-sm border border-ink/10 bg-surface p-5">
                      <div className="flex items-start gap-3">
                        <UserCheck className="mt-0.5 size-5 shrink-0 text-course" />
                        <div>
                          <p className="font-semibold text-ink">
                            Cobrança gerada no valor de {formatCurrency(checkoutResult.totalAmount)}
                          </p>
                          <p className="mt-1 text-sm text-muted-foreground">
                            Clique no botão abaixo para abrir a página segura do Asaas e finalizar seu{" "}
                            {checkoutResult.billingType === "CREDIT_CARD" ? "cartão de crédito" : "boleto"}.
                          </p>
                        </div>
                      </div>
                      <div className="mt-4 flex flex-wrap gap-2">
                        {checkoutResult.invoiceUrl && (
                          <Button asChild variant="dark">
                            <a href={checkoutResult.invoiceUrl} target="_blank" rel="noreferrer">
                              Abrir pagamento seguro Asaas
                              <ExternalLink className="size-4" />
                            </a>
                          </Button>
                        )}
                        {checkoutResult.bankSlipUrl && (
                          <Button asChild variant="outline">
                            <a href={checkoutResult.bankSlipUrl} target="_blank" rel="noreferrer">
                              Visualizar boleto
                              <ExternalLink className="size-4" />
                            </a>
                          </Button>
                        )}
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => void handleCheckPaymentStatus(false)}
                          disabled={isCheckingStatus}
                        >
                          {isCheckingStatus ? (
                            <Loader2 className="size-4 animate-spin" />
                          ) : (
                            <RefreshCw className="size-4" />
                          )}
                          Verificar confirmação
                        </Button>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                    <span>
                      Status atual: <strong className="text-ink">{paymentStatusLabel || checkoutResult.status}</strong>
                    </span>
                    {checkoutResult.invoiceUrl && checkoutResult.billingType === "PIX" && (
                      <a
                        href={checkoutResult.invoiceUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-semibold underline underline-offset-4 hover:text-ink"
                      >
                        Ver fatura no Asaas
                        <ExternalLink className="size-3.5" />
                      </a>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
