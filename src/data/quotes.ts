export interface SupplierQuote {
  id: "A" | "B" | "C";
  supplier: string;
  price: number;
  leadDays: number;
  notes: string;
  /** Scope items missing from the quote, with the estimated cost to add them. */
  missing: { item: string; cost: number }[];
}

import type { ProjectId } from "./types";

export const quotePackageByProject: Record<ProjectId, string> = {
  "AT-001": "Drywall package (Level 4 finish, AT-001)",
  "AT-002": "Millwork and finish carpentry package (premium, AT-002)",
  "AT-003": "Showroom flooring package (polished concrete + LVT, AT-003)",
};

export const quotesByProject: Record<ProjectId, SupplierQuote[]> = {
  "AT-001": [
    { id: "A", supplier: "Harbor Gypsum Supply", price: 18450, leadDays: 5, notes: "delivery + stocking included", missing: [] },
    { id: "B", supplier: "Eastside Building Materials", price: 16200, leadDays: 9, notes: "excludes delivery and stocking", missing: [{ item: "Delivery and stocking", cost: 1450 }] },
    { id: "C", supplier: "Metro Wallboard Co.", price: 17100, leadDays: 3, notes: "delivery + stocking included", missing: [] },
  ],
  "AT-002": [
    { id: "A", supplier: "Gowanus Millwork Co.", price: 41800, leadDays: 14, notes: "delivery + hoisting included", missing: [] },
    { id: "B", supplier: "Park Slope Lumber Supply", price: 36900, leadDays: 21, notes: "excludes delivery and hoisting", missing: [{ item: "Delivery and hoisting", cost: 2350 }] },
    { id: "C", supplier: "Kings County Woodworks", price: 39400, leadDays: 10, notes: "delivery + hoisting included", missing: [] },
  ],
  "AT-003": [
    { id: "A", supplier: "Queensboro Flooring Supply", price: 22600, leadDays: 6, notes: "delivery included", missing: [] },
    { id: "B", supplier: "Newtown Tile and Stone", price: 19800, leadDays: 12, notes: "excludes subfloor leveling", missing: [{ item: "Subfloor leveling", cost: 1900 }] },
    { id: "C", supplier: "Sunnyside Surfaces", price: 21300, leadDays: 4, notes: "delivery included", missing: [] },
  ],
};

export const QUOTE_PACKAGE = quotePackageByProject["AT-001"];
export const quotes: SupplierQuote[] = quotesByProject["AT-001"];
