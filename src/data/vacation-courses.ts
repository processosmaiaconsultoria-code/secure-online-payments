export type CourseWeek = 1 | 2 | 3 | 4;

export type Course = {
  id: string;
  title: string;
  shortTitle: string;
  weeks: CourseWeek[];
  weekLabel: string;
  dates: string;
  time: string;
  level: string;
  description: string;
  price: number;
  regularPrice: number;
  couplePrice: number;
  regularCouplePrice: number;
  meetings: 4 | 8;
};

export const courseCapacity = 30;

export const sertanejoPrices = {
  price: 199,
  regularPrice: 149,
  couplePrice: 349,
  regularCouplePrice: 259,
} as const;

export const intensivePrices = {
  price: 149,
  regularPrice: 99,
  couplePrice: 259,
  regularCouplePrice: 159,
} as const;

export const regularStudentVoucher = "FERIASCOMBOGO";

export type EnrollmentSize = "individual" | "couple";

export function isRegularStudentVoucher(voucher: string) {
  return voucher.trim().toUpperCase() === regularStudentVoucher;
}

export function getEnrollmentPrice(course: Course, size: EnrollmentSize, voucher = "") {
  const hasRegularDiscount = isRegularStudentVoucher(voucher);

  if (size === "couple") {
    return hasRegularDiscount ? course.regularCouplePrice : course.couplePrice;
  }

  return hasRegularDiscount ? course.regularPrice : course.price;
}

export const courses: Course[] = [
  {
    id: "sertanejo-forro-semana-1",
    ...sertanejoPrices,
    meetings: 8,
    title: "Sertanejo / Forró — Curso 1",
    shortTitle: "Sertanejo / Forró — Curso 1",
    weeks: [1, 2],
    weekLabel: "Semanas 1 e 2",
    dates: "11 a 21 de janeiro",
    time: "19h00",
    level: "Iniciante",
    description: "Base, condução e musicalidade para ganhar confiança na pista desde o zero.",
  },
  {
    id: "bugio-semana-1",
    ...intensivePrices,
    meetings: 4,
    title: "Ritmos Gaúchos — Bugio",
    shortTitle: "Bugio",
    weeks: [1],
    weekLabel: "Semana 1",
    dates: "11 a 14 de janeiro",
    time: "20h15",
    level: "Intensivo aberto",
    description: "Uma imersão no Bugio para explorar ritmo, postura e conexão em quatro encontros.",
  },
  {
    id: "bolero-semana-2",
    ...intensivePrices,
    meetings: 4,
    title: "Bolero",
    shortTitle: "Bolero",
    weeks: [2],
    weekLabel: "Semana 2",
    dates: "18 a 21 de janeiro",
    time: "20h15",
    level: "Iniciante",
    description: "Movimentos essenciais e fluidez para dançar com mais presença e tranquilidade.",
  },
  {
    id: "discoteca-semana-2",
    ...intensivePrices,
    meetings: 4,
    title: "Discoteca",
    shortTitle: "Discoteca",
    weeks: [2],
    weekLabel: "Semana 2",
    dates: "18 a 21 de janeiro",
    time: "21h15",
    level: "Intensivo aberto",
    description: "Passos marcantes e liberdade de expressão para aproveitar a pista sem hesitar.",
  },
  {
    id: "samba-gafieira-semana-3",
    ...intensivePrices,
    meetings: 4,
    title: "Samba de Gafieira",
    shortTitle: "Samba de Gafieira",
    weeks: [3],
    weekLabel: "Semana 3",
    dates: "25 a 28 de janeiro",
    time: "19h00",
    level: "Iniciante",
    description: "O samba a dois começando pela base, com elegância, ritmo e condução progressiva.",
  },
  {
    id: "sertanejo-forro-semanas-3-4",
    ...sertanejoPrices,
    meetings: 8,
    title: "Sertanejo / Forró — Curso 2",
    shortTitle: "Sertanejo / Forró — Curso 2",
    weeks: [3, 4],
    weekLabel: "Semanas 3 e 4",
    dates: "25 de janeiro a 04 de fevereiro",
    time: "20h15",
    level: "Iniciante",
    description: "Oito encontros para desenvolver base, condução e musicalidade com confiança.",
  },
  {
    id: "zouk-semana-3",
    ...intensivePrices,
    meetings: 4,
    title: "Zouk",
    shortTitle: "Zouk",
    weeks: [3],
    weekLabel: "Semana 3",
    dates: "25 a 28 de janeiro",
    time: "21h15",
    level: "Intensivo aberto",
    description: "Fundamentos de conexão e movimento para construir uma dança fluida e consciente.",
  },
  {
    id: "tango-semana-4",
    ...intensivePrices,
    meetings: 4,
    title: "Tango",
    shortTitle: "Tango",
    weeks: [4],
    weekLabel: "Semana 4",
    dates: "01 a 04 de fevereiro",
    time: "19h00",
    level: "Intensivo aberto",
    description: "Caminhada, abraço e interpretação musical em uma introdução prática ao Tango.",
  },
  {
    id: "samba-no-pe-semana-4",
    ...intensivePrices,
    meetings: 4,
    title: "Samba no Pé",
    shortTitle: "Samba no Pé",
    weeks: [4],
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
    (week === 0 || course.weeks.includes(week as CourseWeek)) &&
    (goal === "comecar" ? course.level === "Iniciante" : goal === "explorar" ? course.level !== "Iniciante" : true),
  );
}

