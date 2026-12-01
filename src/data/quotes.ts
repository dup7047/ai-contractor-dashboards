export interface SupplierQuote {
  id: "A" | "B" | "C";
  supplier: string;
  price: number;
  leadDays: number;
  notes: string;
  /** Scope items missing from the quote, with the estimated cost to add them. */
  missing: { item: string; cost: number }[];
}

export const QUOTE_PACKAGE = "Drywall package (Level 4 finish, AT-001)";

export const quotes: SupplierQuote[] = [
  { id: "A", supplier: "Harbor Gypsum Supply", price: 18450, leadDays: 5, notes: "delivery + stocking included", missing: [] },
  { id: "B", supplier: "Eastside Building Materials", price: 16200, leadDays: 9, notes: "excludes delivery and stocking", missing: [{ item: "Delivery and stocking", cost: 1450 }] },
  { id: "C", supplier: "Metro Wallboard Co.", price: 17100, leadDays: 3, notes: "delivery + stocking included", missing: [] },
];
