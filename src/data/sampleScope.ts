const at1 = `SCOPE OF WORK (fictional sample)
Owner: Harborview Office Partners (fictional)
Project: Interior renovation of approximately 5,000 sq. ft. of office space on floors 2-3 in Midtown Manhattan.
Work includes demolition of existing partitions, new framing and drywall, electrical and lighting upgrades, plumbing for a new pantry, HVAC ductwork modifications, flooring and standard-grade finishes throughout.
Finish level: Standard commercial finishes.
Schedule: Work to be performed during off-hours where required by building management.`;

const at2 = `SCOPE OF WORK (fictional sample)
Owner: Larkspur Family Trust (fictional)
Project: Renovation of a four-story brownstone of approximately 4,200 sq. ft. in Park Slope, Brooklyn.
Work includes structural framing, window and door openings, rough plumbing, electrical rough-in, insulation, drywall, custom millwork and premium finishes throughout.
Finish level: Premium finishes.
Schedule: Work to follow the landmark-district permit conditions.`;

const at3 = `SCOPE OF WORK (fictional sample)
Owner: Skyline Motors (fictional)
Project: Refresh of an approximately 3,000 sq. ft. showroom in Long Island City, Queens.
Work includes ceiling grid, electrical and lighting updates, paint, polished concrete and LVT flooring, display fixtures and signage.
Finish level: Standard finishes.
Schedule: Showroom reopening fixed for January 15.`;

export const sampleScope = at1;
export const sampleScopes: Record<"AT-001" | "AT-002" | "AT-003", string> = { "AT-001": at1, "AT-002": at2, "AT-003": at3 };
