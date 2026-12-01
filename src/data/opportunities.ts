import type { FitFactors, ProjectId, OppStage, OppType, Opportunity } from "./types";

/** Deterministic split of a fit score into the four weighted factors (max 40/25/20/15). */
export function splitFit(fit: number): FitFactors {
  const sector = Math.round(fit * 0.4);
  const location = Math.round(fit * 0.25);
  const size = Math.round(fit * 0.2);
  return { sector, location, size, timeline: fit - sector - location - size };
}

// id, title, type, region, neighborhood, value, fit, deadline, stage, org, contact, role
type Row = [string, string, OppType, string, string, number, number, string, OppStage, string, string, string];

const rows: Row[] = [
  ["001", "Midtown office fit-out", "Commercial office", "Manhattan", "Midtown", 575000, 96, "2026-12-18", "proposal", "Harborview Office Partners (fictional)", "Dana Whitfield", "Director of Real Estate"],
  ["002", "Brooklyn residential renovation", "Residential", "Brooklyn", "Park Slope", 420000, 91, "2026-12-22", "qualification", "Larkspur Family Trust (fictional)", "Miguel Alvarez", "Trustee"],
  ["003", "Queens hotel renovation", "Hospitality", "Queens", "Long Island City", 1800000, 88, "2027-01-12", "qualification", "Bayside Hospitality Group (fictional)", "Priya Raman", "VP Development"],
  ["004", "Chelsea gallery retail build-out", "Retail", "Manhattan", "Chelsea", 640000, 87, "2026-12-08", "qualification", "Northlight Gallery LLC (fictional)", "Evan Brooks", "Operations Manager"],
  ["005", "Financial District law office refresh", "Commercial office", "Manhattan", "Financial District", 1150000, 86, "2026-12-30", "discovery", "Calloway & Reyes LLP (fictional)", "Sofia Marin", "Office Administrator"],
  ["006", "Upper West Side medical suite", "Healthcare", "Manhattan", "Upper West Side", 780000, 85, "2027-01-08", "discovery", "Riverside Family Medicine (fictional)", "Dr. Alan Okafor", "Managing Partner"],
  ["007", "Long Island City coworking floor", "Commercial office", "Queens", "Long Island City", 935000, 85, "2026-12-10", "discovery", "Commonwork Spaces (fictional)", "Tessa Nguyen", "Head of Facilities"],
  ["008", "Harlem community center classrooms", "Education", "Manhattan", "Harlem", 480000, 82, "2027-01-20", "discovery", "Uptown Learning Collective (fictional)", "Marcus Bell", "Program Director"],
  ["009", "SoHo boutique storefront", "Retail", "Manhattan", "SoHo", 210000, 80, "2026-12-15", "discovery", "Verde & Finch (fictional)", "Lena Fischer", "Founder"],
  ["010", "Bronx warehouse office mezzanine", "Industrial", "Bronx", "Hunts Point", 365000, 78, "2027-01-05", "discovery", "Eastgate Logistics (fictional)", "Omar Haddad", "Facilities Lead"],
  ["011", "Tribeca restaurant renovation", "Hospitality", "Manhattan", "Tribeca", 455000, 77, "2026-12-28", "discovery", "Canal Street Kitchen (fictional)", "Rosa Delgado", "Owner"],
  ["012", "Jersey City dental clinic", "Healthcare", "New Jersey", "Jersey City", 290000, 76, "2027-01-15", "discovery", "Brightline Dental (fictional)", "Dr. Helen Park", "Practice Owner"],
  ["013", "Staten Island bank branch refresh", "Commercial office", "Staten Island", "St. George", 240000, 74, "2027-01-25", "discovery", "Harbor Savings Credit Union (fictional)", "Greg Tanaka", "Branch Operations"],
  ["014", "Murray Hill tenant improvement", "Commercial office", "Manhattan", "Murray Hill", 330000, 73, "2026-12-20", "discovery", "Fenwick Analytics (fictional)", "Alicia Moore", "COO"],
  ["015", "Astoria townhouse renovation", "Residential", "Queens", "Astoria", 385000, 71, "2027-01-18", "discovery", "Kostas Family (fictional)", "Nikos Kostas", "Homeowner"],
  ["016", "Williamsburg cafe fit-out", "Hospitality", "Brooklyn", "Williamsburg", 175000, 70, "2026-12-12", "discovery", "Loom Coffee Roasters (fictional)", "Jade Collins", "Co-founder"],
  ["017", "Flatiron startup office", "Commercial office", "Manhattan", "Flatiron", 260000, 69, "2027-01-10", "discovery", "Paperplane Labs (fictional)", "Sam Ortega", "Head of Operations"],
  ["018", "Yonkers retail pharmacy", "Retail", "Westchester", "Yonkers", 220000, 67, "2027-02-01", "discovery", "Greenleaf Pharmacy (fictional)", "Beth Lawson", "Owner"],
  ["019", "Bushwick loft conversion", "Residential", "Brooklyn", "Bushwick", 785000, 66, "2027-01-30", "discovery", "Tandem Property Group (fictional)", "Ravi Mehta", "Principal"],
  ["020", "Midtown East lobby upgrade", "Commercial office", "Manhattan", "Midtown East", 295000, 64, "2026-12-17", "discovery", "Eastline Tower Owners (fictional)", "Carol Jensen", "Property Manager"],
  ["021", "Flushing grocery remodel", "Retail", "Queens", "Flushing", 340000, 62, "2027-02-05", "discovery", "Jade Garden Market (fictional)", "Wei Chen", "General Manager"],
  ["022", "Hoboken fitness studio", "Retail", "New Jersey", "Hoboken", 185000, 60, "2027-01-22", "discovery", "Pulse Studio (fictional)", "Nadia Rossi", "Owner"],
  ["023", "Bronx charter school restrooms", "Education", "Bronx", "Mott Haven", 150000, 58, "2027-02-10", "discovery", "Brightfield Charter School (fictional)", "Terrence Hall", "Business Manager"],
  ["024", "Upper East Side apartment combination", "Residential", "Manhattan", "Upper East Side", 205000, 55, "2027-02-03", "discovery", "Whitmore Residence (fictional)", "Claire Whitmore", "Homeowner"],
  ["025", "Red Hook warehouse roof", "Industrial", "Brooklyn", "Red Hook", 260000, 52, "2027-02-12", "discovery", "Pier 9 Storage (fictional)", "Hank Sullivan", "Site Manager"],
  ["026", "Newark office relocation", "Commercial office", "New Jersey", "Newark", 190000, 49, "2027-02-15", "discovery", "Garden State Benefits (fictional)", "Priscilla Adams", "Office Manager"],
  ["027", "Garden City medical imaging suite", "Healthcare", "Long Island", "Garden City", 160000, 45, "2027-02-20", "discovery", "Meridian Imaging (fictional)", "Dr. Paul Lindgren", "Medical Director"],
  ["028", "Brooklyn Heights co-op lobby", "Residential", "Brooklyn", "Brooklyn Heights", 120000, 41, "2027-02-25", "discovery", "Montague Court Co-op (fictional)", "Ines Duarte", "Board President"],
];

