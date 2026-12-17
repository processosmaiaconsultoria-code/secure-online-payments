import { describe, expect, it } from "vitest";

import { regularStudentVoucher } from "@/data/vacation-courses";
import {
  addCourseToCart,
  calculateCartSummary,
  formatCpfCnpj,
  formatPhoneBR,
  isValidCpfCnpj,
  MAX_CREDIT_CARD_INSTALLMENTS,
  removeCourseFromCart,
  updateCartItemSize,
  type CartItem,
} from "@/lib/cart";

describe("Carrinho e validação de checkout", () => {
  it("limita o parcelamento do cartão a três vezes", () => {
    expect(MAX_CREDIT_CARD_INSTALLMENTS).toBe(3);
  });

  it("adiciona múltiplos cursos ao carrinho sem duplicar o mesmo curso", () => {
    let cart = addCourseToCart([], "sertanejo-forro-semana-1", "individual");
    cart = addCourseToCart(cart, "bolero-semana-2", "couple");
    cart = addCourseToCart(cart, "sertanejo-forro-semana-1", "couple");

    expect(cart).toEqual([
      { courseId: "sertanejo-forro-semana-1", size: "couple" },
      { courseId: "bolero-semana-2", size: "couple" },
    ]);
  });

  it("atualiza modalidade e remove curso do carrinho", () => {
    let cart: CartItem[] = [
      { courseId: "sertanejo-forro-semana-1", size: "individual" },
      { courseId: "bugio-semana-1", size: "individual" },
    ];
    cart = updateCartItemSize(cart, "bugio-semana-1", "couple");
    expect(cart[1]?.size).toBe("couple");

    cart = removeCourseFromCart(cart, "sertanejo-forro-semana-1");
    expect(cart).toEqual([{ courseId: "bugio-semana-1", size: "couple" }]);
  });

  it("calcula subtotal, desconto de voucher e total para múltiplos cursos", () => {
    const cart = [
      { courseId: "sertanejo-forro-semana-1", size: "individual" as const },
      { courseId: "bolero-semana-2", size: "couple" as const },
    ];

    const withoutVoucher = calculateCartSummary(cart, "");
    expect(withoutVoucher.subtotal).toBe(199 + 259);
    expect(withoutVoucher.discount).toBe(0);
    expect(withoutVoucher.total).toBe(458);
    expect(withoutVoucher.hasCoupleItem).toBe(true);

    const withVoucher = calculateCartSummary(cart, regularStudentVoucher);
    expect(withVoucher.subtotal).toBe(458);
    expect(withVoucher.total).toBe(149 + 159);
    expect(withVoucher.discount).toBe(458 - 308);
    expect(withVoucher.hasVoucher).toBe(true);
  });

  it("formata e valida CPF/CNPJ e telefone brasileiro", () => {
    expect(formatCpfCnpj("12345678909")).toBe("123.456.789-09");
    expect(formatPhoneBR("43999998888")).toBe("(43) 99999-8888");
    expect(isValidCpfCnpj("52998224725")).toBe(true);
    expect(isValidCpfCnpj("11111111111")).toBe(false);
    expect(isValidCpfCnpj("11222333000181")).toBe(true);
  });
});
