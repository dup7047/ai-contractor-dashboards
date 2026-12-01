import { slots } from "@/data/slots";
import type { Lead, Slot } from "@/data/types";
import { formatCurrency } from "@/lib/format";
import type { CallSession } from "@/state/types";

export const STEPS = ["greet", "scope", "location", "timeline", "budget", "contact", "slots", "done"] as const;
export type StepKey = (typeof STEPS)[number];

const QUESTIONS: Record<string, string> = {
  greet: "Who am I speaking with, and what's your role?",
  scope: "What kind of project are you planning?",
  location: "Where is the property?",
  timeline: "When would you like to start?",
  budget: "Do you have a budget range in mind?",
  contact: "Best phone or email for follow-up?",
  slots: "I can offer a site consultation; which time works?",
};

const CHIPS: Record<string, string[]> = {
  greet: ["Jordan Lee, commercial property manager"],
  scope: ["About a 5,000 sq. ft. office renovation"],
  location: ["Midtown Manhattan"],
  timeline: ["February, ideally"],
  budget: ["Around $550k to $600k", "Not sure yet"],
  contact: ["212-555-0142"],
};

const UNKNOWN = "Unknown";

function offset(i: number): string {
  const s = i * 9;
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

export function startSession(leadId = "L-105"): CallSession {
  return { step: "greet", turns: [{ speaker: "AI", offset: offset(0), text: `Thanks for calling Atlas Construction (simulated). ${QUESTIONS.greet}` }], fields: {}, done: false, leadId };
}

export function availableSlots(booked: string[] = [], list: Slot[] = slots): Slot[] {
  return list.filter((s) => !s.busy && !booked.includes(s.id));
}

export function stepOptions(session: CallSession, booked: string[] = [], list: Slot[] = slots): string[] {
  if (session.done) return [];
  if (session.step === "slots") return availableSlots(booked, list).map((s) => s.label);
  return CHIPS[session.step] ?? [];
}

const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const ROLE_RE = /manager|owner|architect|director|developer|administrator|engineer|tenant|broker|homeowner|superintendent|coordinator|principal|president|consultant|agent|operator|landlord/i;
const NAME_RE = /^[A-Z][a-z'.-]+(?: [A-Z][a-z'.-]+){0,2}$/;

