import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { z } from "zod";
import { createFileRoute } from "@tanstack/react-router";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Clock3,
  CreditCard,
  MapPin,
  Menu,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useEditorialMotion } from "@/hooks/use-editorial-motion";

import heroAsset from "@/assets/bogo-dance-hero.png.asset.json";
import logoAsset from "@/assets/bogo-logo.png.asset.json";
import { CartCheckoutDialog } from "@/components/CartCheckoutDialog";
import {
  COMPANY_LEGAL_INFO,
  LegalModal,
  PrivacyNoticeBanner,
  type LegalDocumentType,
} from "@/components/LegalDialogs";
import { SHOW_TESTIMONIALS, Testimonials } from "@/components/Testimonials";
import { Button } from "@/components/ui/button";
import {
  calendarWeeks,
  courseCapacity,
  courseGoals,
  courses,
  filterCourses,
  faqs,
  type Course,
  type EnrollmentSize,
} from "@/data/vacation-courses";
import {
  addCourseToCart,
  calculateCartSummary,
  CART_STORAGE_KEY,
  removeCourseFromCart,
  updateCartItemSize,
  type CartItem,
} from "@/lib/cart";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/")({
  validateSearch: z.object({
    semana: z.number().optional(),
    objetivo: z.string().optional(),
    calendario: z.number().optional(),
  }),
  head: () => ({
    meta: [
      { title: "Cursos de Férias 2027 | Escola de Dança Augusto Bogo" },
      {
        name: "description",
        content:
          "Aprenda a dançar nos Cursos de Férias 2027 da Escola de Dança Augusto Bogo, em Londrina. Cursos de 4 ou 8 encontros, de 11/01 a 04/02, sem precisar de par.",
      },
      { property: "og:title", content: "Cursos de Férias 2027 | Augusto Bogo" },
      {
        property: "og:description",
        content:
          "Cursos de 4 ou 8 encontros para aprender um ritmo e entrar na pista com confiança. Inscrições online em Londrina/PR.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: heroAsset.url },
      { name: "twitter:image", content: heroAsset.url },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function formatCurrency(value: number) {
  return value.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

const weekFilters = [
  { value: 0, label: "Todos os cursos" },
  { value: 1, label: "Semana 1" },
  { value: 2, label: "Semana 2" },
  { value: 3, label: "Semana 3" },
  { value: 4, label: "Semana 4" },
] as const;

function Brand({ inverse = false }: { inverse?: boolean }) {
  return (
    <a href="#inicio" className="group flex items-center gap-3" aria-label="Augusto Bogo — início">
      <img
        src={logoAsset.url}
        alt="Monograma A.B"
        className="size-11 shrink-0 rounded-sm object-cover"
      />
      <span className={cn("leading-none", inverse ? "text-on-ink" : "text-ink")}>
        <span className="block font-sans text-lg font-semibold tracking-[0.035em]">AUGUSTO BOGO</span>
        <span className={cn("mt-1 block text-[10px] font-medium tracking-[0.08em]", inverse ? "text-on-ink-muted" : "text-muted-foreground")}>
          ESCOLA DE DANÇA · LONDRINA/PR
        </span>
      </span>
    </a>
  );
}

function Header({ cartCount, onOpenCart }: { cartCount: number; onOpenCart: () => void }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { href: "#cursos", label: "Cursos" },
    { href: "#calendario", label: "Calendário" },
    { href: "#como-funciona", label: "Como funciona" },
    { href: "#duvidas", label: "Dúvidas" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-background/95 backdrop-blur-md">
      <div className="page-shell flex h-20 items-center justify-between gap-4">
        <Brand />
        <nav className="hidden items-center gap-7 lg:flex" aria-label="Navegação principal">
          {links.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="text-sm font-semibold text-muted-foreground transition-colors hover:text-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2">
          {cartCount > 0 && (
            <Button
              type="button"
              variant="dark"
              size="sm"
              onClick={onOpenCart}
              aria-label={`Finalizar inscrição com ${cartCount} ${cartCount === 1 ? "curso" : "cursos"}`}
              className="min-h-11 gap-2 bg-course px-3.5 text-course-foreground hover:bg-course-strong"
            >
              <ShoppingBag className="size-4" />
              <span>Finalizar ({cartCount})</span>
            </Button>
          )}
          <Button asChild size="sm" className="hidden min-h-11 md:inline-flex">
            <a href="#cursos">Escolher meu curso</a>
          </Button>
          <Button
            variant="ghost"
            size="icon"
            className="min-h-11 min-w-11 md:hidden"
            aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? <X /> : <Menu />}
          </Button>
        </div>
      </div>
      <div className="reading-progress" aria-hidden="true" />
      {menuOpen && (
        <nav className="border-t border-ink/10 bg-background px-6 py-5 md:hidden" aria-label="Navegação móvel">
          <div className="flex flex-col gap-1">
            {links.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="rounded-lg px-3 py-3 font-semibold hover:bg-surface"
                onClick={() => setMenuOpen(false)}
              >
                {link.label}
              </a>
            ))}
          </div>
        </nav>
      )}
    </header>
  );
}

function Hero() {
  const [activeSlide, setActiveSlide] = useState(0);
  const heroSlides = [
    {
      src: "/images/tango-hero.jpg",
      alt: "Casal dançando tango na Escola de Dança Augusto Bogo",
      objectPosition: "object-top",
    },
    {
      src: "/images/casal-hero-2.jpg",
      alt: "Casal dançando em apresentação da Escola de Dança Augusto Bogo",
      objectPosition: "object-top",
    },
    {
      src: "/images/casal-hero-3.jpg",
      alt: "Casal dançando sertanejo na Escola de Dança Augusto Bogo",
      objectPosition: "object-top",
    },
    {
      src: "/images/hero-1.jpg",
      alt: "Turma dançando a dois na Escola de Dança Augusto Bogo",
      objectPosition: "object-center",
    },
    {
      src: "/images/hero-2.jpg",
      alt: "Casais praticando no salão da Escola de Dança Augusto Bogo",
      objectPosition: "object-center",
    },
    {
      src: "/images/hero-3.jpg",
      alt: "Alunos sorrindo reunidos na Escola de Dança Augusto Bogo",
      objectPosition: "object-center",
    },
    {
      src: "/images/hero-4.jpg",
      alt: "Aula em grupo no salão da Escola de Dança Augusto Bogo",
      objectPosition: "object-center",
    },
    {
      src: "/images/hero-5.jpg",
      alt: "Turma celebrando após a aula na Escola de Dança Augusto Bogo",
      objectPosition: "object-center",
    },
    {
      src: "/images/hero-6.jpg",
      alt: "Casais dançando em frente ao logo da Escola de Dança Augusto Bogo",
      objectPosition: "object-center",
    },
    {
      src: "/images/hero-7.jpg",
      alt: "Alunos dançando com alegria na Escola de Dança Augusto Bogo",
      objectPosition: "object-center",
    },
    {
      src: "/images/hero-8.jpg",
      alt: "Roda de alunos com professor na Escola de Dança Augusto Bogo",
      objectPosition: "object-center",
    },
  ];

  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setReducedMotion(window.matchMedia("(prefers-reduced-motion: reduce)").matches);

    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % heroSlides.length);
    }, 2000);

    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  return (
    <>
      <section id="inicio" className="overflow-hidden bg-surface text-foreground">
        <div className="page-shell grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:py-20">
          <div className="min-w-0">
            <div className="hero-enter flex items-center gap-3">
              <span className="h-px w-9 bg-primary/60" />
              <p className="eyebrow text-muted-foreground">CURSOS DE FÉRIAS 2027 · LONDRINA/PR</p>
            </div>
            <h1 className="hero-enter hero-delay-1 hero-title mt-7">
              Neste verão,<br />a pista também<br />é seu lugar.
            </h1>
            <p className="hero-enter hero-delay-2 mt-7 max-w-lg text-base leading-8 text-muted-foreground sm:text-lg">
              Descubra o prazer de dançar na Augusto Bogo. Cursos de quatro ou oito encontros para começar ou explorar um novo ritmo — sem precisar de par ou experiência nas turmas iniciantes.
            </p>
            <p className="hero-enter hero-delay-2 mt-5 flex items-center gap-2 text-sm font-semibold text-foreground">
              <CalendarDays className="size-4 text-primary" />
              11 de janeiro a 04 de fevereiro de 2027
            </p>
            <div className="hero-enter hero-delay-3 mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="min-h-12">
                <a href="#cursos">
                  Escolher meu curso
                  <ArrowDown className="size-4" />
                </a>
              </Button>
            </div>
          </div>
          <figure className="hero-image-enter relative mx-auto w-full max-w-xl">
            <div
              onClick={() => setActiveSlide((prev) => (prev + 1) % heroSlides.length)}
              className="relative aspect-[4/5] cursor-pointer overflow-hidden rounded-2xl border border-border bg-surface sm:aspect-[5/6]"
            >
              {heroSlides.map((slide, index) => (
                <div
                  key={slide.src}
                  className={cn(
                    "absolute inset-0 size-full transition-opacity ease-in-out",
                    reducedMotion ? "duration-0" : "duration-500",
                    activeSlide === index ? "z-10 opacity-100" : "z-0 opacity-0",
                  )}
                >
                  <img
                    src={slide.src}
                    alt=""
                    aria-hidden="true"
                    className="absolute inset-0 size-full scale-110 object-cover blur-2xl brightness-90"
                  />
                  <img
                    src={slide.src}
                    alt={slide.alt}
                    fetchPriority={index === 0 ? "high" : "auto"}
                    width={1024}
                    height={1536}
                    className="relative z-10 size-full object-contain"
                  />
                </div>
              ))}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 z-20 bg-gradient-to-t from-black/25 via-transparent to-transparent"
              />
            </div>
            <figcaption className="mt-5 flex flex-wrap items-center justify-between gap-3 border-b border-border pb-5">
              <p className="text-sm text-muted-foreground">Um novo ritmo. Uma boa lembrança.</p>
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-1" aria-label="Alternar foto inicial">
                  {heroSlides.map((slide, index) => (
                    <button
                      key={slide.src}
                      type="button"
                      aria-label={`Mostrar foto ${index + 1}`}
                      aria-pressed={activeSlide === index}
                      onClick={() => setActiveSlide(index)}
                      className={cn(
                        "h-1.5 cursor-pointer rounded-full transition-all",
                        activeSlide === index ? "w-4 bg-ink" : "w-1.5 bg-ink/25 hover:bg-ink/50",
                      )}
                    />
                  ))}
                </div>
                <span className="shrink-0 text-xs font-semibold text-foreground">4 OU 8 ENCONTROS</span>
              </div>
            </figcaption>
          </figure>
        </div>
      </section>

      <div className="border-y border-border bg-card">
        <div className="page-shell grid gap-4 py-5 sm:grid-cols-3">
          {[
            { icon: CreditCard, label: "Inscrição online", sub: "Pix, cartão ou boleto" },
            { icon: Users, label: "Não precisa de par", sub: "Inscrição individual ou casal" },
            { icon: ShieldCheck, label: "Vagas por ordem de pagamento", sub: "Confirmação automática" },
          ].map((item) => (
            <div key={item.label} className="flex items-center gap-3">
              <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-surface text-primary">
                <item.icon className="size-4" />
              </span>
              <div>
                <p className="text-sm font-semibold text-foreground">{item.label}</p>
                <p className="text-xs text-muted-foreground">{item.sub}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

function Modalities() {
  return (
    <section className="section-space bg-background">
      <div className="page-shell">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:items-center lg:gap-20">
          <div>
            <p className="eyebrow text-course">ENCONTRE SEU CAMINHO</p>
            <h2 className="section-title mt-4">Dança para começar.<br />E para continuar.</h2>
          </div>
          <div>
            <article className="border-t-2 border-course py-6 text-ink">
              <h3 className="text-xl font-semibold leading-tight">Cursos de Férias</h3>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Intensivos extras de segunda a quinta. Quatro ou oito encontros para aprender ou destravar um ritmo.
              </p>
              <p className="mt-6 border-t border-ink/10 pt-5 text-xs font-bold tracking-wider">4 OU 8 ENCONTROS · SEG A QUI</p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}

function applyEditorialTilt(event: React.MouseEvent<HTMLElement>, maxDeg = 3) {
  if (typeof window === "undefined") return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;

  const rect = event.currentTarget.getBoundingClientRect();
  const px = (event.clientX - rect.left) / rect.width - 0.5;
  const py = (event.clientY - rect.top) / rect.height - 0.5;
  event.currentTarget.style.setProperty("--tilt-x", `${(-py * maxDeg * 2).toFixed(2)}deg`);
  event.currentTarget.style.setProperty("--tilt-y", `${(px * maxDeg * 2).toFixed(2)}deg`);
}

function resetEditorialTilt(event: React.MouseEvent<HTMLElement>) {
  event.currentTarget.style.setProperty("--tilt-x", "0deg");
  event.currentTarget.style.setProperty("--tilt-y", "0deg");
}

function CourseCard({
  course,
  inCart,
  onAddToCart,
  onOpenCart,
}: {
  course: Course;
  inCart: boolean;
  onAddToCart: (course: Course) => void;
  onOpenCart: () => void;
}) {
  const coupleSavings = course.price * 2 - course.couplePrice;
  const pricePerClass = course.meetings === 8 ? course.price / course.meetings : null;
  const levelLabel =
    course.level === "Iniciante"
      ? "Para quem está começando"
      : course.level === "Intensivo aberto"
        ? "Todos os níveis"
        : course.level;

  return (
    <article
      id={`curso-${course.id}`}
      onMouseMove={(e) => applyEditorialTilt(e, 2.5)}
      onMouseLeave={resetEditorialTilt}
      className="course-card group flex h-full scroll-mt-24 flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
    >
      <div className="bg-gradient-to-br from-course to-course-strong px-6 py-5 text-course-foreground">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold tracking-[0.06em] opacity-90">{course.weekLabel}</span>
          <span className="flex items-center gap-1.5 text-xs font-semibold">
            <span className="size-1.5 rounded-full bg-primary" />
            Inscrições abertas
          </span>
        </div>
        <p className="mt-2 font-display text-lg font-normal leading-snug">{course.shortTitle}</p>
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-8">
        <div>
          <p className="text-xs font-semibold tracking-wide text-course uppercase">{levelLabel}</p>
          <h3 className="mt-2 text-2xl font-semibold leading-tight text-foreground">{course.title}</h3>
        </div>
        <p className="mt-4 text-[15px] leading-relaxed text-muted-foreground">{course.description}</p>
        <div className="mt-6 grid grid-cols-1 gap-4 border-y border-border py-5 min-[380px]:grid-cols-2">
          <div className="flex gap-2.5">
            <CalendarDays className="mt-0.5 size-4 shrink-0 text-course" />
            <div className="min-w-0">
              <p className="text-sm font-bold">{course.dates}</p>
              <p className="mt-1 text-xs text-muted-foreground">Segunda a quinta</p>
            </div>
          </div>
          <div className="flex gap-2.5">
            <Clock3 className="mt-0.5 size-4 shrink-0 text-course" />
            <div className="min-w-0">
              <p className="text-sm font-bold">{course.time}</p>
              <p className="mt-1 flex items-center gap-1 text-xs text-muted-foreground">
                <Sparkles className="size-3 text-course" />
                {course.meetings} encontros
              </p>
            </div>
          </div>
        </div>
        <div className="mt-6 rounded-xl bg-surface p-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-2xl font-bold text-foreground">
              {formatCurrency(course.price)}{" "}
              <span className="text-xs font-normal text-muted-foreground">· individual</span>
            </p>
            {pricePerClass !== null && (
              <span className="text-xs text-muted-foreground">
                ≈ {formatCurrency(pricePerClass)} por aula
              </span>
            )}
          </div>
          <div className="mt-2.5 flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <span>
              Casal (2 pessoas):{" "}
              <strong className="font-semibold text-foreground">{formatCurrency(course.couplePrice)}</strong>
            </span>
            {coupleSavings > 0 && (
              <span className="inline-flex items-center rounded-full bg-primary px-2.5 py-0.5 text-xs font-bold text-primary-foreground">
                Casal economiza {formatCurrency(coupleSavings)}
              </span>
            )}
          </div>
        </div>
        {inCart ? (
          <Button
            type="button"
            variant="dark"
            className="mt-6 min-h-11 w-full bg-course text-course-foreground hover:bg-course-strong"
            onClick={onOpenCart}
          >
            <Check className="size-4" />
            Adicionado · Finalizar inscrição
          </Button>
        ) : (
          <Button variant="dark" className="mt-6 min-h-11 w-full" onClick={() => onAddToCart(course)}>
            <ShoppingBag className="size-4" />
            Garantir minha vaga
          </Button>
        )}
      </div>
    </article>
  );
}

function Courses({
  cartCourseIds,
  onAddToCart,
  onOpenCart,
}: {
  cartCourseIds: Set<string>;
  onAddToCart: (course: Course) => void;
  onOpenCart: () => void;
}) {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const activeWeek = weekFilters.some((filter) => filter.value === search.semana) ? (search.semana ?? 0) : 0;
  const activeGoal = courseGoals.some((goal) => goal.value === search.objetivo) ? (search.objetivo ?? "todos") : "todos";
  const visibleCourses = filterCourses(activeWeek, activeGoal);

  return (
    <section id="cursos" className="section-space scroll-mt-20 bg-surface">
      <div className="page-shell">
        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <p className="eyebrow text-course">ESCOLHA SEU RITMO</p>
            <h2 className="section-title mt-4">Qual curso<br />combina com você?</h2>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground">
              Escolha uma semana, encontre seu horário e comece. Você pode combinar mais de um curso nas férias.
            </p>
          </div>
          <div className="flex flex-wrap gap-2" aria-label="Filtrar cursos por semana">
            {weekFilters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                aria-pressed={activeWeek === filter.value}
                onClick={() => void navigate({ search: (previous) => ({ ...previous, semana: filter.value || undefined }), resetScroll: false })}
                className={cn(
                  "min-h-10 cursor-pointer rounded-sm border px-4 text-sm font-medium transition-colors",
                  activeWeek === filter.value
                    ? "border-ink bg-ink text-on-ink"
                    : "border-ink/15 bg-card text-muted-foreground hover:border-ink/40 hover:text-ink",
                )}
              >
                {filter.label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-10 grid gap-4 md:grid-cols-3" aria-label="Decisão rápida">
          {[
            { goal: "comecar", title: "Quero começar do zero", text: "Perder a vergonha e dar os primeiros passos, com calma e confiança." },
            { goal: "explorar", title: "Quero ritmo e energia", text: "Explorar novos ritmos, conexão e movimento em quatro encontros." },
            { goal: "todos", title: "Quero vários ritmos", text: "Veja a programação completa e combine cursos no seu verão." },
          ].map((choice) => (
            <button
              key={choice.goal}
              type="button"
              aria-pressed={activeGoal === choice.goal}
              onMouseMove={(e) => applyEditorialTilt(e, 2.5)}
              onMouseLeave={resetEditorialTilt}
              onClick={() => void navigate({ search: (previous) => ({ ...previous, objetivo: choice.goal === "todos" ? undefined : choice.goal }), resetScroll: false })}
              className={cn(
                "decision-card min-h-11 cursor-pointer rounded-xl border p-5 text-left",
                activeGoal === choice.goal
                  ? "border-ink bg-card shadow-sm"
                  : "border-[#E6E1D6] bg-card/85 hover:border-ink/40 hover:bg-card",
              )}
            >
              <span className="flex items-center justify-between gap-3 text-lg font-semibold">{choice.title}<ArrowUpRight className="size-4 shrink-0" /></span>
              <span className="mt-3 block text-[15px] leading-6 text-muted-foreground">{choice.text}</span>
            </button>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-2" aria-label="Filtrar cursos por nível">
          <span className="mr-2 text-xs font-bold text-muted-foreground">NÍVEL:</span>
          {[
            { value: "comecar", label: "Do zero" },
            { value: "explorar", label: "Todos os níveis" },
          ].map((goal) => (
            <button
              key={goal.value}
              type="button"
              aria-pressed={activeGoal === goal.value}
              onClick={() =>
                void navigate({
                  search: (previous) => ({
                    ...previous,
                    objetivo: activeGoal === goal.value ? undefined : goal.value,
                  }),
                  resetScroll: false,
                })
              }
              className={cn(
                "goal-filter min-h-11 cursor-pointer rounded-xl border px-4 text-sm font-medium",
                activeGoal === goal.value
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-card text-muted-foreground hover:border-primary/60 hover:text-foreground",
              )}
            >
              {goal.label}
            </button>
          ))}
        </div>
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs font-semibold text-muted-foreground" role="status" aria-live="polite">
            {visibleCourses.length} {visibleCourses.length === 1 ? "curso encontrado" : "cursos encontrados"}
          </p>
          <p className="flex items-center gap-2 text-xs font-semibold text-muted-foreground">
            <Users className="size-4 shrink-0 text-primary" />
            Turmas de até {courseCapacity} alunos · Vagas limitadas (reserva por confirmação de pagamento)
          </p>
        </div>
        <div key={`${activeWeek}-${activeGoal}`} className="filter-results mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleCourses.map((course) => (
            <CourseCard
              key={course.id}
              course={course}
              inCart={cartCourseIds.has(course.id)}
              onAddToCart={onAddToCart}
              onOpenCart={onOpenCart}
            />
          ))}
        </div>
        {visibleCourses.length === 0 && (
          <div className="mt-6 rounded-sm border border-ink/10 bg-card p-8 text-center">
            <p className="font-bold">Nenhum curso com essa combinação.</p>
            <p className="mt-2 text-sm text-muted-foreground">Experimente outra semana ou veja todos os objetivos.</p>
            <Button variant="outline" className="mt-4" onClick={() => void navigate({ search: (previous) => ({ ...previous, semana: undefined, objetivo: undefined }), resetScroll: false })}>Ver todos os cursos</Button>
          </div>
        )}
        <p className="mt-8 flex items-center justify-center gap-2 text-center text-xs leading-relaxed text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0 text-course" />
          A vaga é reservada por ordem de confirmação do pagamento, sem envio de comprovante.
        </p>
      </div>
    </section>
  );
}

function Calendar() {
  const search = Route.useSearch();
  const navigate = Route.useNavigate();
  const activeWeek = Math.max(0, Math.min(3, Math.trunc(search.calendario ?? 0)));
  const selectedWeek = calendarWeeks[activeWeek] ?? calendarWeeks[0];

  return (
    <section id="calendario" className="section-space scroll-mt-20 bg-background text-ink">
      <div className="page-shell">
        <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-end">
          <div>
            <p className="eyebrow text-muted-foreground">SEU VERÃO, NO RITMO CERTO</p>
            <h2 className="section-title mt-4">Calendário<br />de férias.</h2>
          </div>
          <div className="lg:pb-2">
            <p className="max-w-xl text-base leading-relaxed text-muted-foreground">
              Selecione uma semana para visualizar todos os horários dos Cursos de Férias.
            </p>
            <div className="mt-5 flex flex-wrap gap-5 text-xs font-semibold">
              <span className="flex items-center gap-2"><span className="size-3 rounded-sm bg-course" />Cursos de Férias</span>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-2.5 min-[380px]:grid-cols-2 md:grid-cols-4" role="tablist" aria-label="Semanas do calendário">
          {calendarWeeks.map((week, index) => (
            <button
              key={week.week}
              type="button"
              role="tab"
              aria-selected={activeWeek === index}
              onClick={() => void navigate({ search: (previous) => ({ ...previous, calendario: index || undefined }), resetScroll: false })}
              className={cn(
                "min-h-14 cursor-pointer rounded-sm border px-3.5 py-3 text-left transition-colors",
                activeWeek === index
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-ink/10 bg-card text-ink hover:border-ink/40",
              )}
            >
              <span className="block text-[11px] font-bold tracking-[0.12em] opacity-75">SEMANA {week.week}</span>
              <span className="mt-1 block font-sans text-base font-semibold">{week.label}</span>
            </button>
          ))}
        </div>

        <div key={activeWeek} className="filter-results mt-5 overflow-hidden rounded-2xl border border-border bg-card p-6 text-foreground sm:p-8" role="tabpanel">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs font-semibold tracking-[0.06em] text-course-foreground">
              <span className="inline-flex items-center gap-2 rounded-full bg-course px-3 py-1">
                CURSOS DE FÉRIAS · SEG A QUI
              </span>
            </p>
            <div className="flex flex-wrap gap-2 text-[11px] font-semibold text-muted-foreground">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-2.5 py-0.5 text-primary-foreground">19h00</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-2.5 py-0.5 text-on-ink">20h15</span>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-course px-2.5 py-0.5 text-course-foreground">21h15</span>
            </div>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {selectedWeek.courses.map((calendarCourse) => {
              const course = courses.find((item) => item.id === calendarCourse.courseId);
              if (!course) return null;

              const timeStyle =
                calendarCourse.time === "19h00"
                  ? "border-primary/60 bg-primary/10"
                  : calendarCourse.time === "20h15"
                    ? "border-ink/20 bg-surface"
                    : "border-course/30 bg-course/5";

              const timeBadge =
                calendarCourse.time === "19h00"
                  ? "bg-primary text-primary-foreground"
                  : calendarCourse.time === "20h15"
                    ? "bg-ink text-on-ink"
                    : "bg-course text-course-foreground";

              const scrollToCourse = () => {
                void navigate({
                  search: (previous) => ({ ...previous, semana: undefined, objetivo: undefined }),
                  resetScroll: false,
                });
                window.setTimeout(() => {
                  const target = document.getElementById(`curso-${course.id}`);
                  target?.scrollIntoView({ behavior: "smooth", block: "center" });
                }, 60);
              };

              return (
                <button
                  key={`${calendarCourse.time}-${calendarCourse.name}`}
                  type="button"
                  onClick={scrollToCourse}
                  className={cn(
                    "group min-h-11 cursor-pointer rounded-2xl border p-5 text-left transition-all duration-300 hover:-translate-y-1 hover:shadow-md",
                    timeStyle,
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={cn("inline-flex rounded-full px-3 py-1 text-xs font-bold", timeBadge)}>
                      {calendarCourse.time}
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground transition-colors group-hover:text-foreground">
                      Ver curso
                      <ArrowUpRight className="size-3.5" />
                    </span>
                  </div>
                  <p className="mt-3 text-base font-semibold text-foreground">{calendarCourse.name}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{course.meetings} encontros · {formatCurrency(course.price)}</p>
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-primary/40 bg-primary/10 px-5 py-4">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-primary px-3 py-1 text-xs font-bold text-primary-foreground">
            <CalendarDays className="size-3.5" />
            RECESSO DE CARNAVAL
          </span>
          <p className="text-sm font-medium text-foreground">
            <strong>08 a 11/02/2027:</strong> não haverá aulas durante o recesso de Carnaval.
          </p>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const [revealed, setRevealed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [activeMobileIndex, setActiveMobileIndex] = useState<number>(0);
  const [cursorGlow, setCursorGlow] = useState<{ index: number; x: number; y: number } | null>(null);

  const steps = [
    {
      number: "01",
      title: "Escolha sua turma",
      text: "Encontre o ritmo, a semana e o horário que combinam com o seu verão.",
      icon: CalendarDays,
    },
    {
      number: "02",
      title: "Pague online",
      text: "Use Pix, boleto ou cartão em até 3x no checkout seguro. A confirmação do pagamento reserva sua vaga, sem envio de comprovante.",
      icon: CreditCard,
    },
    {
      number: "03",
      title: "Chegue para dançar",
      text: "Após o pagamento, receba as instruções de acesso, calçado e grupo de avisos. Chegue 15 minutos antes: o professor abre a sala.",
      icon: Sparkles,
    },
  ];

  useEffect(() => {
    const prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setReducedMotion(prefersReduced);
    if (prefersReduced || typeof IntersectionObserver === "undefined") {
      setRevealed(true);
      return;
    }

    const section = sectionRef.current;
    if (!section) return;

    const revealObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setRevealed(true);
          revealObserver.disconnect();
        }
      },
      { threshold: 0.15 },
    );

    revealObserver.observe(section);
    return () => revealObserver.disconnect();
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;

    const centerObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-step-index"));
            if (!Number.isNaN(idx)) {
              setActiveMobileIndex(idx);
            }
          }
        }
      },
      { rootMargin: "-35% 0px -35% 0px", threshold: 0.1 },
    );

    for (const card of cardRefs.current) {
      if (card) centerObserver.observe(card);
    }

    return () => centerObserver.disconnect();
  }, []);

  return (
    <section ref={sectionRef} id="como-funciona" className="section-space scroll-mt-20 bg-surface text-ink">
      <div className="page-shell">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">AUTOATENDIMENTO · SEM BUROCRACIA</p>
            <h2 className="section-title mt-4">Da escolha à pista<br />em três passos.</h2>
          </div>
          <p className="max-w-sm text-[15px] leading-relaxed text-muted-foreground sm:text-base">
            Durante as férias não há recepção presencial. Você resolve a inscrição sozinho, no seu tempo.
          </p>
        </div>

        <div className="relative mt-12">
          {/* Desktop horizontal progress trail */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-11 right-[16%] left-[16%] hidden h-px bg-gradient-to-r from-[#E5E0D5] via-[#FACC00]/80 to-[#E5E0D5] md:block"
          />

          {/* Mobile vertical timeline rail */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute top-8 bottom-8 left-2.5 w-px bg-[#E5E0D5] md:hidden"
          />

          <div className="grid grid-cols-1 gap-4 md:grid-cols-3 md:gap-6">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isHovered = hoveredIndex === index;
              const isDimmed = hoveredIndex !== null && hoveredIndex !== index;
              const isMobileActive = activeMobileIndex === index;
              const glow = cursorGlow?.index === index ? cursorGlow : null;

              return (
                <div key={step.number} className="relative pl-8 md:pl-0">
                  {/* Mobile timeline node */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute top-8 left-[5px] size-3 rounded-full border-2 transition-colors duration-300 md:hidden",
                      isMobileActive
                        ? "border-primary bg-primary"
                        : "border-border bg-card",
                    )}
                  />

                  <article
                    ref={(el) => {
                      cardRefs.current[index] = el;
                    }}
                    data-step-index={index}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onMouseLeave={() => {
                      setHoveredIndex(null);
                      setCursorGlow(null);
                    }}
                    onMouseMove={(event) => {
                      if (reducedMotion) return;
                      const rect = event.currentTarget.getBoundingClientRect();
                      setCursorGlow({
                        index,
                        x: event.clientX - rect.left,
                        y: event.clientY - rect.top,
                      });
                    }}
                    style={{
                      transitionDelay: revealed && !reducedMotion ? `${index * 100}ms` : "0ms",
                    }}
                    className={cn(
                      "group relative h-full overflow-hidden rounded-2xl border bg-card p-6 transition-all duration-300 ease-out sm:p-8",
                      revealed || reducedMotion
                        ? "translate-y-0 opacity-100"
                        : "translate-y-[18px] opacity-0",
                      isHovered
                        ? "md:-translate-y-1.5 md:border-primary/60 md:shadow-[0_20px_44px_-16px_rgba(0,0,0,0.65)]"
                        : isMobileActive
                          ? "border-primary/50 shadow-[0_14px_34px_-14px_rgba(0,0,0,0.5)] md:border-border"
                          : "border-border shadow-[0_10px_30px_-15px_rgba(0,0,0,0.45)]",
                      isDimmed && "md:opacity-85",
                    )}
                  >
                    {/* Subtle cursor glow on desktop hover */}
                    {glow && !reducedMotion && (
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 hidden opacity-100 transition-opacity duration-300 md:block"
                        style={{
                          background: `radial-gradient(240px circle at ${glow.x}px ${glow.y}px, rgba(242, 165, 65, 0.14), transparent 70%)`,
                        }}
                      />
                    )}

                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <span
                        className={cn(
                          "inline-flex items-center justify-center rounded-full bg-primary px-3.5 py-1 text-xs font-bold tracking-wider text-primary-foreground transition-transform duration-300",
                          !reducedMotion && "group-hover:scale-[1.08] group-hover:rotate-3",
                        )}
                      >
                        {step.number}
                      </span>
                      <span
                        className={cn(
                          "flex size-11 items-center justify-center rounded-xl bg-surface text-primary transition-transform duration-300",
                          !reducedMotion && "group-hover:scale-[1.08] group-hover:rotate-3",
                        )}
                      >
                        <Icon className="size-5" />
                      </span>
                    </div>

                    <h3 className="relative z-10 mt-6 text-xl font-semibold text-foreground">
                      {step.title}
                    </h3>
                    <p className="relative z-10 mt-3 text-[15px] leading-relaxed text-muted-foreground">
                      {step.text}
                    </p>
                  </article>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

function StudentsAndTeam() {
  return (
    <section id="alunos-equipe" className="section-space scroll-mt-20 bg-background text-ink">
      <div className="page-shell">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className="eyebrow text-course">NOSSO SALÃO</p>
            <h2 className="section-title mt-4">Alunos e<br />equipe.</h2>
          </div>
          <p className="max-w-xl text-base leading-relaxed text-muted-foreground lg:pb-2">
            Um ambiente acolhedor para aprender do zero, fazer amigos e viver a dança de salão em Londrina com acompanhamento próximo da equipe Augusto Bogo.
          </p>
        </div>

        <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-12">
          <figure className="overflow-hidden rounded-2xl border border-border bg-card md:col-span-7">
            <div className="aspect-[16/10] overflow-hidden">
              <img
                src="/images/turma-equipe-1.jpg"
                alt="Alunos e equipe da Escola de Dança Augusto Bogo reunidos no salão"
                loading="lazy"
                className="size-full object-cover object-center"
              />
            </div>
            <figcaption className="border-t border-border px-5 py-4 text-sm text-muted-foreground">
              Turmas acolhedoras e acompanhamento próximo da equipe Augusto Bogo.
            </figcaption>
          </figure>
          <figure className="overflow-hidden rounded-2xl border border-border bg-card md:col-span-5">
            <div className="aspect-[4/3] overflow-hidden md:aspect-[10/9]">
              <img
                src="/images/turma-equipe-2.jpg"
                alt="Alunos celebrando juntos após a aula na Escola de Dança Augusto Bogo"
                loading="lazy"
                className="size-full object-cover object-center"
              />
            </div>
            <figcaption className="border-t border-border px-5 py-4 text-sm text-muted-foreground">
              Energia de turma cheia e professores presentes em cada encontro.
            </figcaption>
          </figure>
          <figure className="overflow-hidden rounded-2xl border border-border bg-card md:col-span-5">
            <div className="aspect-[4/3] overflow-hidden md:aspect-[10/9]">
              <img
                src="/images/turma-equipe-3.jpg"
                alt="Turma de alunos e professores em frente à parede da Escola de Dança Augusto Bogo"
                loading="lazy"
                className="size-full object-cover object-center"
              />
            </div>
            <figcaption className="border-t border-border px-5 py-4 text-sm text-muted-foreground">
              Ambiente leve para começar do zero e fazer novos amigos.
            </figcaption>
          </figure>
          <figure className="overflow-hidden rounded-2xl border border-border bg-card md:col-span-7">
            <div className="aspect-[16/10] overflow-hidden">
              <img
                src="/images/turma-equipe-4.jpg"
                alt="Alunos praticando dança a dois em frente ao espelho do salão"
                loading="lazy"
                className="size-full object-cover object-center"
              />
            </div>
            <figcaption className="border-t border-border px-5 py-4 text-sm text-muted-foreground">
              Prática guiada no salão para você ganhar confiança na pista.
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}

function Faq() {
  return (
    <section id="duvidas" className="section-space scroll-mt-20 bg-background">
      <div className="page-shell grid gap-12 lg:grid-cols-[0.72fr_1.28fr] lg:gap-20">
        <div>
          <p className="eyebrow text-course">SEM DÚVIDA, COM VONTADE</p>
          <h2 className="section-title mt-4">Antes de<br />entrar na pista.</h2>
          <p className="mt-5 max-w-sm text-sm leading-relaxed text-muted-foreground">
            O essencial para você se inscrever tranquilo e chegar pronto para aproveitar a primeira aula.
          </p>
        </div>
        <AccordionPrimitive.Root type="multiple" defaultValue={faqs.map((faq) => faq.question)} className="divide-y divide-ink/10 border-y border-ink/10" data-reveal>
          {faqs.map((faq) => (
            <AccordionPrimitive.Item key={faq.question} value={faq.question}>
              <AccordionPrimitive.Header>
                <AccordionPrimitive.Trigger className="faq-trigger flex min-h-12 w-full cursor-pointer items-center justify-between gap-4 py-5 text-left text-base font-semibold focus-visible:outline-2 focus-visible:outline-ring sm:text-lg">
                  {faq.question}
                  <span className="flex size-8 shrink-0 items-center justify-center"><ChevronDown className="size-4 transition-transform duration-300" /></span>
                </AccordionPrimitive.Trigger>
              </AccordionPrimitive.Header>
              <AccordionPrimitive.Content className="faq-content overflow-hidden">
                <p className="max-w-2xl pr-6 pb-6 text-[15px] leading-7 text-muted-foreground sm:pr-12">{faq.answer}</p>
              </AccordionPrimitive.Content>
            </AccordionPrimitive.Item>
          ))}
        </AccordionPrimitive.Root>
      </div>
    </section>
  );
}

function FinalCta({ onOpenLegal }: { onOpenLegal: (type: "privacy" | "terms") => void }) {
  const mapsUrl = "https://maps.app.goo.gl/q3ec2GNT26tfZivP7";

  return (
    <>
      <section className="bg-surface py-16 sm:py-20">
        <div className="page-shell">
          <div className="relative overflow-hidden rounded-2xl border border-border bg-card px-6 py-10 text-ink sm:px-12 sm:py-14 lg:px-14">
            <div className="grid items-center gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:gap-12">
              <div className="relative z-10">
                <p className="eyebrow">SEU PRÓXIMO PASSO COMEÇA AQUI</p>
                <h2 className="section-title mt-5">O verão passa.<br />A dança fica.</h2>
                <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">
                  Escolha seu ritmo e transforme os dias de férias em uma experiência para levar para todas as pistas.
                </p>
                <Button asChild variant="primary" size="lg" className="mt-8 min-h-12">
                  <a href="#cursos">Escolher meu curso <ArrowRight className="size-5" /></a>
                </Button>
              </div>
              <figure className="overflow-hidden rounded-2xl border border-border">
                <div className="aspect-[16/10] overflow-hidden">
                  <img
                    src="/images/fachada-escola.jpg"
                    alt="Fachada iluminada da Escola de Dança Augusto Bogo em Londrina"
                    loading="lazy"
                    className="size-full object-cover object-center"
                  />
                </div>
              </figure>
            </div>
          </div>
        </div>
      </section>
      <footer className="border-t border-border bg-surface text-foreground">
        <div className="page-shell grid gap-10 py-12 pb-24 md:grid-cols-3 md:items-center md:pb-12">
          <Brand />
          <div>
            <p className="eyebrow text-primary">ONDE DANÇAR</p>
            <p className="mt-3 flex items-start gap-2 text-sm text-muted-foreground"><MapPin className="mt-0.5 size-4 shrink-0 text-primary" /> R. Belo Horizonte, 110 - Centro, Londrina - PR, 86020-060</p>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex items-center gap-2 text-sm font-bold underline decoration-primary underline-offset-4 hover:text-primary"
            >
              Abrir escola no Google Maps <ArrowUpRight className="size-4" />
            </a>
          </div>
          <div className="md:text-right">
            <p className="text-xs leading-relaxed text-muted-foreground">Cursos de Férias 2027<br />11 de janeiro a 04 de fevereiro</p>
            <div className="mt-4 flex flex-wrap items-center gap-4 md:justify-end">
              <a
                href="https://www.instagram.com/augustobogo.danca/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram da Escola de Dança Augusto Bogo"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
                  <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                  <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                  <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                </svg>
                <span>Instagram</span>
              </a>
              <a
                href="https://www.facebook.com/augustobogo.oficial/?locale=pt_BR"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook da Escola de Dança Augusto Bogo"
                className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-muted-foreground transition-colors hover:text-primary"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
                <span>Facebook</span>
              </a>
            </div>
            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs md:justify-end">
              <button
                type="button"
                onClick={() => onOpenLegal("privacy")}
                className="cursor-pointer font-semibold text-muted-foreground underline underline-offset-4 hover:text-course"
              >
                Política de Privacidade (LGPD)
              </button>
              <button
                type="button"
                onClick={() => onOpenLegal("terms")}
                className="cursor-pointer font-semibold text-muted-foreground underline underline-offset-4 hover:text-course"
              >
                Termos de Inscrição
              </button>
            </div>
            <p className="mt-3 text-[11px] text-muted-foreground/80">
              © {new Date().getFullYear()} {COMPANY_LEGAL_INFO.name} · CNPJ {COMPANY_LEGAL_INFO.cnpj}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}

function Index() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [voucher, setVoucher] = useState("");
  const [cartOpen, setCartOpen] = useState(false);
  const [legalDoc, setLegalDoc] = useState<LegalDocumentType>(null);
  const motionRef = useEditorialMotion();

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as CartItem[];
        if (Array.isArray(parsed)) {
          setCartItems(parsed);
        }
      }
    } catch {
      // Ignore invalid localStorage state
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems]);

  const cartSummary = calculateCartSummary(cartItems, voucher);
  const cartCourseIds = new Set(cartItems.map((item) => item.courseId));

  function handleAddToCart(course: Course) {
    setCartItems((prev) => addCourseToCart(prev, course.id, "individual"));
    toast.success(`${course.shortTitle} adicionado ao carrinho!`, {
      description: "Você pode combinar mais cursos ou finalizar sua inscrição.",
    });
  }

  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LocalBusiness",
        name: COMPANY_LEGAL_INFO.name,
        taxID: COMPANY_LEGAL_INFO.cnpj,
        address: {
          "@type": "PostalAddress",
          streetAddress: "R. Belo Horizonte, 110 - Centro",
          addressLocality: "Londrina",
          addressRegion: "PR",
          postalCode: "86020-060",
          addressCountry: "BR",
        },
        sameAs: [
          "https://www.instagram.com/augustobogo.danca/",
          "https://www.facebook.com/augustobogo.oficial/?locale=pt_BR",
        ],
      },
      ...courses.map((course) => ({
        "@type": "Course",
        name: course.title,
        description: course.description,
        provider: {
          "@type": "Organization",
          name: "Escola de Dança Augusto Bogo",
        },
        offers: {
          "@type": "Offer",
          price: course.price,
          priceCurrency: "BRL",
        },
      })),
    ],
  };

  function handleUpdateSize(courseId: string, size: EnrollmentSize) {
    setCartItems((prev) => updateCartItemSize(prev, courseId, size));
  }

  function handleRemoveItem(courseId: string) {
    setCartItems((prev) => removeCourseFromCart(prev, courseId));
  }

  function handleClearCart() {
    setCartItems([]);
  }

  return (
    <main ref={motionRef} className="min-h-screen bg-background text-foreground">
      <Header cartCount={cartSummary.count} onOpenCart={() => setCartOpen(true)} />
      <Hero />
      <Modalities />
      <Courses
        cartCourseIds={cartCourseIds}
        onAddToCart={handleAddToCart}
        onOpenCart={() => setCartOpen(true)}
      />
      <Calendar />
      <HowItWorks />
      <StudentsAndTeam />
      {SHOW_TESTIMONIALS && <Testimonials />}
      <Faq />
      <FinalCta onOpenLegal={setLegalDoc} />

      <PrivacyNoticeBanner onOpenPrivacy={() => setLegalDoc("privacy")} />

      {/* Mobile fixed bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/95 p-3 backdrop-blur-md md:hidden">
        <div className="flex items-center gap-2">
          <Button asChild variant={cartSummary.count > 0 ? "outline" : "primary"} className="min-h-11 flex-1">
            <a href="#cursos">Escolher curso</a>
          </Button>
          {cartSummary.count > 0 && !cartOpen && (
            <Button
              type="button"
              variant="primary"
              onClick={() => setCartOpen(true)}
              className="min-h-11 flex-1"
            >
              <ShoppingBag className="size-4 shrink-0" />
              Finalizar ({cartSummary.count}) · {formatCurrency(cartSummary.total)}
            </Button>
          )}
        </div>
      </div>

      {/* Desktop floating cart button */}
      {cartSummary.count > 0 && !cartOpen && (
        <div className="fixed right-6 bottom-6 z-40 hidden md:block">
          <Button
            type="button"
            variant="primary"
            size="lg"
            onClick={() => setCartOpen(true)}
            className="min-h-12 shadow-dialog"
          >
            <ShoppingBag className="size-4 shrink-0" />
            Finalizar ({cartSummary.count} {cartSummary.count === 1 ? "curso" : "cursos"}) ·{" "}
            {formatCurrency(cartSummary.total)}
            <ArrowRight className="size-4 shrink-0" />
          </Button>
        </div>
      )}

      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
      />

      <CartCheckoutDialog
        open={cartOpen}
        onOpenChange={setCartOpen}
        items={cartItems}
        voucher={voucher}
        onVoucherChange={setVoucher}
        onUpdateSize={handleUpdateSize}
        onRemoveItem={handleRemoveItem}
        onClearCart={handleClearCart}
        formatCurrency={formatCurrency}
        onOpenLegal={setLegalDoc}
      />

      <LegalModal documentType={legalDoc} onClose={() => setLegalDoc(null)} />
    </main>
  );
}