/** Every deal belongs to the selectable project it is most relevant to (AT-001 Midtown, AT-002 Brooklyn, AT-003 Queens/LIC). */
const LINKS: Record<string, ProjectId> = {};
for (const [pid, ns] of Object.entries({
  "AT-001": ["001", "004", "005", "006", "008", "009", "011", "014", "017", "020", "024"],
  "AT-002": ["002", "010", "012", "013", "016", "019", "022", "025", "026", "028"],
  "AT-003": ["003", "007", "015", "018", "021", "023", "027"],
}) as [ProjectId, string[]][]) for (const n of ns) LINKS[n] = pid;

function slug(s: string): string {
  return s.toLowerCase().replace(/^dr\.\s*/, "").replace(/[^a-z ]/g, "").trim().replace(/\s+/g, ".");
}

function rationale(type: OppType, region: string, fit: number, value: number): string[] {
  const out: string[] = [];
  out.push(
    fit >= 85
      ? `Strong ${type.toLowerCase()} experience: Atlas has completed many similar projects.`
      : fit >= 70
        ? `Relevant ${type.toLowerCase()} experience, with some gaps to confirm.`
        : `Limited recent ${type.toLowerCase()} experience.`,
  );
  out.push(
    ["Manhattan", "Brooklyn", "Queens"].includes(region)
      ? `${region} is inside Atlas's core service area.`
      : `${region} is at the edge of Atlas's service area.`,
  );
  out.push(
    value >= 200000 && value <= 2000000
      ? "Project size is within Atlas's typical range."
      : "Project size is outside Atlas's typical range.",
  );
  return out;
}

export const opportunities: Opportunity[] = rows.map(
  ([n, title, type, region, neighborhood, value, fit, deadline, stage, org, contact, role], i) => ({
    id: `OPP-${n}`,
    title,
    type,
    region,
    neighborhood,
    value,
    fitScore: fit,
    fitFactors: splitFit(fit),
    rationale: rationale(type, region, fit, value),
    deadline,
    stage,
    customer: {
      org,
      contact,
      role,
      email: `${slug(contact)}@example.com`,
      phone: `212-555-01${String(10 + i).padStart(2, "0")}`,
    },
    linkedProjectId: LINKS[n],
  }),
);