function extractGreet(input: string): Record<string, string> {
  let name = UNKNOWN;
  let role = UNKNOWN;
  const t = input.trim().replace(/[.!]+$/, "");
  const parts = t.split(/\s*,\s*|\s+[-–]\s+|\s+from\s+|\s+and I(?:'m| am)\s+/);
  const intro = t.match(/\b(?:i'?m|i am|this is|my name is|name'?s|it'?s)\s+([a-z][a-z'.-]*(?:\s+[a-z][a-z'.-]*)?)/i);
  const STOP = new Set(["a", "an", "the", "and", "from", "with", "at", "in", "of", "for", "looking", "calling", "the", "i", "owner", "manager", "property", "interested", "hoping", "trying", "wondering", "here", "just", "new", "not", "so", "on"]);
  if (intro) {
    const w = intro[1].split(/\s+/);
    if (!STOP.has(w[0].toLowerCase()) && !ROLE_RE.test(w[0])) {
      name = (w.length > 1 && !STOP.has(w[1].toLowerCase()) && !ROLE_RE.test(w[1]) ? w : [w[0]]).map(cap).join(" ");
    }
  }
  if (name === UNKNOWN && NAME_RE.test(parts[0])) name = parts[0];
  const roleText = parts.slice(name !== UNKNOWN && parts[0] === name ? 1 : 0).join(" ").replace(/^(?:i'?m |i am |a |an |the |as )+/i, "");
  const roleMatch = roleText.match(new RegExp(`([a-z]+ )*(${ROLE_RE.source})( of [a-z ]+)?`, "i"));
  if (roleMatch && roleText.split(/\s+/).length <= 6) role = roleText.trim();
  else if (ROLE_RE.test(t) && t.split(/\s+/).length <= 6) role = t.replace(/^(?:i'?m |i am |a |an |the )+/i, "");
  return { name, role: role === UNKNOWN ? role : role.toLowerCase() };
}

const TYPES = ["office", "retail", "restaurant", "clinic", "showroom", "warehouse", "kitchen", "bathroom", "apartment", "hotel", "lobby", "school", "store", "townhouse", "brownstone", "loft", "roof", "basement", "deck", "extension", "addition", "garage", "attic", "floor", "window", "facade"];
const PLAIN_RE = /\b(repair|repairs|remodel|remodeling|renovat\w*|build-?out|fit-?out|conversion|upgrade|refresh|restor\w*|replace\w*|install\w*|paint\w*|flooring|siding|plumbing|electrical|hvac|waterproof\w*)\b/i;

const typeRe = (t: string) => new RegExp(`\\b${t}(?:s|es)?\\b`, "i");

/** Strips conversational filler so "We're looking to do a kitchen and two bathrooms." becomes "Kitchen and two bathrooms". */
function cleanScopePhrase(input: string): string {
  let t = input.trim().replace(/[.!?]+$/, "");
  t = t.replace(/^(?:hi|hello|hey)[,!. ]+/i, "");
  t = t.replace(/^(?:(?:we|i)(?:'re|'m| are| am)?\s+)?(?:(?:are\s+)?(?:looking|planning|hoping|wanting|trying)(?:\s+to)?|want(?:ed)?(?:\s+to)?|need(?:ed)?(?:\s+to)?|would like(?:\s+to)?)\s+(?:do|have|get|renovate|remodel|redo|fix|build)?\s*/i, "");
  t = t.replace(/^(?:about|around|a|an|the|some|my|our)\s+/i, "").replace(/^(?:a|an|the)\s+/i, "");
  return cap(t.replace(/\s+/g, " ").trim());
}

function extractScope(input: string): string {
  const sq = input.match(/([\d,]{3,7})\s*(?:sq\.?\s*ft\.?|square\s*feet|square\s*foot|sf|sqft)/i);
  const hits = TYPES.filter((t) => typeRe(t).test(input));
  const type = hits[0];
  if (sq) return `${Number(sq[1].replace(/,/g, "")).toLocaleString("en-US")} sq. ft.${type ? ` ${type}` : ""}`;
  const phrase = cleanScopePhrase(input);
  const short = phrase.length > 0 && phrase.length <= 60;
  if (hits.length >= 2 && short) return phrase;
  if (type && short && PLAIN_RE.test(input) && /\b(?:repair|repairs|replace\w*|install\w*|restor\w*|upgrade)\b/i.test(input)) return phrase;
  if (type) return `${cap(type)} ${/renovat/i.test(input) ? "renovation" : "project"}`;
  if (short && PLAIN_RE.test(input)) return phrase;
  return UNKNOWN;
}

const PLACES = ["Manhattan", "Midtown", "Brooklyn", "Queens", "Bronx", "Staten Island", "Hoboken", "Jersey City", "Long Island", "Westchester", "Astoria", "Harlem", "Chelsea", "SoHo", "Tribeca", "Newark", "Yonkers", "Flushing", "Williamsburg", "Park Slope", "Long Island City", "New Jersey"];

function extractLocation(input: string): string {
  if (/midtown/i.test(input) && /manhattan/i.test(input)) return "Midtown Manhattan";
  const hit = PLACES.find((p) => new RegExp(`\\b${p}\\b`, "i").test(input));
  if (hit) return hit;
  const m = input.match(/\b(?:in|at|near)\s+([A-Z][a-zA-Z]+(?: [A-Z][a-zA-Z]+)?)/);
  return m ? m[1] : UNKNOWN;
}

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

function extractTimeline(input: string): string {
  const mo = MONTHS.find((m) => new RegExp(`\\b${m.slice(0, 3)}[a-z]*\\b`, "i").test(input) && new RegExp(`\\b${m}\\b|\\b${m.slice(0, 3)}\\b`, "i").test(input));
  if (mo) return mo;
  const season = input.match(/\b(spring|summer|fall|autumn|winter)\b/i);
  if (season) return cap(season[1].toLowerCase());
  if (/asap|immediately|right away|as soon as/i.test(input)) return "As soon as possible";
  const rel = input.match(/\bnext (week|month|quarter)\b/i);
  if (rel) return `Next ${rel[1].toLowerCase()}`;
  return UNKNOWN;
}

function money(n: string, suffix: string | undefined): string {
  const s = (suffix ?? "").toLowerCase();
  if (s === "k" || s === "thousand") return `$${n}k`;
  if (s === "m" || s === "million") return `$${n}M`;
  return formatCurrency(Number(n.replace(/,/g, "")));
}

function extractBudget(input: string): string {
  const found: string[] = [];
  for (const m of input.matchAll(/(\$)?\s*(\d[\d,]*(?:\.\d+)?)\s*(k|m|million|thousand)?\b/gi)) {
    const hasUnit = !!m[3];
    const big = Number(m[2].replace(/,/g, "")) >= 1000;
    if (m[1] || hasUnit || (big && /budget|around|about|up to/i.test(input))) found.push(money(m[2], m[3]));
  }
  if (found.length === 0) return UNKNOWN;
  return found.slice(0, 2).join(" to ");
}

function extractContact(input: string): string {
  const email = input.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/)?.[0];
  const rawPhone = input.replace(email ?? "", " ").match(/\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/)?.[0];
  const d = rawPhone?.replace(/\D/g, "");
  const phone = d ? `${d.slice(0, 3)}-${d.slice(3, 6)}-${d.slice(6)}` : null;
  if (email && phone) return `${email} · ${phone}`;
  return email ?? phone ?? UNKNOWN;
}

const DAY_NAMES = ["sun", "mon", "tue", "wed", "thu", "fri", "sat"];

function slotMinutes(time: string): number {
  const m = time.match(/(\d+):(\d+)\s*(AM|PM)/i)!;
  return (Number(m[1]) % 12) * 60 + Number(m[2]) + (m[3].toUpperCase() === "PM" ? 720 : 0);
}

/** Parses "10am", "3:30 pm", "1 PM", "noon" into minutes after midnight. Bare hours 1-6 are read as afternoon. */
function parseMinutes(t: string): number | null {
  if (/\bnoon\b/.test(t)) return 720;
  const m = t.match(/\b(\d{1,2})(?::(\d{2}))?\s*([ap])\.?m\b/) ?? t.match(/\b(\d{1,2}):(\d{2})\b()/);
  if (!m) {
    const bare = t.match(/\bat (\d{1,2})\b/);
    if (!bare) return null;
    const h = Number(bare[1]);
    return h >= 1 && h <= 12 ? ((h % 12) + (h <= 6 ? 12 : 0)) * 60 : null;
  }
  const h = Number(m[1]);
  const min = Number(m[2] ?? 0);
  if (h > 23 || min > 59) return null;
  if (m[3] === "a") return (h % 12) * 60 + min;
  if (m[3] === "p") return (h % 12) * 60 + 720 + min;
  return h * 60 + min;
}

export type SlotMatch = { slot: Slot; exact: boolean } | { slot: null; reason: "unparsed" | "none-open" };

/** Matches an id, an offered label, or a typed day/time ("Thursday 10am", "Dec 9 at 1 pm") to a slot. */
export function matchSlot(input: string, list: Slot[] = slots, booked: string[] = []): SlotMatch {
  const t = input.trim().toLowerCase();
  const byId = list.find((s) => s.id.toLowerCase() === t);
  if (byId) return { slot: byId, exact: true };
  const byLabel = list.find((s) => t.includes(s.label.toLowerCase()));
  if (byLabel) return { slot: byLabel, exact: true };
  const mins = parseMinutes(t);
  const dayName = DAY_NAMES.findIndex((d) => new RegExp(`\\b${d}[a-z]*\\b`).test(t));
  const dateNum = t.match(/\bdec(?:ember)?\.?\s*(\d{1,2})\b/);
  const dayOk = (s: Slot) => {
    if (dateNum) return Number(s.date.slice(8)) === Number(dateNum[1]);
    if (dayName >= 0) return new Date(`${s.date}T12:00:00Z`).getUTCDay() === dayName;
    return true;
  };
  const hasDay = dayName >= 0 || !!dateNum;
  if (mins === null && !hasDay) return { slot: null, reason: "unparsed" };
  const pool = list.filter(dayOk);
  if (pool.length === 0) return { slot: null, reason: "none-open" };
  const free = (s: Slot) => !s.busy && !booked.includes(s.id);
  if (mins === null) {
    const first = pool.find(free);
    return first ? { slot: first, exact: false } : { slot: null, reason: "none-open" };
  }
  const dist = (s: Slot) => Math.abs(slotMinutes(s.time) - mins);
  const exact = pool.find((s) => dist(s) === 0);
  if (exact) return { slot: exact, exact: true };
  const near = pool.filter(free).sort((a, b) => dist(a) - dist(b) || a.date.localeCompare(b.date))[0];
  return near ? { slot: near, exact: false } : { slot: null, reason: "none-open" };
}

export interface StepOptions {
  booked?: string[];
  slots?: Slot[];
}

const SKIP_RE = /^(no|none|skip|no thanks|no thank you|not now|not sure|later|pass)\b/i;

export function step(session: CallSession, input: string, opts: StepOptions = {}): CallSession {
  if (session.done) return session;
  const text = input.trim();
  const turns = [...session.turns, { speaker: "Caller" as const, offset: offset(session.turns.length), text: text || "(no answer)" }];
  const fields = { ...session.fields };
  const ai = (msg: string) => turns.push({ speaker: "AI", offset: offset(turns.length), text: msg });
  const next = (key: StepKey, ack: string): CallSession => {
    ai(`${ack} ${QUESTIONS[key]}`);
    return { ...session, step: key, turns, fields };
  };
  const ackFor = (v: string, ok: string) => (v === UNKNOWN ? "No problem, I'll note that as unknown." : ok);

  switch (session.step) {
    case "greet": {
      const g = extractGreet(text);
      fields.name = g.name;
      fields.role = g.role;
      return next("scope", g.name !== UNKNOWN ? `Thanks, ${g.name.split(" ")[0]}.` : "Thanks for calling.");
    }
    case "scope":
      fields.scope = extractScope(text);
      return next("location", ackFor(fields.scope, `Got it: ${fields.scope}.`));
    case "location":
      fields.location = extractLocation(text);
      return next("timeline", ackFor(fields.location, `Noted: ${fields.location}.`));
    case "timeline":
      fields.timeline = extractTimeline(text);
      return next("budget", ackFor(fields.timeline, `Noted: ${fields.timeline}.`));
    case "budget":
      fields.budget = extractBudget(text);
      return next("contact", ackFor(fields.budget, `Noted: ${fields.budget}.`));
    case "contact":
      fields.contact = extractContact(text);
      return next("slots", ackFor(fields.contact, "Thanks, I have that."));
    case "slots": {
      const list = opts.slots ?? slots;
      const booked = opts.booked ?? [];
      const skipped = SKIP_RE.test(text);
      const m = skipped ? ({ slot: null, reason: "unparsed" } as SlotMatch) : matchSlot(text, list, booked);
      const slot = m.slot;
      if (!skipped && !slot) {
        const picks = availableSlots(booked, list).slice(0, 3).map((s) => s.label).join("; ");
        ai(
          m.reason === "unparsed"
            ? `I couldn't tell which time you meant. Please pick one of the open slots (for example ${picks}), or say "skip" to continue without a booking.`
            : `I have no open time that day. Please pick one of the open slots (for example ${picks}).`,
        );
        return { ...session, turns, fields };
      }
      if (slot && (slot.busy || booked.includes(slot.id))) {
        ai(`${slot.label} is not available. Please pick another time.`);
        return { ...session, turns, fields };
      }
      if (slot) {
        fields.slotId = slot.id;
        fields.booking = slot.label;
      } else {
        fields.booking = UNKNOWN;
      }
      const lead = sessionToLead({ ...session, fields }, session.leadId ?? "L-105");
      const near = m.slot && !(m as { exact?: boolean }).exact ? `The closest open time to what you asked for is ${slot!.label}. ` : "";
      ai(
        `${slot ? `${near}Booked (mock): ${slot.label}. ` : "No consultation booked (you chose to skip). "}Summary: ${lead.caller}; ${lead.scope}; ${lead.location}; start ${lead.timeline}; budget ${lead.budget}; contact ${lead.contact}. Lead ${lead.id} created (mock).`,
      );
      return { ...session, step: "done", turns, fields, done: true };
    }
    default:
      return session;
  }
}

export function sessionToLead(session: CallSession, id: string): Lead {
  const f = session.fields;
  const v = (k: string) => f[k] || UNKNOWN;
  const role = f.role && f.role !== UNKNOWN ? cap(f.role) : null;
  const name = f.name && f.name !== UNKNOWN ? f.name : null;
  const caller = name && role ? `${name} (${role})` : (name ?? role ?? UNKNOWN);
  const booked = f.booking && f.booking !== UNKNOWN ? f.booking : null;
  return {
    id,
    caller,
    scope: v("scope"),
    location: v("location"),
    timeline: v("timeline"),
    budget: v("budget"),
    contact: v("contact"),
    nextStep: booked ? `Consultation booked (mock): ${booked}` : "Consultation requested",
    source: "simulated-call",
  };
}

/** Live preview of the structured lead: unasked fields show "Pending". */
export function leadPreview(session: CallSession): Lead {
  const lead = sessionToLead(session, session.leadId ?? "L-105");
  const asked: Record<string, boolean> = {
    caller: "name" in session.fields,
    scope: "scope" in session.fields,
    location: "location" in session.fields,
    timeline: "timeline" in session.fields,
    budget: "budget" in session.fields,
    contact: "contact" in session.fields,
  };
  const out = { ...lead };
  for (const k of Object.keys(asked) as (keyof typeof asked)[]) if (!asked[k]) (out as unknown as Record<string, string>)[k] = "Pending";
  if (!session.done) out.nextStep = "In progress";
  return out;
}

export function callSummary(session: CallSession): string {
  const l = sessionToLead(session, session.leadId ?? "L-105");
  return `${l.scope} in ${l.location}`;
}
