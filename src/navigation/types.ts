export type RootStackParamList = {
  Login: undefined;
  WaiterSelect: undefined;
  Pos: undefined;
};

export type PosStackParamList = {
  Tables: undefined;
  Settings: undefined;
  TablesSettings: undefined;
  TableForm: { id?: string };
  UsersSettings: undefined;
  UserForm: { id?: string };
  MenuItems: undefined;
  MenuItemForm: { id?: string };
  Table: { id: string; number: number };
};

export type TableStackParamList = {
  TableDetail: { id: string; number: number };
  Menu: { id: string; number: number; orderId?: string };
  Confirmation: { id: string; number: number; orderId?: string };
};