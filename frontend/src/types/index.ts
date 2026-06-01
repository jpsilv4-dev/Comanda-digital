export type UserRole = 'ADMIN' | 'GARCOM' | 'CAIXA';
export type TableStatus = 'DISPONIVEL' | 'OCUPADA' | 'AGUARDANDO_PAGAMENTO';
export type OrderStatus = 'ABERTA' | 'AGUARDANDO_PAGAMENTO' | 'PAGA';

export interface User {
  id: number;
  name: string;
  role: UserRole;
  isActive: boolean;
}

export interface Category {
  id: number;
  name: string;
}

export interface Product {
  id: number;
  name: string;
  price: number;
  isActive: boolean;
  category: Category;
  categoryId: number;
}

export interface Table {
  id: number;
  number: number;
  status: TableStatus;
}

export interface OrderItem {
  id: number;
  productId: number;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: number;
  status: OrderStatus;
  total: number;
  tableId: number;
  table: Table;
  openedBy?: User;
  items: OrderItem[];
  createdAt: string;
  updatedAt: string;
}

export interface DashboardSummary {
  openTables: number;
  revenueToday: number;
  tablesServedToday: number;
  topItems: { name: string; total: string }[];
  recentOrders: Order[];
}
