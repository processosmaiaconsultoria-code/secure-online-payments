import { describe, expect, it } from "vitest";

import { calendarWeeks, courseCapacity, courses, filterCourses } from "@/data/vacation-courses";

describe("Cursos de Férias 2027", () => {
  it("define a inscrição de Sertanejo/Forró em 199 reais", () => {
    expect(courses.find((course) => course.id === "sertanejo-forro-semana-1")?.price).toBe(199);
  });

  it("define a inscrição dos sete demais intensivos em 149 reais", () => {
    expect(courses.filter((course) => course.id !== "sertanejo-forro-semana-1").map((course) => course.price)).toEqual([149, 149, 149, 149, 149, 149, 149]);
  });

  it("limita a capacidade de cada turma a 30 alunos", () => {
    expect(courseCapacity).toBe(30);
  });

  it("seleciona as turmas iniciantes para começar do zero", () => {
    expect(filterCourses(0, "comecar").map((course) => course.shortTitle)).toEqual(["Sertanejo / Forró", "Bolero", "Samba de Gafieira"]);
  });

  it("combina objetivo e semana sem incluir turmas de outra semana", () => {
    expect(filterCourses(2, "explorar").map((course) => course.shortTitle)).toEqual(["Discoteca"]);
    expect(filterCourses(4, "comecar")).toEqual([]);
  });

  it("mantém todos os cursos quando o objetivo não é reconhecido", () => {
    expect(filterCourses(0, "outro")).toHaveLength(8);
  });
  it("oferece exatamente oito cursos diferentes na vitrine principal", () => {
    expect(courses).toHaveLength(8);
    expect(new Set(courses.map((course) => course.id)).size).toBe(8);
  });

  it("agenda a Semana 1 de 11 a 14 de janeiro", () => {
    expect(courses.filter((course) => course.week === 1).map((course) => [course.shortTitle, course.dates, course.time])).toEqual([
      ["Sertanejo / Forró", "11 a 14 de janeiro", "19h00"],
      ["Bugio", "11 a 14 de janeiro", "20h15"],
    ]);
  });

  it("agenda a Semana 2 de 18 a 21 de janeiro", () => {
    expect(courses.filter((course) => course.week === 2).map((course) => [course.shortTitle, course.dates, course.time])).toEqual([
      ["Bolero", "18 a 21 de janeiro", "20h15"],
      ["Discoteca", "18 a 21 de janeiro", "21h15"],
    ]);
  });

  it("agenda a Semana 3 de 25 a 28 de janeiro", () => {
    expect(courses.filter((course) => course.week === 3).map((course) => [course.shortTitle, course.dates, course.time])).toEqual([
      ["Samba de Gafieira", "25 a 28 de janeiro", "19h00"],
      ["Zouk", "25 a 28 de janeiro", "21h15"],
    ]);
  });

  it("agenda a Semana 4 de 01 a 04 de fevereiro", () => {
    expect(courses.filter((course) => course.week === 4).map((course) => [course.shortTitle, course.dates, course.time])).toEqual([
      ["Tango", "01 a 04 de fevereiro", "19h00"],
      ["Samba no Pé", "01 a 04 de fevereiro", "21h15"],
    ]);
  });

  it("mantém as turmas adicionais de Sertanejo/Forró no calendário", () => {
    const additionalClasses = calendarWeeks.slice(1).map((week) =>
      week.courses.find((course) => course.name === "Sertanejo / Forró Iniciante")?.time,
    );

    expect(additionalClasses).toEqual(["19h00", "20h15", "20h15"]);
  });
});
