import {
  courses,
  getEnrollmentPrice,
  isRegularStudentVoucher,
  type Course,
  type EnrollmentSize,
} from "@/data/vacation-courses";

export type CartItem = {
  courseId: string;
  size: EnrollmentSize;
};

export type ResolvedCartItem = {
  course: Course;
  size: EnrollmentSize;
  unitPrice: number;
  basePrice: number;
};

export const CART_STORAGE_KEY = "bogo_vacation_cart_v1";
export const MAX_CREDIT_CARD_INSTALLMENTS = 3;

export function resolveCartItems(items: CartItem[], voucher = ""): ResolvedCartItem[] {
  const courseMap = new Map(courses.map((course) => [course.id, course]));
  const resolved: ResolvedCartItem[] = [];

  for (const item of items) {
    const course = courseMap.get(item.courseId);
    if (!course) continue;
    const basePrice = getEnrollmentPrice(course, item.size, "");
    const unitPrice = getEnrollmentPrice(course, item.size, voucher);
    resolved.push({
      course,
      size: item.size,
      unitPrice,
      basePrice,
    });
  }

  return resolved;
}

export function calculateCartSummary(items: CartItem[], voucher = "") {
  const resolved = resolveCartItems(items, voucher);
  const subtotal = resolved.reduce((sum, item) => sum + item.basePrice, 0);
  const total = resolved.reduce((sum, item) => sum + item.unitPrice, 0);
  const discount = Math.max(0, subtotal - total);
  const hasVoucher = isRegularStudentVoucher(voucher);
  const hasCoupleItem = resolved.some((item) => item.size === "couple");

  return {
    items: resolved,
    count: resolved.length,
    subtotal,
    discount,
    total,
    hasVoucher,
    hasCoupleItem,
  };
}

export function addCourseToCart(items: CartItem[], courseId: string, size: EnrollmentSize = "individual"): CartItem[] {
  const exists = items.some((item) => item.courseId === courseId);
  if (exists) {
    return items.map((item) => (item.courseId === courseId ? { ...item, size } : item));
  }
  return [...items, { courseId, size }];
}

export function removeCourseFromCart(items: CartItem[], courseId: string): CartItem[] {
  return items.filter((item) => item.courseId !== courseId);
}

export function updateCartItemSize(items: CartItem[], courseId: string, size: EnrollmentSize): CartItem[] {
  return items.map((item) => (item.courseId === courseId ? { ...item, size } : item));
}

export function digitsOnly(value: string): string {
  return value.replace(/\D/g, "");
}

export function formatCpfCnpj(value: string): string {
  const digits = digitsOnly(value).slice(0, 14);
  if (digits.length <= 11) {
    return digits
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d)/, "$1.$2")
      .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
  }
  return digits
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

export function formatPhoneBR(value: string): string {
  const digits = digitsOnly(value).slice(0, 11);
  if (digits.length <= 2) return digits;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function isValidCpf(cpf: string): boolean {
  const digits = digitsOnly(cpf);
  if (digits.length !== 11 || /^(\d)\1{10}$/.test(digits)) return false;

  const calcDigit = (length: number) => {
    let sum = 0;
    for (let i = 0; i < length; i++) {
      sum += Number(digits[i]) * (length + 1 - i);
    }
    const mod = (sum * 10) % 11;
    return mod === 10 ? 0 : mod;
  };

  return calcDigit(9) === Number(digits[9]) && calcDigit(10) === Number(digits[10]);
}

export function isValidCnpj(cnpj: string): boolean {
  const digits = digitsOnly(cnpj);
  if (digits.length !== 14 || /^(\d)\1{13}$/.test(digits)) return false;

  const calcDigit = (length: number) => {
    const weights =
      length === 12
        ? [5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2]
        : [6, 5, 4, 3, 2, 9, 8, 7, 6, 5, 4, 3, 2];
    let sum = 0;
    for (let i = 0; i < length; i++) {
      sum += Number(digits[i]) * (weights[i] ?? 0);
    }
    const mod = sum % 11;
    return mod < 2 ? 0 : 11 - mod;
  };

  return calcDigit(12) === Number(digits[12]) && calcDigit(13) === Number(digits[13]);
}

export function isValidCpfCnpj(value: string): boolean {
  const digits = digitsOnly(value);
  if (digits.length === 11) return isValidCpf(digits);
  if (digits.length === 14) return isValidCnpj(digits);
  return false;
}
