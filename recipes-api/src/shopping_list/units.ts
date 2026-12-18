export type Unit = 'g' | 'kg' | 'ml' | 'l' | 'stuk';
export type BaseUnit = 'g' | 'ml' | 'stuk';

const CONVERSIONS: Record<Unit, { base: BaseUnit; factor: number }> = {
  g: { base: 'g', factor: 1 },
  kg: { base: 'g', factor: 1000 },
  ml: { base: 'ml', factor: 1 },
  l: { base: 'ml', factor: 1000 },
  stuk: { base: 'stuk', factor: 1 },
};

export function toBase(
  amount: number,
  unit: Unit,
): { amount: number; unit: BaseUnit } {
  const { base, factor } = CONVERSIONS[unit];
  return { amount: amount * factor, unit: base };
}

// zorgt ervoor dat 1500kg -> 1.5kg en ook voor ml/l
export function toDisplay(
  amount: number,
  unit: BaseUnit,
): { amount: number; unit: Unit } {
  if (unit === 'g' && amount >= 1000)
    return { amount: amount / 1000, unit: 'kg' };
  if (unit === 'ml' && amount >= 1000)
    return { amount: amount / 1000, unit: 'l' };
  return { amount, unit };
}
