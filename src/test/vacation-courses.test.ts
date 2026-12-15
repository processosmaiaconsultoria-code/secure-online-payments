import { describe, expect, it } from "vitest";

import {
  calendarWeeks,
  courseCapacity,
  courses,
  filterCourses,
  getEnrollmentPrice,
  intensivePrices,
  isRegularStudentVoucher,
  regularStudentVoucher,
  sertanejoPrices,
} from "@/data/vacation-courses";

describe("Cursos de Férias 2027", () => {
  it("define 199 reais para os dois cursos de Sertanejo/Forró e 149 reais para os demais", () => {
    expect(courses.map((course) => course.price)).toEqual([199, 149, 149, 149, 149, 199, 149, 149, 149]);
  });

  it("define os preços individual e de casal de Sertanejo/Forró", () => {
    expect(sertanejoPrices).toEqual({ price: 199, regularPrice: 149, couplePrice: 349, regularCouplePrice: 259 });
  });

  it("define os preços individual e de casal dos demais intensivos", () => {
    expect(intensivePrices).toEqual({ price: 149, regularPrice: 99, couplePrice: 259, regularCouplePrice: 159 });
  });

  it("limita a capacidade de cada turma a 30 alunos", () => {
    expect(courseCapacity).toBe(30);
  });

  it("oferece oito encontros nos dois cursos de Sertanejo/Forró e quatro nos demais", () => {
    const sertanejo1 = courses.find((course) => course.id === "sertanejo-forro-semana-1");
    const sertanejo2 = courses.find((course) => course.id === "sertanejo-forro-semanas-3-4");
    expect(sertanejo1?.meetings).toBe(8);
    expect(sertanejo1?.dates).toBe("11 a 21 de janeiro");
    expect(sertanejo2?.meetings).toBe(8);
    expect(sertanejo2?.dates).toBe("25 de janeiro a 04 de fevereiro");
    expect(courses.filter((course) => !course.id.startsWith("sertanejo-forro")).map((course) => course.meetings)).toEqual([4, 4, 4, 4, 4, 4, 4]);
  });

  it("seleciona as turmas iniciantes para começar do zero", () => {
    expect(filterCourses(0, "comecar").map((course) => course.id)).toEqual([
      "sertanejo-forro-semana-1",
      "bolero-semana-2",
      "samba-gafieira-semana-3",
      "sertanejo-forro-semanas-3-4",
    ]);
  });

  it("combina objetivo e semana sem incluir turmas de outra semana", () => {
    expect(filterCourses(2, "explorar").map((course) => course.shortTitle)).toEqual(["Discoteca"]);
    expect(filterCourses(4, "comecar").map((course) => course.id)).toEqual(["sertanejo-forro-semanas-3-4"]);
  });

  it("mantém todos os cursos quando o objetivo não é reconhecido", () => {
    expect(filterCourses(0, "outro")).toHaveLength(9);
  });

  it("oferece exatamente nove cursos diferentes na vitrine principal", () => {
    expect(courses).toHaveLength(9);
    expect(new Set(courses.map((course) => course.id)).size).toBe(9);
  });

  it("agenda a Semana 1 com o primeiro Sertanejo/Forró e Bugio", () => {
    expect(courses.filter((course) => course.weeks.includes(1)).map((course) => [course.shortTitle, course.dates, course.time, course.meetings])).toEqual([
      ["Sertanejo / Forró — Curso 1", "11 a 21 de janeiro", "19h00", 8],
      ["Bugio", "11 a 14 de janeiro", "20h15", 4],
    ]);
  });

  it("inclui o primeiro Sertanejo/Forró também na Semana 2", () => {
    expect(courses.filter((course) => course.weeks.includes(2)).map((course) => course.id)).toEqual([
      "sertanejo-forro-semana-1",
      "bolero-semana-2",
      "discoteca-semana-2",
    ]);
  });

  it("inclui o segundo Sertanejo/Forró nas Semanas 3 e 4", () => {
    const sertanejo2 = courses.find((course) => course.id === "sertanejo-forro-semanas-3-4");
    expect(sertanejo2?.weeks).toEqual([3, 4]);
    expect(calendarWeeks[2]?.courses.some((course) => course.courseId === "sertanejo-forro-semanas-3-4")).toBe(true);
    expect(calendarWeeks[3]?.courses.some((course) => course.courseId === "sertanejo-forro-semanas-3-4")).toBe(true);
  });

  it("mantém todos os cursos do calendário ligados ao catálogo de preços", () => {
    const catalogIds = new Set(courses.map((course) => course.id));
    expect(calendarWeeks.flatMap((week) => week.courses.map((course) => course.courseId)).every((id) => catalogIds.has(id))).toBe(true);
  });

  it("mantém os horários dos dois cursos de Sertanejo/Forró no calendário", () => {
    const classes = calendarWeeks.slice(1).map((week) =>
      week.courses.find((course) => course.courseId.startsWith("sertanejo-forro"))?.time,
    );

    expect(classes).toEqual(["19h00", "20h15", "20h15"]);
  });

  it("reconhece FERIASCOMBOGO sem diferenciar maiúsculas e espaços", () => {
    expect(regularStudentVoucher).toBe("FERIASCOMBOGO");
    expect(isRegularStudentVoucher("  feriascombogo ")).toBe(true);
    expect(isRegularStudentVoucher("OUTRO")).toBe(false);
  });

  it("aplica os preços de aluno regular no primeiro Sertanejo/Forró", () => {
    const course = courses[0];
    expect(course).toBeDefined();
    if (!course) return;
    expect(getEnrollmentPrice(course, "individual", regularStudentVoucher)).toBe(149);
    expect(getEnrollmentPrice(course, "individual", "INVALIDO")).toBe(199);
    expect(getEnrollmentPrice(course, "couple", regularStudentVoucher)).toBe(259);
    expect(getEnrollmentPrice(course, "couple")).toBe(349);
  });

  it("aplica os preços de aluno regular nos demais intensivos", () => {
    const course = courses.find((item) => item.id === "bugio-semana-1");
    expect(course).toBeDefined();
    if (!course) return;
    expect(getEnrollmentPrice(course, "individual", regularStudentVoucher)).toBe(99);
    expect(getEnrollmentPrice(course, "individual", "INVALIDO")).toBe(149);
    expect(getEnrollmentPrice(course, "couple", regularStudentVoucher)).toBe(159);
    expect(getEnrollmentPrice(course, "couple")).toBe(259);
  });
});
