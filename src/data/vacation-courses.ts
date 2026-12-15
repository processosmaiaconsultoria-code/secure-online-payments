export type Course = {
  id: string;
  title: string;
  shortTitle: string;
  week: 1 | 2 | 3 | 4;
  weekLabel: string;
  dates: string;
  time: string;
  level: string;
  description: string;
  price?: number;
};

export const courseCapacity = 30;

export const courses: Course[] = [
  {
    id: "sertanejo-forro-semana-1",
    price: 199,
    title: "Sertanejo / Forró",
    shortTitle: "Sertanejo / Forró",
    week: 1,
    weekLabel: "Semana 1",
    dates: "11 a 14 de janeiro",
    time: "19h00",
    level: "Iniciante",
    description: "Base, condução e musicalidade para ganhar confiança na pista desde o zero.",
  },
  {
    id: "bugio-semana-1",
    price: 149,
    title: "Ritmos Gaúchos — Bugio",
    shortTitle: "Bugio",
    week: 1,
    weekLabel: "Semana 1",
    dates: "11 a 14 de janeiro",
    time: "20h15",
    level: "Intensivo aberto",
    description: "Uma imersão no Bugio para explorar ritmo, postura e conexão em quatro encontros.",
  },
  {
    id: "bolero-semana-2",
    price: 149,
    title: "Bolero",
    shortTitle: "Bolero",
    week: 2,
    weekLabel: "Semana 2",
    dates: "18 a 21 de janeiro",
    time: "20h15",
    level: "Iniciante",
    description: "Movimentos essenciais e fluidez para dançar com mais presença e tranquilidade.",
  },
  {
    id: "discoteca-semana-2",
    price: 149,
    title: "Discoteca",
    shortTitle: "Discoteca",
    week: 2,
    weekLabel: "Semana 2",
    dates: "18 a 21 de janeiro",
    time: "21h15",
    level: "Intensivo aberto",
    description: "Passos marcantes e liberdade de expressão para aproveitar a pista sem hesitar.",
  },
  {
    id: "samba-gafieira-semana-3",
    price: 149,
    title: "Samba de Gafieira",
    shortTitle: "Samba de Gafieira",
    week: 3,
    weekLabel: "Semana 3",
    dates: "25 a 28 de janeiro",
    time: "19h00",
    level: "Iniciante",
    description: "O samba a dois começando pela base, com elegância, ritmo e condução progressiva.",
  },
  {
    id: "zouk-semana-3",
    price: 149,
    title: "Zouk",
    shortTitle: "Zouk",
    week: 3,
    weekLabel: "Semana 3",
    dates: "25 a 28 de janeiro",
    time: "21h15",
    level: "Intensivo aberto",
    description: "Fundamentos de conexão e movimento para construir uma dança fluida e consciente.",
  },
  {
    id: "tango-semana-4",
    price: 149,
    title: "Tango",
    shortTitle: "Tango",
    week: 4,
    weekLabel: "Semana 4",
    dates: "01 a 04 de fevereiro",
    time: "19h00",
    level: "Intensivo aberto",
    description: "Caminhada, abraço e interpretação musical em uma introdução prática ao Tango.",
  },
  {
    id: "samba-no-pe-semana-4",
    price: 149,
    title: "Samba no Pé",
    shortTitle: "Samba no Pé",
    week: 4,
    weekLabel: "Semana 4",
    dates: "01 a 04 de fevereiro",
    time: "21h15",
    level: "Intensivo aberto",
    description: "Ginga, coordenação e alegria para soltar o corpo e sambar com mais segurança.",
  },
];

export const courseGoals = [
  { value: "todos", label: "Todos os objetivos" },
  { value: "comecar", label: "Começar do zero" },
  { value: "explorar", label: "Explorar novos ritmos" },
] as const;

export function filterCourses(week: number, goal: string) {
  return courses.filter((course) =>
    (week === 0 || course.week === week) &&
    (goal === "comecar" ? course.level === "Iniciante" : goal === "explorar" ? course.level !== "Iniciante" : true),
  );
}

