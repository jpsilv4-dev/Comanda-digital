import { Table } from '../tables/table.entity';
import { User } from '../users/user.entity';
import { Product } from '../products/product.entity';
export declare enum OrderStatus {
    OPEN = "ABERTA",
    WAITING_PAYMENT = "AGUARDANDO_PAGAMENTO",
    PAID = "PAGA"
}
export declare class Order {
    id: number;
    status: OrderStatus;
    total: number;
    table: Table;
    tableId: number;
    openedBy: User;
    openedById: number;
    items: OrderItem[];
    createdAt: Date;
    updatedAt: Date;
}
export declare class OrderItem {
    id: number;
    quantity: number;
    unitPrice: number;
    productName: string;
    product: Product;
    productId: number;
    order: Order;
}
