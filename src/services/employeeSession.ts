let activeEmployeeId: string | null = null;

export function setActiveEmployeeId(id: string | null) {
  activeEmployeeId = id;
}

export function getActiveEmployeeId(): string | null {
  return activeEmployeeId;
}