export const calendarWeeks = [
  {
    week: 1,
    label: "11–14 JAN",
    courses: [
      { time: "19h00", name: "Sertanejo / Forró Iniciante" },
      { time: "20h15", name: "Ritmos Gaúchos — Bugio" },
    ],
  },
  {
    week: 2,
    label: "18–21 JAN",
    courses: [
      { time: "19h00", name: "Sertanejo / Forró Iniciante" },
      { time: "20h15", name: "Bolero" },
      { time: "21h15", name: "Discoteca" },
    ],
  },
  {
    week: 3,
    label: "25–28 JAN",
    courses: [
      { time: "19h00", name: "Samba de Gafieira Iniciante" },
      { time: "20h15", name: "Sertanejo / Forró Iniciante" },
      { time: "21h15", name: "Zouk" },
    ],
  },
  {
    week: 4,
    label: "01–04 FEV",
    courses: [
      { time: "19h00", name: "Tango" },
      { time: "20h15", name: "Sertanejo / Forró Iniciante" },
      { time: "21h15", name: "Samba no Pé" },
    ],
  },
] as const;

export const regularSchedule = [
  {
    day: "SEG",
    classes: [
      { time: "19h00", name: "Sertanejo / Forró Iniciado" },
      { time: "20h15", name: "Samba de Gafieira Iniciado" },
    ],
  },
  {
    day: "TER",
    classes: [
      { time: "19h00", name: "Salão" },
      { time: "20h15", name: "Tango" },
    ],
  },
  {
    day: "QUA",
    classes: [
      { time: "19h00", name: "Samba de Gafieira Praticante" },
      { time: "20h15", name: "Sertanejo / Forró Praticante" },
    ],
  },
  {
    day: "QUI",
    classes: [
      { time: "19h00", name: "Salão" },
      { time: "20h15", name: "Bolero" },
    ],
  },
] as const;

export const faqs = [
  {
    question: "Como funcionam reembolso e faltas?",
    answer: "Você pode solicitar reembolso até dois dias antes do início do curso. As condições específicas para faltas ainda serão informadas pela escola antes da abertura das inscrições.",
  },
  {
    question: "Preciso levar um par?",
    answer:
      "Não. Você pode se inscrever sozinho ou sozinha. As atividades são conduzidas para que todos participem e aprendam, sem depender de levar um acompanhante.",
  },
  {
    question: "Nunca dancei. Vou conseguir acompanhar?",
    answer:
      "Sim. As turmas identificadas como iniciantes começam do zero, com fundamentos e evolução progressiva ao longo dos quatro encontros. Para os demais intensivos, observe o nível indicado no card do curso.",
  },
  {
    question: "Como entro na escola se não há recepção nas férias?",
    answer:
      "A sala abre 15 minutos antes do horário da aula, com o professor da turma. Não é preciso procurar uma recepção: basta chegar nesse intervalo e se preparar para dançar.",
  },
  {
    question: "Posso fazer mais de um curso?",
    answer:
      "Sim. Os horários de 19h00, 20h15 e 21h15 permitem combinar ritmos na mesma semana ou escolher cursos diferentes ao longo de janeiro e início de fevereiro. Cada inscrição corresponde a uma turma.",
  },
  {
    question: "Quando minha vaga fica garantida?",
    answer:
      "A vaga é confirmada somente após a aprovação do pagamento online. A confirmação é automática e você não precisa enviar comprovante. As inscrições seguem a ordem de confirmação, respeitando a capacidade de cada sala.",
  },
  {
    question: "O pagamento online é seguro?",
    answer:
      "As inscrições online ainda estão em preparação e nenhum pagamento é processado nesta página. A forma de pagamento e as condições serão apresentadas antes de você concluir a inscrição.",
  },
  {
    question: "O que devo vestir e levar?",
    answer:
      "Use roupa confortável, calçado que deslize levemente no chão e leve uma garrafa de água. O mais importante é poder se movimentar com liberdade e segurança.",
  },
] as const;
