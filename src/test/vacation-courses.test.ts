import { describe, expect, it } from "vitest";

import { calendarWeeks, courses } from "@/data/vacation-courses";

describe("Cursos de Férias 2027", () => {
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
