import { Order, OrderStatus } from "@/model/order";

export type TableState = "free" | "occupied" | "closed";

export function getTableState(order?: Order | null): TableState {
  if (!order || order.status === OrderStatus.FINISHED) {
    return "free";
  }

  if ((order.orderItemSnapshot ?? []).length === 0) {
    return "free";
  }

  return order.status === OrderStatus.CLOSED ? "closed" : "occupied";
}

export const TABLE_STATE_LABEL: Record<TableState, string> = {
  free: "Livre",
  occupied: "Ocupada",
  closed: "Fechada",
};

export const TABLE_STATE_BG = {
  free: "$gray1",
  occupied: "$green9",
  closed: "$red9",
} as const;

export const TABLE_STATE_TEXT = {
  free: "$color",
  occupied: "white",
  closed: "white",
} as const;