export const calendarWeeks = [
  {
    week: 1,
    label: "11–14 JAN",
    courses: [
      { time: "19h00", name: "Sertanejo / Forró Iniciante — Curso 1", courseId: "sertanejo-forro-semana-1" },
      { time: "20h15", name: "Ritmos Gaúchos — Bugio", courseId: "bugio-semana-1" },
    ],
  },
  {
    week: 2,
    label: "18–21 JAN",
    courses: [
      { time: "19h00", name: "Sertanejo / Forró Iniciante — Curso 1", courseId: "sertanejo-forro-semana-1" },
      { time: "20h15", name: "Bolero", courseId: "bolero-semana-2" },
      { time: "21h15", name: "Discoteca", courseId: "discoteca-semana-2" },
    ],
  },
  {
    week: 3,
    label: "25–28 JAN",
    courses: [
      { time: "19h00", name: "Samba de Gafieira Iniciante", courseId: "samba-gafieira-semana-3" },
      { time: "20h15", name: "Sertanejo / Forró Iniciante — Curso 2", courseId: "sertanejo-forro-semanas-3-4" },
      { time: "21h15", name: "Zouk", courseId: "zouk-semana-3" },
    ],
  },
  {
    week: 4,
    label: "01–04 FEV",
    courses: [
      { time: "19h00", name: "Tango", courseId: "tango-semana-4" },
      { time: "20h15", name: "Sertanejo / Forró Iniciante — Curso 2", courseId: "sertanejo-forro-semanas-3-4" },
      { time: "21h15", name: "Samba no Pé", courseId: "samba-no-pe-semana-4" },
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
    question: "Como funciona o voucher para alunos regulares?",
    answer: "Informe o código fornecido pela escola no carrinho. Em Sertanejo/Forró, o valor com voucher é R$ 149,00 individual ou R$ 259,00 por casal. Nos demais cursos, é R$ 99,00 individual ou R$ 159,00 por casal. O benefício é exclusivo para alunos regulares.",
  },
  {
    question: "Preciso levar um par?",
    answer:
      "Não. Você pode se inscrever sozinho ou sozinha. As atividades são conduzidas para que todos participem e aprendam, sem depender de levar um acompanhante.",
  },
  {
    question: "Nunca dancei. Vou conseguir acompanhar?",
    answer:
      "Sim. As turmas identificadas como iniciantes começam do zero, com fundamentos e evolução progressiva ao longo dos encontros. Para os demais intensivos, observe o nível indicado no card do curso.",
  },
  {
    question: "Quando minha vaga fica garantida?",
    answer:
      "A vaga é confirmada somente após a aprovação do pagamento online. A confirmação é automática e você não precisa enviar comprovante. As inscrições seguem a ordem de confirmação, respeitando a capacidade de cada sala.",
  },
  {
    question: "Posso fazer mais de um curso?",
    answer:
      "Sim. Os horários de 19h00, 20h15 e 21h15 permitem combinar ritmos na mesma semana ou escolher cursos diferentes ao longo de janeiro e início de fevereiro. Você pode adicionar mais de um curso ao carrinho na mesma inscrição.",
  },
  {
    question: "O que devo vestir e levar?",
    answer:
      "Use roupa confortável, calçado que deslize levemente no chão e leve uma garrafa de água. O mais importante é poder se movimentar com liberdade e segurança.",
  },
  {
    question: "Como funcionam reembolso e faltas?",
    // TODO: escola definir regra de faltas
    answer:
      "Você pode solicitar reembolso até dois dias antes do início do curso. As condições específicas para faltas serão informadas pela escola.",
  },
  {
    question: "O pagamento online é seguro?",
    answer:
      "Sim. As inscrições online estão abertas e o pagamento é feito em ambiente criptografado por meio de plataforma certificada, sem armazenamento dos seus dados de cartão nesta página. Todas as formas de pagamento e condições são exibidas com clareza antes da confirmação.",
  },
  {
    question: "Quais formas de pagamento são aceitas?",
    answer:
      "Você pode pagar via Pix, boleto bancário ou cartão de crédito em até 3 vezes no checkout online. O cartão é informado somente na página segura do Asaas.",
  },
  {
    question: "Em caso de dúvidas ou suporte, como posso falar com a escola?",
    answer:
      "Em caso de dúvidas, a Escola de Dança Augusto Bogo estará atendendo via WhatsApp 43 99156-4560 a partir do dia 04/01/27.",
  },
] as const;
