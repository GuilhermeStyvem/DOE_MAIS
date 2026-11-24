// Mesmos valores (com o sinal "−", U+2212) do cadastro web e da calculadora tipos-sanguineos.tsx.
export const BLOOD_TYPES = ["O−", "O+", "A−", "A+", "B−", "B+", "AB−", "AB+"] as const;
export type BloodType = (typeof BLOOD_TYPES)[number];

export function isBloodType(value: string): value is BloodType {
  return (BLOOD_TYPES as readonly string[]).includes(value);
}
