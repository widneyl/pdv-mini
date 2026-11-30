import { BaseEntity } from "@/model/baseEntity";
import { Order } from "./order";

export interface RestaurantTable extends BaseEntity {
  restaurantRef: string;
  number: number;
}

export interface RestaurantTableResponse extends RestaurantTable {
  order: Order | undefined;
}
