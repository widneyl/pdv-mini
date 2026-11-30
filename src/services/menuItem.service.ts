import {
  CreateMenuItemInput,
  MenuItem,
  UpdateMenuItemInput,
} from "@/model/menuItem";
import { api } from "@/services/api";

export class MenuItemService {
  async list(): Promise<MenuItem[]> {
    const { data } = await api.get<MenuItem[]>("/menu-items");
    return data;
  }

  async getById(id: string): Promise<MenuItem> {
    const { data } = await api.get<MenuItem>(`/menu-items/${id}`);
    return data;
  }

  async create(input: CreateMenuItemInput): Promise<MenuItem> {
    const { data } = await api.post<MenuItem>("/menu-items", input);
    return data;
  }

  async update(id: string, input: UpdateMenuItemInput): Promise<MenuItem> {
    const { data } = await api.put<MenuItem>(`/menu-items/${id}`, input);
    return data;
  }

  async remove(id: string): Promise<void> {
    await api.delete(`/menu-items/${id}`);
  }
}

export const menuItemService = new MenuItemService();
