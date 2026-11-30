import { BaseEntity } from "@/model/baseEntity";

export interface MenuItem extends BaseEntity {
  restaurantRef?: string;
  title: string;
  price: number;
}

export interface CreateMenuItemInput {
  title: string;
  price: number;
}

export type UpdateMenuItemInput = Partial<CreateMenuItemInput>;
