import type { ChoiceAnswer, NumericAnswer, Quantity } from '../types/curriculum';

//Selectable unit
export type UnitOption = { symbol: string; factor: number };

//Accepted units per quantity; the first one is preselected
export const UNITS_BY_QUANTITY: Record<Quantity, UnitOption[]> = {
  voltage: [
    { symbol: 'V', factor: 1 },
    { symbol: 'mV', factor: 1e-3 },
    { symbol: 'kV', factor: 1e3 },
  ],
  current: [
    { symbol: 'A', factor: 1 },
    { symbol: 'mA', factor: 1e-3 },
    { symbol: 'µA', factor: 1e-6 },
  ],
  resistance: [
    { symbol: 'Ω', factor: 1 },
    { symbol: 'kΩ', factor: 1e3 },
    { symbol: 'MΩ', factor: 1e6 },
  ],
  power: [
    { symbol: 'W', factor: 1 },
    { symbol: 'mW', factor: 1e-3 },
    { symbol: 'kW', factor: 1e3 },
  ],
  charge: [
    { symbol: 'C', factor: 1 },
    { symbol: 'mC', factor: 1e-3 },
    { symbol: 'µC', factor: 1e-6 },
  ],
  energy: [
    { symbol: 'J', factor: 1 },
    { symbol: 'kJ', factor: 1e3 },
    { symbol: 'mJ', factor: 1e-3 },
  ],
  time: [
    { symbol: 's', factor: 1 },
    { symbol: 'ms', factor: 1e-3 },
    { symbol: 'min', factor: 60 },
  ],
};

export const DEFAULT_TOLERANCE = 0.02; //relative tolerance of 2 % for rounding

//Parses user input as a number. Accepts a decimal comma or point, scientific notation
//Returns null for anything else
export function parseNumber(raw: string): number | null {
  let s = raw.trim().replace(/\s+/g, '').replace(/[−–—]/g, '-');
  if (!s) return null;
  //3.1×10^17, 3.1x10^17 and 3.1*10^17 become 3.1e17
  s = s.replace(/^([-+]?[\d.,]+)[×x*]10\^?([-+]?\d+)$/i, '$1e$2');
  //A lone comma is the decimal separator; with both a comma and a point, the comma groups thousands.
  if (s.includes(',') && !s.includes('.')) s = s.replace(',', '.');
  else s = s.replace(/,/g, '');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return null;
  const n = Number(s);
  return Number.isFinite(n) ? n : null;
}

const close = (got: number, expected: number, tol: number) => {
  if (expected === 0) return Math.abs(got) < 1e-9;
  return Math.abs(got - expected) <= Math.abs(expected) * tol;
};

export type CheckResult =
  | { ok: true }
  | { ok: false; reason: 'empty' | 'nan' | 'wrong' | 'unit' | 'sign'; message: string };

//Checks a numeric answer: the value typed times the factor of the chosen unit must be within the tolerance (2 % by default).
export function checkNumeric(answer: NumericAnswer, rawValue: string, unitSymbol: string): CheckResult {
  if (!rawValue.trim()) return { ok: false, reason: 'empty', message: 'Escribe un valor antes de comprobar.' };
  const n = parseNumber(rawValue);
  if (n === null) return { ok: false, reason: 'nan', message: 'Eso no parece un número. Usa, por ejemplo, 2.5 o 3.1e-3.' };

  const units = UNITS_BY_QUANTITY[answer.quantity];
  const unit = units.find((u) => u.symbol === unitSymbol) ?? units[0]!;
  const tol = answer.tolerance ?? DEFAULT_TOLERANCE;
  const si = n * unit.factor;

  if (close(si, answer.value, tol)) return { ok: true };

  //Right digits with the wrong prefix
  const otherUnit = units.find((u) => u.symbol !== unit.symbol && close(n * u.factor, answer.value, tol));
  if (otherUnit) {
    return {
      ok: false,
      reason: 'unit',
      message: `El número es correcto, pero no la unidad: ${n} ${unit.symbol} no es lo mismo que ${n} ${otherUnit.symbol}.`,
    };
  }
  //Right magnitude with the wrong sign gets a specific message.
  if (answer.value !== 0 && close(-si, answer.value, tol)) {
    return { ok: false, reason: 'sign', message: 'La magnitud es correcta, pero revisa el signo.' };
  }
  return { ok: false, reason: 'wrong', message: 'Ese no es el valor correcto.' };
}

export function checkChoice(answer: ChoiceAnswer, selected: string | null): CheckResult {
  if (!selected) return { ok: false, reason: 'empty', message: 'Elige una opción antes de comprobar.' };
  return selected === answer.correct ? { ok: true } : { ok: false, reason: 'wrong', message: 'Esa opción no es la correcta.' };
}

//Formats an SI value with the prefix that reads best for its magnitude.
export function formatQuantity(value: number, quantity: Quantity): string {
  const units = [...UNITS_BY_QUANTITY[quantity]].filter((u) => u.symbol !== 'min').sort((a, b) => b.factor - a.factor);
  const abs = Math.abs(value);
  const unit = units.find((u) => abs >= u.factor) ?? units[units.length - 1]!;
  const scaled = value / unit.factor;
  const txt = Number(scaled.toPrecision(4)).toString();
  return `${txt.replace('-', '−')} ${unit.symbol}`;
}
