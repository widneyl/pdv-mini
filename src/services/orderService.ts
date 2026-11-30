import { CreateOrderDto, Order, OrderItemSnapshot } from "@/model/order";
import { api } from "@/services/api";

export interface TransferOrderItemsInput {
  sourceOrderId: string;
  destinationTableId: string;
  itemIds: string[];
}

export interface TransferOrderItemsResult {
  source: Order | null;
  destination: Order;
}

export class OrderService {
  async getById(id: string): Promise<Order> {
    const { data } = await api.get<Order>(`/orders/${id}`);
    return data;
  }

  async create(input: CreateOrderDto): Promise<Order> {
    const { data } = await api.post<Order>("/orders", input);
    return data;
  }

  async requestBill(id: string): Promise<Order> {
    const { data } = await api.put<Order>(`/orders/request-bill/${id}`);
    return data;
  }

  async finish(id: string): Promise<Order> {
    const { data } = await api.put<Order>(`/orders/finish/${id}`);
    return data;
  }

  async reopen(id: string): Promise<Order> {
    const { data } = await api.put<Order>(`/orders/reopen/${id}`);
    return data;
  }

  async history(): Promise<Order[]> {
    const { data } = await api.get<Order[]>("/orders/history");
    return data;
  }

  async transferItems(
    input: TransferOrderItemsInput,
  ): Promise<TransferOrderItemsResult> {
    const { data } = await api.post<TransferOrderItemsResult>(
      "/orders/transfer",
      input,
    );
    return data;
  }

  async addOrderItem(
    id: string,
    input: { orderItemSnapshot: OrderItemSnapshot[] },
  ): Promise<Order> {
    const { data } = await api.put<Order>(`/orders/add-items/${id}`, input);
    return data;
  }

  async removeOrderItem(
    id: string,
    input: { orderItemSnapshot: OrderItemSnapshot[] },
  ): Promise<Order> {
    const { data } = await api.put<Order>(`/orders/remove-items/${id}`, input);
    return data;
  }
}

export const orderService = new OrderService();
