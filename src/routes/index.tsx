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
  TicketPercent,
  Users,
  X,
} from "lucide-react";
import { useState } from "react";
import { useEditorialMotion } from "@/hooks/use-editorial-motion";

import heroAsset from "@/assets/bogo-dance-hero.png.asset.json";
import logoAsset from "@/assets/bogo-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import {
  calendarWeeks,
  courseCapacity,
  courseGoals,
  courses,
  filterCourses,
  faqs,
  getEnrollmentPrice,
  isRegularStudentVoucher,
  regularSchedule,
  type Course,
  type EnrollmentSize,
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
    <section id="inicio" className="overflow-hidden bg-surface text-ink">
      <div className="page-shell grid items-center gap-12 py-12 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20 lg:py-20">
        <div className="min-w-0">
          <div className="hero-enter flex items-center gap-3">
            <span className="h-px w-9 bg-ink/40" />
            <p className="eyebrow text-muted-foreground">CURSOS DE FÉRIAS 2027 · LONDRINA/PR</p>
          </div>
          <h1 className="hero-enter hero-delay-1 hero-title mt-7">
            Neste verão,<br />a pista também<br />é seu lugar.
          </h1>
          <p className="hero-enter hero-delay-2 mt-7 max-w-lg text-base leading-8 text-muted-foreground sm:text-lg">
            Descubra o prazer de dançar na Augusto Bogo. Cursos de quatro ou oito encontros para começar ou explorar um novo ritmo — sem precisar de par ou experiência nas turmas iniciantes.
          </p>
          <p className="hero-enter hero-delay-2 mt-5 flex items-center gap-2 text-sm font-semibold"><CalendarDays className="size-4" />11 de janeiro a 04 de fevereiro de 2027</p>
          <div className="hero-enter hero-delay-3 mt-8">
            <Button asChild size="lg"><a href="#cursos">Escolher meu curso<ArrowDown className="size-4" /></a></Button>
          </div>
          <div className="hero-enter hero-delay-3 mt-8 flex flex-wrap gap-x-5 gap-y-3 border-t border-ink/10 pt-6 text-xs text-muted-foreground">
            {["Inscrição online", "Não precisa de par", "Vagas por ordem de pagamento"].map((item) => (
              <span key={item} className="flex items-center gap-2"><Check className="size-3.5 text-ink" />{item}</span>
            ))}
          </div>
        </div>
        <figure className="hero-image-enter relative mx-auto w-full max-w-xl">
          <div className="relative aspect-[5/6] overflow-hidden rounded-sm">
            <img src={heroAsset.url} alt="Casal dançando em um salão iluminado" fetchPriority="high" width={1024} height={1536} className="size-full object-cover object-center" />
          </div>
          <figcaption className="mt-5 flex items-center justify-between gap-5 border-b border-ink/10 pb-5">
            <p className="text-sm text-muted-foreground">Um novo ritmo. Uma boa lembrança.</p>
            <span className="shrink-0 text-xs font-semibold text-ink">4 OU 8 ENCONTROS</span>
          </figcaption>
        </figure>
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
            <p className="eyebrow text-course">ENCONTRE SEU CAMINHO</p>
            <h2 className="section-title mt-4">Dança para começar.<br />E para continuar.</h2>
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <article className="border-t-2 border-course py-6 text-ink">
              <div className="flex items-center justify-between">
                <span className="size-2 bg-course" aria-hidden="true" />
                <span className="text-xs font-medium text-course">AZUL</span>
              </div>
              <h3 className="mt-5 text-xl font-semibold leading-tight">Cursos de Férias</h3>
              <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
                Intensivos extras de segunda a quinta. Quatro ou oito encontros para aprender ou destravar um ritmo.
              </p>
              <p className="mt-6 border-t border-ink/10 pt-5 text-xs font-bold tracking-wider">4 OU 8 ENCONTROS · SEG A QUI</p>
            </article>
            <article className="border-t-2 border-regular-strong py-6 text-regular-foreground">
              <div className="flex items-center justify-between">
                <span className="size-2 bg-regular-strong" aria-hidden="true" />
                <span className="text-xs font-medium text-muted-foreground">CINZA</span>
              </div>
              <h3 className="mt-5 text-xl font-semibold leading-tight">Aulas Regulares</h3>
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
  return (
    <article className="course-card group flex h-full flex-col overflow-hidden rounded-sm border border-course/20 bg-card">
      <div className="flex items-center justify-between bg-course px-6 py-4 text-course-foreground">
        <span className="text-xs font-semibold tracking-[0.06em]">{course.weekLabel}</span>
        <span className="flex items-center gap-1.5 text-xs font-semibold">
          <span className="size-1.5 rounded-full bg-course-foreground/70" />
          Em preparação
        </span>
      </div>
      <div className="flex flex-1 flex-col p-6 sm:p-7">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-sm font-medium text-course">{course.level}</p>
            <h3 className="mt-2 text-2xl font-semibold leading-tight text-ink">{course.title}</h3>
          </div>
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
              <p className="mt-1 text-xs text-muted-foreground">{course.meetings} encontros</p>
            </div>
          </div>
        </div>
        <div className="mt-5 flex items-center gap-2 text-xs font-semibold text-muted-foreground">
          <Users className="size-4 text-course" />
          Até {courseCapacity} alunos · vagas restantes a confirmar
        </div>
        <div className="mt-5">
          <p className="text-xl font-semibold text-ink">{formatCurrency(course.price)} <span className="text-xs font-normal text-muted-foreground">· aluno novo</span></p>
          <p className="mt-2 text-sm text-muted-foreground">Aluno regular: <strong className="font-semibold text-ink">{formatCurrency(course.regularPrice)}</strong> com voucher</p>
          <p className="mt-1 text-xs leading-5 text-muted-foreground">Casal: {formatCurrency(course.couplePrice)} · regular {formatCurrency(course.regularCouplePrice)} com voucher</p>
        </div>
        <Button variant="dark" className="mt-6 w-full" onClick={() => onSelect(course)}>
          Ver inscrição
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
            <button key={choice.goal} type="button" aria-pressed={activeGoal === choice.goal}
              onClick={() => void navigate({ search: (previous) => ({ ...previous, objetivo: choice.goal === "todos" ? undefined : choice.goal }), resetScroll: false })}
              className={cn("decision-card cursor-pointer border-t border-b px-0 py-5 text-left", activeGoal === choice.goal ? "border-ink/40 bg-card" : "border-ink/10 bg-background/60 hover:border-ink/30")}>
              <span className="flex items-center justify-between gap-3 text-lg font-semibold">{choice.title}<ArrowUpRight className="size-4 shrink-0" /></span>
              <span className="mt-3 block text-sm leading-6 text-muted-foreground">{choice.text}</span>
            </button>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap items-center gap-2" aria-label="Filtrar cursos por objetivo">
          <span className="mr-2 text-xs font-bold text-muted-foreground">O QUE VOCÊ BUSCA?</span>
          {courseGoals.map((goal) => (
            <button key={goal.value} type="button" aria-pressed={activeGoal === goal.value}
              onClick={() => void navigate({ search: (previous) => ({ ...previous, objetivo: goal.value === "todos" ? undefined : goal.value }), resetScroll: false })}
              className={cn("goal-filter min-h-11 cursor-pointer rounded-sm border px-4 text-sm font-medium", activeGoal === goal.value ? "border-course bg-course text-course-foreground" : "border-ink/15 bg-card text-muted-foreground hover:border-course hover:text-course")}>
              {goal.label}
            </button>
          ))}
        </div>
        <p className="mt-5 text-xs font-semibold text-muted-foreground" role="status" aria-live="polite">{visibleCourses.length} {visibleCourses.length === 1 ? "curso encontrado" : "cursos encontrados"}</p>
        <div key={`${activeWeek}-${activeGoal}`} className="filter-results mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleCourses.map((course) => (
            <CourseCard key={course.id} course={course} onSelect={onSelect} />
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
                "cursor-pointer rounded-sm border px-4 py-4 text-left transition-colors",
                activeWeek === index
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-ink/10 bg-card text-ink hover:border-ink/40",
              )}
            >
              <span className="block text-[10px] font-bold tracking-[0.16em] opacity-70">SEMANA {week.week}</span>
              <span className="mt-1 block font-sans text-base font-semibold">{week.label}</span>
            </button>
          ))}
        </div>

        <div key={activeWeek} className="filter-results mt-5 overflow-hidden rounded-sm border border-ink/10 bg-card" role="tabpanel">
          <div className="grid lg:grid-cols-[0.8fr_1.2fr]">
            <div className="bg-course p-6 text-course-foreground sm:p-8">
              <p className="text-xs font-semibold tracking-[0.06em]">CURSOS DE FÉRIAS · SEG A QUI</p>
              <div className="mt-6 space-y-3">
                {selectedWeek.courses.map((calendarCourse) => {
                  const course = courses.find((item) => item.id === calendarCourse.courseId);
                  if (!course) return null;

                  return (
                    <div key={`${calendarCourse.time}-${calendarCourse.name}`} className="rounded-sm border border-course-foreground/20 bg-course-strong/45 p-4">
                      <p className="font-sans text-xl font-semibold">{calendarCourse.time}</p>
                      <p className="mt-1 text-sm font-semibold">{calendarCourse.name}</p>
                      <p className="mt-2 text-xs">{course.meetings} encontros · {formatCurrency(course.price)}</p>
                      <p className="mt-1 text-xs">Aluno regular: {formatCurrency(course.regularPrice)} com voucher</p>
                    </div>
                  );
                })}
              </div>
            </div>
            <div className="p-6 sm:p-8">
              <p className="text-xs font-semibold tracking-[0.06em] text-muted-foreground">AULAS REGULARES · MODELO ESPECIAL</p>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                {regularSchedule.map((day) => (
                  <div key={day.day} className="rounded-sm bg-regular p-4 text-regular-foreground">
                    <p className="border-b border-ink/10 pb-3 text-xs font-semibold tracking-wide">{day.day}</p>
                    <div className="mt-3 space-y-3">
                      {day.classes.map((item) => (
                        <div key={`${day.day}-${item.time}`} className="flex gap-3">
                          <span className="shrink-0 text-xs font-semibold text-muted-foreground">{item.time}</span>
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

        <div className="mt-6 flex flex-col gap-4 rounded-sm border border-ink/10 bg-surface p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-muted-foreground"><strong className="text-ink">08 a 11/02:</strong> recesso de Carnaval.</p>
          <p className="text-sm text-muted-foreground"><strong className="text-ink">15/02:</strong> retomada das Aulas Regulares.</p>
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
      text: "Use Pix ou cartão no checkout seguro. Quando as inscrições abrirem, a aprovação confirmará a vaga, sem envio de comprovante.",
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
    <section id="como-funciona" className="section-space scroll-mt-20 bg-surface text-ink">
      <div className="page-shell">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <p className="eyebrow">AUTOATENDIMENTO · SEM BUROCRACIA</p>
            <h2 className="section-title mt-4">Da escolha à pista<br />em três passos.</h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed opacity-75">
            Durante as férias não há recepção presencial. Você resolve a inscrição sozinho, no seu tempo.
          </p>
        </div>
        <div className="mt-12 grid gap-px overflow-hidden rounded-sm border border-ink/15 bg-ink/15 md:grid-cols-3">
          {steps.map((step) => (
            <article key={step.number} className="bg-surface p-7 sm:p-9">
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold text-muted-foreground">{step.number}</span>
                <step.icon className="size-5 text-muted-foreground" />
              </div>
              <h3 className="mt-6 text-xl font-semibold">{step.title}</h3>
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
                <AccordionPrimitive.Trigger className="faq-trigger flex w-full cursor-pointer items-center justify-between gap-6 py-6 text-left text-base font-semibold focus-visible:outline-2 focus-visible:outline-ring sm:text-lg">
                  {faq.question}
                  <span className="flex size-8 shrink-0 items-center justify-center"><ChevronDown className="size-4 transition-transform duration-300" /></span>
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
  const mapsUrl =
    "https://www.google.com/maps/place/Augusto+Bogo+-+Escola+de+Dan%C3%A7a+de+Sal%C3%A3o/@-23.3050605,-51.169443,17z/data=!3m1!4b1!4m6!3m5!1s0x94eb44a52390f179:0x251777e90ed78e6b!8m2!3d-23.3050654!4d-51.1668681!16s%2Fg%2F1tfcvct4?entry=ttu&g_ep=EgoyMDI2MTIwOS4wIKXMDSoASAFQAw%3D%3D";

  return (
    <>
      <section className="bg-surface py-16 sm:py-20">
        <div className="page-shell">
          <div className="relative overflow-hidden rounded-sm border border-ink/10 bg-card px-6 py-12 text-ink sm:px-12 sm:py-16 lg:px-16">
            <div className="relative z-10 max-w-3xl">
              <p className="eyebrow">SEU PRÓXIMO PASSO COMEÇA AQUI</p>
              <h2 className="section-title mt-5">O verão passa.<br />A dança fica.</h2>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">
                Escolha seu ritmo e transforme os dias de férias em uma experiência para levar para todas as pistas.
              </p>
              <Button asChild variant="primary" size="lg" className="mt-8">
                <a href="#cursos">Escolher meu curso <ArrowRight className="size-5" /></a>
              </Button>
            </div>

          </div>
        </div>
      </section>
      <footer className="bg-ink text-on-ink">
        <div className="page-shell grid gap-10 py-12 md:grid-cols-3 md:items-center">
          <Brand inverse />
          <div>
            <p className="eyebrow text-primary">ONDE DANÇAR</p>
            <p className="mt-3 flex items-start gap-2 text-sm text-on-ink-muted"><MapPin className="mt-0.5 size-4 shrink-0" /> R. Belo Horizonte, 110 - Centro, Londrina - PR, 86020-060</p>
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
            <div className="mt-4 flex flex-wrap items-center gap-4 md:justify-end">
              <a
                href="https://www.instagram.com/augustobogo.danca/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram da Escola de Dança Augusto Bogo"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-on-ink-muted transition-colors hover:text-primary"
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
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-on-ink-muted transition-colors hover:text-primary"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="size-4" aria-hidden="true">
                  <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                </svg>
                <span>Facebook</span>
              </a>
            </div>
            <p className="mt-4 text-[11px] text-on-ink-muted/70">© 2027 Escola de Dança Augusto Bogo</p>
          </div>
        </div>
      </footer>
    </>
  );
}

function CheckoutDialog({ course, onClose }: { course: Course | null; onClose: () => void }) {
  const [size, setSize] = useState<EnrollmentSize>("individual");
  const [voucher, setVoucher] = useState("");
  const [appliedVoucher, setAppliedVoucher] = useState("");
  const [voucherStatus, setVoucherStatus] = useState<"idle" | "valid" | "invalid">("idle");

  const totalPrice = course ? getEnrollmentPrice(course, size, appliedVoucher) : 0;

  function applyVoucher() {
    if (isRegularStudentVoucher(voucher)) {
      setAppliedVoucher(voucher);
      setVoucherStatus("valid");
      return;
    }

    setAppliedVoucher("");
    setVoucherStatus("invalid");
  }

  return (
    <Dialog.Root open={course !== null} onOpenChange={(open) => !open && onClose()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/75 backdrop-blur-sm data-[state=open]:animate-in data-[state=open]:fade-in" />
        <Dialog.Content className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-sm bg-card p-6 shadow-dialog outline-none data-[state=open]:animate-in data-[state=open]:zoom-in-95 sm:p-8">
          {course && (
            <>
              <div className="flex items-start justify-between gap-6">
                <span className="rounded-sm bg-course px-3 py-1.5 text-[10px] font-semibold tracking-wide text-course-foreground">INSCRIÇÃO ONLINE</span>
                <Dialog.Close asChild>
                  <Button variant="ghost" size="icon" aria-label="Fechar inscrição"><X className="size-5" /></Button>
                </Dialog.Close>
              </div>
              <Dialog.Title className="mt-5 text-3xl font-semibold leading-tight">{course.title}</Dialog.Title>
              <Dialog.Description className="mt-3 text-sm leading-relaxed text-muted-foreground">
                {course.weekLabel} · {course.dates} · {course.time}<br />{course.meetings} encontros, de segunda a quinta. Até {courseCapacity} alunos.
              </Dialog.Description>

              <fieldset className="mt-6">
                <legend className="text-sm font-semibold text-ink">Quantidade de inscrições</legend>
                <div className="mt-3 grid grid-cols-2 gap-3">
                  <label className={cn("flex cursor-pointer items-start gap-3 rounded-sm border p-4", size === "individual" ? "border-course bg-surface" : "border-ink/15")}>
                    <input type="radio" name="enrollment-size" value="individual" checked={size === "individual"} onChange={() => setSize("individual")} className="mt-1 size-4 accent-course" />
                    <span><span className="block text-sm font-semibold">1 pessoa</span><span className="mt-1 block text-xs text-muted-foreground">{formatCurrency(course.price)}</span></span>
                  </label>
                  <label className={cn("flex cursor-pointer items-start gap-3 rounded-sm border p-4", size === "couple" ? "border-course bg-surface" : "border-ink/15")}>
                    <input type="radio" name="enrollment-size" value="couple" checked={size === "couple"} onChange={() => setSize("couple")} className="mt-1 size-4 accent-course" />
                    <span><span className="block text-sm font-semibold">Casal</span><span className="mt-1 block text-xs text-muted-foreground">2 pessoas · {formatCurrency(course.couplePrice)}</span></span>
                  </label>
                </div>
              </fieldset>

              <div className="mt-5 border-y border-ink/10 py-5">
                <label htmlFor="regular-voucher" className="flex items-center gap-2 text-sm font-semibold text-ink"><TicketPercent className="size-4 text-course" />Voucher de aluno regular</label>
                <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                  <input
                    id="regular-voucher"
                    value={voucher}
                    onChange={(event) => {
                      setVoucher(event.target.value);
                      setAppliedVoucher("");
                      setVoucherStatus("idle");
                    }}
                    autoComplete="off"
                    spellCheck={false}
                    placeholder="Código fornecido pela escola"
                    className="min-h-11 min-w-0 flex-1 rounded-sm border border-ink/15 bg-card px-3 text-sm uppercase outline-none placeholder:normal-case placeholder:text-muted-foreground focus:border-course"
                  />
                  <Button type="button" variant="outline" onClick={applyVoucher} disabled={voucher.trim() === ""}>Aplicar voucher</Button>
                </div>
                <p className={cn("mt-2 text-xs", voucherStatus === "invalid" ? "text-destructive" : "text-muted-foreground")} role="status" aria-live="polite">
                  {voucherStatus === "valid" ? "Voucher aplicado. O valor de aluno regular está no resumo." : voucherStatus === "invalid" ? "Voucher não reconhecido. Confira o código e tente novamente." : "Desconto exclusivo para alunos regulares."}
                </p>
              </div>

              <div className="mt-5 flex items-end justify-between gap-5">
                <div><p className="text-sm font-semibold">{size === "couple" ? "Inscrição para casal" : "Inscrição individual"}</p><p className="mt-1 text-xs text-muted-foreground">{size === "couple" ? "2 pessoas · " : ""}{course.meetings} encontros por pessoa</p></div>
                <p className="shrink-0 text-2xl font-semibold text-ink" aria-label="Valor total">{formatCurrency(totalPrice)}</p>
              </div>

              <div className="mt-6 rounded-sm bg-surface p-5">
                <p className="flex items-center gap-2 text-sm font-bold"><ShieldCheck className="size-5 text-course" /> Checkout em configuração</p>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                  A inscrição será liberada quando os pagamentos e as condições de inscrição estiverem prontos. Nenhum pagamento foi realizado.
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
      <CheckoutDialog key={selectedCourse?.id ?? "closed"} course={selectedCourse} onClose={() => setSelectedCourse(null)} />
    </main>
  );
}
