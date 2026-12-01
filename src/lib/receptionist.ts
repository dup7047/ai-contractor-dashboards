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

export function availableSlots(booked: string[] = []): Slot[] {
  return slots.filter((s) => !s.busy && !booked.includes(s.id));
}

export function stepOptions(session: CallSession, booked: string[] = []): string[] {
  if (session.done) return [];
  if (session.step === "slots") return availableSlots(booked).map((s) => s.label);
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
  const intro = t.match(/(?:i'?m|i am|this is|my name is)\s+([A-Z][a-z'.-]+(?: [A-Z][a-z'.-]+)?)/);
  if (intro) name = intro[1];
  else if (NAME_RE.test(parts[0])) name = parts[0];
  const roleText = parts.slice(name !== UNKNOWN && parts[0] === name ? 1 : 0).join(" ").replace(/^(?:i'?m |i am |a |an |the |as )+/i, "");
  const roleMatch = roleText.match(new RegExp(`([a-z]+ )*(${ROLE_RE.source})( of [a-z ]+)?`, "i"));
  if (roleMatch && roleText.split(/\s+/).length <= 6) role = roleText.trim();
  else if (ROLE_RE.test(t) && t.split(/\s+/).length <= 6) role = t.replace(/^(?:i'?m |i am |a |an |the )+/i, "");
  return { name, role: role === UNKNOWN ? role : role.toLowerCase() };
}

const TYPES = ["office", "retail", "restaurant", "clinic", "showroom", "warehouse", "kitchen", "bathroom", "apartment", "hotel", "lobby", "school", "store", "townhouse", "brownstone", "loft"];

function extractScope(input: string): string {
  const sq = input.match(/([\d,]{3,7})\s*(?:sq\.?\s*ft\.?|square\s*feet|square\s*foot|sf|sqft)/i);
  const type = TYPES.find((t) => new RegExp(`\\b${t}\\b`, "i").test(input));
  if (sq) return `${Number(sq[1].replace(/,/g, "")).toLocaleString("en-US")} sq. ft.${type ? ` ${type}` : ""}`;
  if (type) return `${cap(type)} ${/renovat/i.test(input) ? "renovation" : "project"}`;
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
  const email = input.match(/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/);
  if (email) return email[0];
  const phone = input.match(/\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/);
  return phone ? phone[0].trim() : UNKNOWN;
}

function matchSlot(input: string): Slot | null {
  const t = input.trim().toLowerCase();
  const byId = slots.find((s) => s.id.toLowerCase() === t);
  if (byId) return byId;
  const byLabel = slots.find((s) => t.includes(s.label.toLowerCase()) || s.label.toLowerCase() === t);
  if (byLabel) return byLabel;
  return (
    slots.find((s) => {
      const day = s.label.split(" · ")[0].toLowerCase();
      return t.includes(day.split(", ")[1]) && t.includes(s.time.toLowerCase().replace(" ", "")) ;
    }) ?? null
  );
}

export interface StepOptions {
  booked?: string[];
}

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
      const slot = matchSlot(text);
      if (slot && (slot.busy || (opts.booked ?? []).includes(slot.id))) {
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
      ai(
        `${slot ? `Booked (mock): ${slot.label}. ` : "No time selected. "}Summary: ${lead.caller}; ${lead.scope}; ${lead.location}; start ${lead.timeline}; budget ${lead.budget}; contact ${lead.contact}. Lead ${lead.id} created (mock).`,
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
