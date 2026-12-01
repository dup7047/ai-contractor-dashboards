const UNITS: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
};
const TENS: Record<string, number> = { twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90 };

/** "three" -> 3, "twenty-five" -> 25, "80 percent" -> 80, "12" -> 12. Returns null if not a number. */
export function parseNumberWord(input: string): number | null {
  const s = input.trim().toLowerCase().replace(/\s*(percent|%)$/, "").replace(/\s+/g, " ");
  if (!s) return null;
  if (/^\d+(\.\d+)?$/.test(s)) return Number(s);
  if (s in UNITS) return UNITS[s];
  if (s in TENS) return TENS[s];
  const m = s.match(/^([a-z]+)[- ]([a-z]+)$/);
  if (m && m[1] in TENS && m[2] in UNITS && UNITS[m[2]] >= 1 && UNITS[m[2]] <= 9) return TENS[m[1]] + UNITS[m[2]];
  return null;
}

/** Source for building regexes that match digits or number words. */
export const NUMBER_TOKEN =
  "(?:\\d+(?:\\.\\d+)?|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)(?:[- ](?:one|two|three|four|five|six|seven|eight|nine))?|zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen)";
