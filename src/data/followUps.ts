import type { FollowUp, ProjectId } from "./types";

const at001: FollowUp[] = [
  { id: "FU-1", title: "Reply to L-104 consultation request", message: "Hello, thank you for contacting Atlas Construction about your 5,000 sq. ft. Manhattan office project. We would like to schedule a site consultation. (Draft)", status: "draft" },
  { id: "FU-2", title: "Confirm retainage question for Harborview", message: "Hello, following up on the Harborview agreement: please confirm the retainage release schedule. (Draft)", status: "draft" },
  { id: "FU-3", title: "Send thank-you to Brooklyn brownstone prospect", message: "Hello, thank you for visiting our Park Slope project. We will send the estimate by Friday. (Draft)", status: "draft" },
];

const at002: FollowUp[] = [
  { id: "FU-1", title: "AT-002: Confirm Quintero kitchen site visit", message: "Hello Ms. Quintero, your site consultation for the Park Slope parlor-floor kitchen is booked for Tue, Dec 8 at 11:30 AM (mock). (Draft)", status: "draft" },
  { id: "FU-2", title: "AT-002: Ask landmarks consultant for facade photos", message: "Hello, please send the facade photographs needed for the Larkspur brownstone permit file. (Draft)", status: "draft" },
];

const at003: FollowUp[] = [
  { id: "FU-1", title: "AT-003: Send showroom wing estimate to Nandakumar", message: "Hello Ms. Nandakumar, we will send the EV showroom wing estimate after your Mon, Dec 7 consultation (mock). (Draft)", status: "draft" },
  { id: "FU-2", title: "AT-003: Confirm epoxy cure window with Okafor", message: "Hello Mr. Okafor, please confirm the service-bay closure window for epoxy flooring. (Draft)", status: "draft" },
  { id: "FU-3", title: "AT-003: Reply to L-305 consultation request", message: "Hello, thank you for contacting Atlas Construction about parking-level restriping and lighting. We would like to schedule a consultation. (Draft)", status: "draft" },
  { id: "FU-4", title: "AT-003: Chase Skyline Motors punch-list sign-off", message: "Hello, please confirm the Skyline Motors punch-list sign-off date. (Draft)", status: "draft" },
];

export const followUps: FollowUp[] = at001;
export const followUpsByProject: Record<ProjectId, FollowUp[]> = { "AT-001": at001, "AT-002": at002, "AT-003": at003 };
