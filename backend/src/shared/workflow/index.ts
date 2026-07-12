export type TransitionMap = Record<string, Record<string, string>>;

export function nextState(
  transitions: TransitionMap,
  from: string,
  action: string,
): string {
  const to = transitions[from]?.[action];
  if (!to) throw new Error(`Invalid transition: ${from} + ${action}`);
  return to;
}

export const maintenanceTransitions: TransitionMap = {
  PENDING: { approve: "APPROVED", reject: "REJECTED", resolve: "RESOLVED" },
  APPROVED: {
    assignTechnician: "TECHNICIAN_ASSIGNED",
    start: "IN_PROGRESS",
    resolve: "RESOLVED",
  },
  TECHNICIAN_ASSIGNED: { start: "IN_PROGRESS", resolve: "RESOLVED" },
  IN_PROGRESS: { resolve: "RESOLVED" },
};

export const transferTransitions: TransitionMap = {
  REQUESTED: { approve: "APPROVED", reject: "REJECTED" },
  APPROVED: { complete: "COMPLETED" },
};
