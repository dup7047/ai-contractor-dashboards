import type { ProjectId } from "./types";

const AT1_TITLE = "Construction_Agreement.pdf";

/** Fictional sample agreement: `SECTION n — TITLE` headings and numbered clauses `n.m`. */
const at1Text = `SECTION 1 — PARTIES
1.1 This Agreement is made between Atlas Construction LLC (fictional), the "Contractor", and Harborview Office Partners (fictional), the "Owner".
SECTION 2 — SCOPE OF WORK
2.1 The Work consists of the interior renovation of approximately 5,000 square feet of office space on floors 2–3 of the Premises in Midtown Manhattan.
SECTION 3 — COMMENCEMENT
3.1 The Commencement Date is November 2, 2026.
SECTION 4 — CONTRACT SUM
4.1 The Contract Sum is $575,000.
SECTION 5 — PAYMENT
5.1 The Contractor shall submit monthly applications for payment by the 25th day of each month.
5.2 The Owner shall pay each approved application within thirty (30) days of receipt.
5.3 Retainage of ten percent (10%) shall be withheld from each progress payment until Substantial Completion.
SECTION 6 — OWNER DUTIES
6.1 The Owner shall provide timely access to the Premises during agreed working hours.
6.2 The Owner shall respond to requests for information within a reasonable time.
SECTION 7 — CONTRACTOR DUTIES
7.1 The Contractor shall supervise and direct the Work using the Contractor's best skill and attention.
7.2 The Contractor shall keep the Premises reasonably clean and free of accumulated debris.
SECTION 8 — TIME OF COMPLETION
8.1 The Contractor shall achieve Substantial Completion of the Work within one hundred eighty (180) calendar days after the Commencement Date.
8.2 Liquidated damages of $2,500 per day may apply for each calendar day of delay beyond the contractual completion date.
SECTION 9 — WARRANTY
9.1 Warranty terms are set out in Exhibit C.
SECTION 10 — INSURANCE
10.1 The Contractor shall maintain commercial general liability insurance of at least $2,000,000 per occurrence.
10.2 The Contractor shall name the Owner as an additional insured on request.
10.3 The certificates of insurance currently on file expire on March 31, 2027.
SECTION 11 — TERMINATION
11.1 Either party may terminate this Agreement for material breach after fourteen days' written notice and opportunity to cure.
SECTION 12 — CHANGES
12.1 Written notice of any claimed change in the Work shall be provided within five (5) business days after the Contractor becomes aware of the change.
12.2 No change shall proceed without a written Change Order signed by both parties.
SECTION 13 — DISPUTE RESOLUTION
13.1 The parties shall first attempt to resolve any dispute through good-faith negotiation between senior representatives.
SECTION 14 — NOTICES
14.1 Notices under this Agreement shall be in writing and delivered to the addresses stated in this Agreement.`;


type Swap = [string, string][];
const derive = (swaps: Swap) => swaps.reduce((t, [a, b]) => {
  if (!t.includes(a)) throw new Error(`agreement template missing: ${a}`);
  return t.replace(a, b);
}, at1Text);

const at2Text = derive([
  ["Harborview Office Partners (fictional)", "Larkspur Family Trust (fictional)"],
  ["interior renovation of approximately 5,000 square feet of office space on floors 2–3 of the Premises in Midtown Manhattan", "renovation of an approximately 4,200 square foot four-story brownstone (the Premises) in Park Slope, Brooklyn"],
  ["November 2, 2026", "November 2, 2026"],
  ["$575,000", "$624,456"],
  ["(10%)", "(5%)"],
  ["ten percent", "five percent"],
  ["one hundred eighty (180)", "one hundred fifty (150)"],
  ["$2,500 per day", "$1,500 per day"],
  ["five (5) business days", "seven (7) business days"],
  ["Warranty terms are set out in Exhibit C.", "Warranty terms are set out in Exhibit B."],
  ["March 31, 2027", "April 30, 2027"],
]);

const at3Text = derive([
  ["Harborview Office Partners (fictional)", "Skyline Motors (fictional)"],
  ["interior renovation of approximately 5,000 square feet of office space on floors 2–3 of the Premises in Midtown Manhattan", "refresh of an approximately 3,000 square foot showroom (the Premises) in Long Island City, Queens"],
  ["November 2, 2026", "November 2, 2026"],
  ["$575,000", "$345,000"],
  ["thirty (30) days", "forty-five (45) days"],
  ["one hundred eighty (180)", "ninety (90)"],
  ["$2,500 per day", "$1,000 per day"],
  ["five (5) business days", "three (3) business days"],
  ["Warranty terms are set out in Exhibit C.", "The Contractor warrants the Work against defects for one (1) year after Substantial Completion."],
  ["March 31, 2027", "February 28, 2027"],
]);

export const agreementsByProject: Record<ProjectId, { title: string; text: string }> = {
  "AT-001": { title: AT1_TITLE, text: at1Text },
  "AT-002": { title: "Brownstone_Renovation_Agreement.pdf", text: at2Text },
  "AT-003": { title: "Showroom_Refresh_Agreement.pdf", text: at3Text },
};

export const AGREEMENT_TITLE = AT1_TITLE;
export const agreementText = at1Text;
