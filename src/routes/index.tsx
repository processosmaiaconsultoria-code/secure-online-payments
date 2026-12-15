import * as AccordionPrimitive from "@radix-ui/react-accordion";
import { z } from "zod";
import * as Dialog from "@radix-ui/react-dialog";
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
  Sparkles,
  Users,
  X,
  Zap,
} from "lucide-react";
import { useRef, useState, type PointerEvent } from "react";
import { useEditorialMotion } from "@/hooks/use-editorial-motion";

import heroAsset from "@/assets/bogo-dance-hero.png.asset.json";
import logoAsset from "@/assets/bogo-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import {
  calendarWeeks,
  courseGoals,
  filterCourses,
  faqs,
  regularSchedule,
  type Course,
} from "@/data/vacation-courses";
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
          "Aprenda a dançar em 4 dias nos Cursos de Férias 2027 da Escola de Dança Augusto Bogo, em Londrina. Turmas de 11/01 a 04/02, sem precisar de par.",
      },
      { property: "og:title", content: "Cursos de Férias 2027 | Augusto Bogo" },
      {
        property: "og:description",
        content:
          "Quatro dias para aprender um ritmo e entrar na pista com confiança. Inscrições online em Londrina/PR.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: heroAsset.url },
      { name: "twitter:image", content: heroAsset.url },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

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
        className="size-12 rounded-sm object-cover transition-transform duration-300 group-hover:-rotate-3"
      />
      <span className={cn("leading-none", inverse ? "text-on-ink" : "text-ink")}>
        <span className="block font-display text-xl tracking-wide">AUGUSTO BOGO</span>
        <span className={cn("mt-1 block text-[10px] font-bold tracking-[0.18em]", inverse ? "text-on-ink-muted" : "text-muted-foreground")}>
          ESCOLA DE DANÇA · LONDRINA/PR
        </span>
      </span>
    </a>
  );
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const links = [
    { href: "#cursos", label: "Cursos" },
    { href: "#calendario", label: "Calendário" },
    { href: "#como-funciona", label: "Como funciona" },
    { href: "#duvidas", label: "Dúvidas" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-background/95 backdrop-blur-md">
      <div className="page-shell flex h-20 items-center justify-between gap-6">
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
        <Button asChild size="sm" className="hidden md:inline-flex">
          <a href="#cursos">Escolher meu curso</a>
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="md:hidden"
          aria-label={menuOpen ? "Fechar menu" : "Abrir menu"}
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((open) => !open)}
        >
          {menuOpen ? <X /> : <Menu />}
        </Button>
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
  return (
    <section id="inicio" className="overflow-hidden bg-ink text-on-ink">
      <div className="page-shell grid min-h-[calc(100svh-5rem)] items-stretch lg:grid-cols-[1.08fr_0.92fr]">
        <div className="relative z-10 flex flex-col justify-center py-16 pr-0 sm:py-20 lg:py-24 lg:pr-14">
          <div className="hero-enter flex items-center gap-3">
            <span className="h-px w-10 bg-primary" />
            <p className="eyebrow text-primary">LOTE 03 · INSCRIÇÕES ABERTAS</p>
          </div>
          <h1 className="hero-enter hero-delay-1 mt-7 max-w-3xl font-display text-[clamp(4.2rem,8vw,8.2rem)] leading-[0.86] tracking-[-0.02em]">
            NÃO FIQUE SÓ
            <br />
            OLHANDO <span className="text-primary">A PISTA.</span>
          </h1>
          <p className="hero-enter hero-delay-2 mt-8 max-w-xl text-lg leading-relaxed text-on-ink-muted sm:text-xl">
            Aprenda a dançar em <strong className="font-bold text-on-ink">4 dias</strong> nos Cursos de
            Férias da Augusto Bogo. Sem precisar de par, com turmas enxutas e inscrição 100% online.
          </p>
          <div className="hero-enter hero-delay-3 mt-9 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <Button asChild size="lg">
              <a href="#cursos">
                Ver cursos e disponibilidade
                <ArrowDown className="size-5" />
              </a>
            </Button>
            <span className="text-xs font-bold tracking-wider text-on-ink-muted">
              11 JAN — 04 FEV 2027 · LONDRINA
            </span>
          </div>
          <div className="hero-enter hero-delay-3 mt-12 flex flex-wrap gap-x-6 gap-y-3 border-t border-on-ink/15 pt-6 text-sm text-on-ink-muted">
            {["Comece do zero", "Não precisa de par", "Pix ou cartão"].map((item) => (
              <span key={item} className="flex items-center gap-2">
                <Check className="size-4 text-primary" strokeWidth={3} />
                {item}
              </span>
            ))}
          </div>
        </div>

        <div className="hero-image-enter relative min-h-[30rem] lg:min-h-full">
          <img
            src={heroAsset.url}
            alt="Casal dançando em um salão iluminado"
            className="absolute inset-0 size-full object-cover object-center"
          />
          <div className="absolute inset-0 bg-linear-to-t from-ink/60 via-transparent to-transparent lg:bg-linear-to-r lg:from-ink/25 lg:via-transparent lg:to-transparent" />
          <div className="absolute right-5 bottom-5 left-5 flex items-end justify-between gap-4 sm:right-8 sm:bottom-8 sm:left-8">
            <p className="max-w-48 text-xs font-bold tracking-[0.15em] text-on-ink uppercase">
              Seu verão pode ter outro ritmo.
            </p>
            <div className="flex size-24 shrink-0 rotate-6 flex-col items-center justify-center rounded-full bg-primary text-center text-primary-foreground shadow-button sm:size-28">
              <span className="font-display text-4xl leading-none sm:text-5xl">4</span>
              <span className="text-[10px] font-black tracking-widest">ENCONTROS</span>
            </div>
          </div>
        </div>
      </div>
      <div className="border-t border-on-ink/10 bg-ink-soft">
        <div className="page-shell grid grid-cols-2 divide-x divide-on-ink/10 md:grid-cols-4">
          {[
            ["08", "cursos em destaque"],
            ["04", "semanas de intensivos"],
            ["03", "horários por noite"],
            ["01", "verão para mudar o ritmo"],
          ].map(([number, label]) => (
            <div key={label} className="px-4 py-6 text-center sm:px-6">
              <span className="font-display text-3xl text-primary">{number}</span>
              <p className="mt-1 text-[11px] font-semibold tracking-wide text-on-ink-muted uppercase">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Modalities() {
  return (
    <section className="section-space bg-background">
      <div className="page-shell">
        <div className="grid gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">
          <div>
            <p className="eyebrow text-course">DUAS FORMAS DE DANÇAR</p>
            <h2 className="section-title mt-4">Uma legenda.<br />Dois caminhos.</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <article className="group rounded-2xl bg-course p-7 text-course-foreground transition-transform duration-300 hover:-translate-y-1 sm:p-8">
              <div className="flex items-center justify-between">
                <Zap className="size-7" />
                <span className="rounded-full border border-course-foreground/30 px-3 py-1 text-[10px] font-bold tracking-widest">AZUL</span>
              </div>
              <h3 className="mt-10 font-display text-4xl leading-none">CURSOS DE FÉRIAS</h3>
              <p className="mt-4 text-sm leading-relaxed text-course-foreground/85">
                Intensivos extras de segunda a quinta. Quatro aulas na mesma semana para aprender ou destravar um ritmo.
              </p>
              <p className="mt-6 border-t border-course-foreground/20 pt-5 text-xs font-bold tracking-wider">4 ENCONTROS · SEG A QUI</p>
            </article>
            <article className="rounded-2xl bg-regular p-7 text-regular-foreground sm:p-8">
              <div className="flex items-center justify-between">
                <CalendarDays className="size-7" />
                <span className="rounded-full border border-ink/15 px-3 py-1 text-[10px] font-bold tracking-widest">CINZA</span>
              </div>
              <h3 className="mt-10 font-display text-4xl leading-none">AULAS REGULARES</h3>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Modelo especial de férias para alunos e praticantes manterem a evolução durante o verão.
              </p>
              <p className="mt-6 border-t border-ink/10 pt-5 text-xs font-bold tracking-wider">GRADE CONTÍNUA · SEG A QUI</p>
            </article>
          </div>
        </div>
      </div>
    </section>
  );
}

function CourseCard({ course, onSelect }: { course: Course; onSelect: (course: Course) => void }) {
  const cardRef = useRef<HTMLElement>(null);
  const frame = useRef(0);
  const resetTilt = () => {
    cancelAnimationFrame(frame.current);
    cardRef.current?.style.setProperty("--tilt-x", "0deg");
    cardRef.current?.style.setProperty("--tilt-y", "0deg");
  };
  const tilt = (event: PointerEvent<HTMLElement>) => {
    if (event.pointerType !== "mouse" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const bounds = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - bounds.left) / bounds.width - 0.5;
    const y = (event.clientY - bounds.top) / bounds.height - 0.5;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      cardRef.current?.style.setProperty("--tilt-x", `${-y * 5}deg`);
      cardRef.current?.style.setProperty("--tilt-y", `${x * 5}deg`);
    });
  };
  return (
    <article ref={cardRef} onPointerMove={tilt} onPointerLeave={resetTilt} onPointerCancel={resetTilt} onBlur={resetTilt} className="course-card group flex h-full flex-col overflow-hidden rounded-2xl border border-course/15 bg-card">
      <div className="flex items-center justify-between bg-course px-6 py-4 text-course-foreground">
        <span className="text-xs font-black tracking-[0.16em]">{course.weekLabel.toUpperCase()}</span>
        <span className="flex items-center gap-1.5 text-xs font-semibold">
          <span className="size-1.5 rounded-full bg-primary" />
          Lote 03 aberto
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-bold tracking-wider text-course uppercase">{course.level}</p>
            <h3 className="mt-2 font-display text-4xl leading-[0.95] text-ink">{course.title}</h3>
          </div>
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface text-course transition-transform duration-300 group-hover:rotate-12">
            <Sparkles className="size-5" />
          </span>
        </div>
        <p className="mt-4 text-sm leading-relaxed text-muted-foreground">{course.description}</p>
        <div className="mt-6 grid grid-cols-2 gap-4 border-y border-ink/10 py-5">
          <div className="flex gap-2.5">
            <CalendarDays className="mt-0.5 size-4 shrink-0 text-course" />
            <div>
              <p className="text-sm font-bold">{course.dates}</p>
              <p className="mt-1 text-xs text-muted-foreground">Segunda a quinta</p>
            </div>
          </div>
          <div className="flex gap-2.5">
            <Clock3 className="mt-0.5 size-4 shrink-0 text-course" />
            <div>
              <p className="text-sm font-bold">{course.time}</p>
              <p className="mt-1 text-xs text-muted-foreground">4 encontros</p>
            </div>
          </div>
        </div>
        <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <Users className="size-4 text-course" />
          Vagas limitadas · disponibilidade confirmada no checkout
        </div>
        <Button variant="dark" className="mt-6 w-full" onClick={() => onSelect(course)}>
          Garantir minha vaga
          <ArrowRight className="size-4" />
        </Button>
      </div>
    </article>
  );
}

function Courses({ onSelect }: { onSelect: (course: Course) => void }) {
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
            <h2 className="section-title mt-4">Quatro dias.<br />Um novo movimento.</h2>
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
                  "min-h-10 cursor-pointer rounded-full border px-4 text-xs font-bold transition-colors",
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
        <div className="mt-8 flex flex-wrap items-center gap-2" aria-label="Filtrar cursos por objetivo">
          <span className="mr-2 text-xs font-bold text-muted-foreground">O QUE VOCÊ BUSCA?</span>
          {courseGoals.map((goal) => (
            <button key={goal.value} type="button" aria-pressed={activeGoal === goal.value}
              onClick={() => void navigate({ search: (previous) => ({ ...previous, objetivo: goal.value === "todos" ? undefined : goal.value }), resetScroll: false })}
              className={cn("goal-filter min-h-11 cursor-pointer rounded-full border px-4 text-xs font-bold", activeGoal === goal.value ? "border-course bg-course text-course-foreground" : "border-ink/15 bg-card text-muted-foreground hover:border-course hover:text-course")}>
              {goal.label}
            </button>
          ))}
        </div>
        <p className="mt-5 text-xs font-semibold text-muted-foreground" role="status" aria-live="polite">{visibleCourses.length} {visibleCourses.length === 1 ? "curso encontrado" : "cursos encontrados"}</p>
        <div key={`${activeWeek}-${activeGoal}`} className="filter-results mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-4">
          {visibleCourses.map((course) => (
            <CourseCard key={course.id} course={course} onSelect={onSelect} />
          ))}
        </div>
        {visibleCourses.length === 0 && (
          <div className="mt-6 rounded-2xl border border-ink/10 bg-card p-8 text-center">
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
    <section id="calendario" className="section-space scroll-mt-20 bg-ink text-on-ink">
      <div className="page-shell">
        <div className="grid gap-8 lg:grid-cols-[0.75fr_1.25fr] lg:items-end">
          <div>
            <p className="eyebrow text-primary">SEU VERÃO, NO RITMO CERTO</p>
            <h2 className="section-title mt-4">Calendário<br />de férias.</h2>
          </div>
          <div className="lg:pb-2">
            <p className="max-w-xl text-base leading-relaxed text-on-ink-muted">
              Intensivos em azul e aulas regulares em cinza. Selecione uma semana para visualizar todos os horários.
            </p>
            <div className="mt-5 flex flex-wrap gap-5 text-xs font-semibold">
              <span className="flex items-center gap-2"><span className="size-3 rounded-sm bg-course" />Cursos de Férias</span>
              <span className="flex items-center gap-2"><span className="size-3 rounded-sm bg-regular-strong" />Aulas Regulares</span>
            </div>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-2 gap-2 md:grid-cols-4" role="tablist" aria-label="Semanas do calendário">
          {calendarWeeks.map((week, index) => (
            <button
              key={week.week}
              type="button"
              role="tab"
              aria-selected={activeWeek === index}
              onClick={() => void navigate({ search: (previous) => ({ ...previous, calendario: index || undefined }), resetScroll: false })}
              className={cn(
                "cursor-pointer rounded-xl border px-4 py-4 text-left transition-colors",
                activeWeek === index
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-on-ink/15 bg-ink-soft text-on-ink hover:border-on-ink/40",
              )}
            >
              <span className="block text-[10px] font-bold tracking-[0.16em] opacity-70">SEMANA {week.week}</span>
              <span className="mt-1 block font-display text-2xl tracking-wide">{week.label}</span>
            </button>
          ))}
        </div>

        <div key={activeWeek} className="filter-results mt-5 overflow-hidden rounded-2xl border border-on-ink/15 bg-ink-soft" role="tabpanel">
          <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
            <div className="bg-course p-6 text-course-foreground sm:p-8">
              <p className="text-xs font-black tracking-[0.16em]">CURSOS DE FÉRIAS · SEG A QUI</p>
              <div className="mt-6 space-y-3">
                {selectedWeek.courses.map((course) => (
                  <div key={`${course.time}-${course.name}`} className="rounded-xl border border-course-foreground/20 bg-course-strong/45 p-4">
                    <p className="font-display text-3xl">{course.time}</p>
                    <p className="mt-1 text-sm font-semibold">{course.name}</p>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-6 sm:p-8">
              <p className="text-xs font-black tracking-[0.16em] text-on-ink-muted">AULAS REGULARES · MODELO ESPECIAL</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {regularSchedule.map((day) => (
                  <div key={day.day} className="rounded-xl bg-regular p-4 text-regular-foreground">
                    <p className="border-b border-ink/10 pb-3 text-xs font-black tracking-widest">{day.day}</p>
                    <div className="mt-3 space-y-3">
                      {day.classes.map((item) => (
                        <div key={`${day.day}-${item.time}`} className="flex gap-3">
                          <span className="shrink-0 text-xs font-black text-muted-foreground">{item.time}</span>
                          <span className="text-xs font-semibold leading-relaxed">{item.name}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-4 rounded-xl border border-primary/25 bg-primary/5 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-on-ink-muted"><strong className="text-on-ink">08 a 11/02:</strong> recesso de Carnaval.</p>
          <p className="text-sm text-on-ink-muted"><strong className="text-primary">15/02:</strong> retomada das Aulas Regulares.</p>
        </div>
      </div>
    </section>
  );
}

function HowItWorks() {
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
      text: "Use Pix ou cartão no checkout seguro. A aprovação confirma a vaga, sem comprovante.",
      icon: CreditCard,
    },
    {
      number: "03",
      title: "Chegue para dançar",
      text: "Após o pagamento, receba as instruções de acesso, calçado e grupo de avisos. Chegue 15 minutos antes: o professor abre a sala.",
      icon: Sparkles,
    },
  ];

  return (
    <section id="como-funciona" className="section-space scroll-mt-20 bg-primary text-primary-foreground">
      <div className="page-shell">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">100% ONLINE · SEM BUROCRACIA</p>
            <h2 className="section-title mt-4">Da escolha à pista<br />em três passos.</h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed opacity-75">
            Durante as férias não há recepção presencial. Você resolve a inscrição sozinho, no seu tempo.
          </p>
        </div>
        <div className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-ink/15 bg-ink/15 md:grid-cols-3">
          {steps.map((step) => (
            <article key={step.number} className="bg-primary p-7 sm:p-9">
              <div className="flex items-center justify-between">
                <span className="font-display text-6xl opacity-25">{step.number}</span>
                <step.icon className="size-7" />
              </div>
              <h3 className="mt-10 font-display text-4xl">{step.title}</h3>
              <p className="mt-3 text-sm leading-relaxed opacity-75">{step.text}</p>
            </article>
          ))}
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
        <AccordionPrimitive.Root type="single" collapsible defaultValue={faqs[0].question} className="divide-y divide-ink/10 border-y border-ink/10" data-reveal>
          {faqs.map((faq) => (
            <AccordionPrimitive.Item key={faq.question} value={faq.question}>
              <AccordionPrimitive.Header>
                <AccordionPrimitive.Trigger className="faq-trigger flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left text-base font-bold focus-visible:outline-2 focus-visible:outline-ring sm:text-lg">
                  {faq.question}
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-surface"><ChevronDown className="size-4 transition-transform duration-300" /></span>
                </AccordionPrimitive.Trigger>
              </AccordionPrimitive.Header>
              <AccordionPrimitive.Content className="faq-content overflow-hidden">
                <p className="max-w-2xl pr-12 pb-6 text-sm leading-7 text-muted-foreground">{faq.answer}</p>
              </AccordionPrimitive.Content>
            </AccordionPrimitive.Item>
          ))}
        </AccordionPrimitive.Root>
      </div>
    </section>
  );
}

function FinalCta() {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Escola de Dança Augusto Bogo Londrina PR")}`;

  return (
    <>
      <section className="bg-surface py-16 sm:py-20">
        <div className="page-shell">
          <div className="relative overflow-hidden rounded-3xl bg-course px-6 py-12 text-course-foreground sm:px-12 sm:py-16 lg:px-16">
            <div className="relative z-10 max-w-3xl">
              <p className="eyebrow">SEU PRÓXIMO PASSO COMEÇA AQUI</p>
              <h2 className="mt-5 font-display text-[clamp(3.6rem,8vw,7rem)] leading-[0.88]">O VERÃO PASSA.<br />A DANÇA FICA.</h2>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-course-foreground/85">
                Escolha seu ritmo e transforme quatro dias de férias em uma experiência para levar para todas as pistas.
              </p>
              <Button asChild variant="primary" size="lg" className="mt-8">
                <a href="#cursos">Escolher meu curso <ArrowRight className="size-5" /></a>
              </Button>
            </div>
            <img
              src={logoAsset.url}
              alt=""
              aria-hidden="true"
              className="absolute -right-16 -bottom-20 hidden w-80 rotate-[-12deg] opacity-10 lg:block"
            />
          </div>
        </div>
      </section>
      <footer className="bg-ink text-on-ink">
        <div className="page-shell grid gap-10 py-12 md:grid-cols-3 md:items-center">
          <Brand inverse />
          <div>
            <p className="eyebrow text-primary">ONDE DANÇAR</p>
            <p className="mt-3 flex items-center gap-2 text-sm text-on-ink-muted"><MapPin className="size-4" /> Londrina, Paraná</p>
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
            <p className="text-xs leading-relaxed text-on-ink-muted">Cursos de Férias 2027<br />11 de janeiro a 04 de fevereiro</p>
            <p className="mt-4 text-[11px] text-on-ink-muted/70">© 2027 Escola de Dança Augusto Bogo</p>
          </div>
        </div>
      </footer>
    </>
  );
}

function CheckoutDialog({ course, onClose }: { course: Course | null; onClose: () => void }) {
  return (
    <Dialog.Root open={course !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/75 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 rounded-2xl bg-card p-6 shadow-dialog outline-none data-[state=open]:animate-in data-[state=open]:zoom-in-95 sm:p-8">
          {course && (
            <>
              <div className="flex items-start justify-between gap-6">
                <span className="rounded-full bg-course px-3 py-1.5 text-[10px] font-black tracking-widest text-course-foreground">INSCRIÇÃO ONLINE</span>
                <Dialog.Close asChild>
                  <Button variant="ghost" size="icon" aria-label="Fechar inscrição"><X className="size-5" /></Button>
                </Dialog.Close>
              </div>
              <Dialog.Title className="mt-5 font-display text-5xl leading-none">{course.title}</Dialog.Title>
              <Dialog.Description className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {course.weekLabel} · {course.dates} · {course.time}<br />4 encontros, de segunda a quinta.
              </Dialog.Description>
              <div className="mt-6 rounded-xl bg-surface p-5">
                <p className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="size-5 text-course" /> Checkout em configuração</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  A inscrição será liberada após a confirmação do preço e da capacidade desta turma. Nenhum pagamento foi realizado.
                </p>
              </div>
              <div className="mt-5 flex flex-wrap gap-4 text-xs font-semibold text-muted-foreground">
                <span className="flex items-center gap-1.5"><Check className="size-4 text-course" />Sem envio de comprovante</span>
                <span className="flex items-center gap-1.5"><Check className="size-4 text-course" />Confirmação automática</span>
              </div>
              <Dialog.Close asChild><Button variant="dark" className="mt-7 w-full">Entendi</Button></Dialog.Close>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function Index() {
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const motionRef = useEditorialMotion();

  return (
    <main ref={motionRef} className="min-h-screen bg-background text-foreground">
      <Header />
      <Hero />
      <Modalities />
      <Courses onSelect={setSelectedCourse} />
      <Calendar />
      <HowItWorks />
      <Faq />
      <FinalCta />
      <CheckoutDialog course={selectedCourse} onClose={() => setSelectedCourse(null)} />
    </main>
  );
}
