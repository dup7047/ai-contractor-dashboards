import { seedState } from "./seeds";
import type { AssistantState, DemoState, DocRiskStatus, DocsState, EstimateState, GlobalState, PmState, ProjectId } from "./types";

export type Action =
  | { type: "RESET" }
  | { type: "HYDRATE"; state: DemoState }
  | { type: "SET_ACTIVE_PROJECT"; id: ProjectId }
  | { type: "BD_PATCH"; patch: Partial<GlobalState["bd"]> }
  | { type: "BD_DECIDE"; oppId: string; decision: "approved" | "rejected" }
  | { type: "DOCS_PATCH"; patch: Partial<DocsState> }
  | { type: "DOCS_RISK_STATUS"; projectId: ProjectId; riskId: string; status: DocRiskStatus }
  | { type: "ASSISTANT_PATCH"; patch: Partial<AssistantState> }
  | { type: "EST_PATCH"; projectId: ProjectId; patch: Partial<EstimateState> }
  | { type: "PM_PATCH"; projectId: ProjectId; patch: Partial<PmState> };

export function reducer(state: DemoState, action: Action): DemoState {
  switch (action.type) {
    case "RESET":
      return seedState();
    case "HYDRATE":
      return action.state;
    case "SET_ACTIVE_PROJECT":
      return { ...state, activeProjectId: action.id };
    case "BD_PATCH":
      return { ...state, global: { ...state.global, bd: { ...state.global.bd, ...action.patch } } };
    case "BD_DECIDE":
      return {
        ...state,
        global: {
          ...state.global,
          bd: { ...state.global.bd, decisions: { ...state.global.bd.decisions, [action.oppId]: action.decision } },
        },
      };
    case "DOCS_PATCH": {
      const p = state.projects[state.activeProjectId];
      return {
        ...state,
        projects: { ...state.projects, [state.activeProjectId]: { ...p, docs: { ...p.docs, ...action.patch } } },
      };
    }
    case "DOCS_RISK_STATUS": {
      const p = state.projects[action.projectId];
      return {
        ...state,
        projects: {
          ...state.projects,
          [action.projectId]: {
            ...p,
            docs: { ...p.docs, riskStatus: { ...p.docs.riskStatus, [action.riskId]: action.status } },
          },
        },
      };
    }
    case "ASSISTANT_PATCH": {
      const p = state.projects[state.activeProjectId];
      return {
        ...state,
        projects: { ...state.projects, [state.activeProjectId]: { ...p, assistant: { ...p.assistant, ...action.patch } } },
      };
    }
    case "EST_PATCH": {
      const p = state.projects[action.projectId];
      return {
        ...state,
        projects: { ...state.projects, [action.projectId]: { ...p, estimate: { ...p.estimate, ...action.patch } } },
      };
    }
    case "PM_PATCH": {
      const p = state.projects[action.projectId];
      return {
        ...state,
        projects: { ...state.projects, [action.projectId]: { ...p, pm: { ...p.pm, ...action.patch } } },
      };
    }
    default:
      return state;
  }
}
