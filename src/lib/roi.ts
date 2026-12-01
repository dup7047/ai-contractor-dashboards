export interface RoiInputs {
  staff: number;
  hours: number;
  rate: number;
  fee: number;
}

export interface RoiResult {
  hoursPerYear: number;
  annualValue: number;
  annualFee: number;
  annualNet: number;
  negative: boolean;
}

const WEEKS = 48;
const clamp = (n: number) => (Number.isFinite(n) && n > 0 ? n : 0);

/** Inputs are clamped to >= 0; empty/NaN is treated as 0. */
export function computeRoi(i: RoiInputs): RoiResult {
  const staff = clamp(i.staff);
  const hours = clamp(i.hours);
  const rate = clamp(i.rate);
  const fee = clamp(i.fee);
  const hoursPerYear = staff * hours * WEEKS;
  const annualValue = hoursPerYear * rate;
  const annualFee = 12 * fee;
  const annualNet = annualValue - annualFee;
  return { hoursPerYear, annualValue, annualFee, annualNet, negative: annualNet < 0 };
}
