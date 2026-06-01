import { Order } from '../orders/order.entity';
export declare enum TableStatus {
    AVAILABLE = "DISPONIVEL",
    OCCUPIED = "OCUPADA",
    WAITING_PAYMENT = "AGUARDANDO_PAGAMENTO"
}
export declare class Table {
    id: number;
    number: number;
    status: TableStatus;
    orders: Order[];
}
