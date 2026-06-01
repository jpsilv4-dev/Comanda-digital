import { OrdersService } from './orders.service';
import { OpenOrderDto, AddItemDto } from './dto/order.dto';
export declare class OrdersController {
    private readonly service;
    constructor(service: OrdersService);
    findAll(): Promise<import("./order.entity").Order[]>;
    findOne(id: string): Promise<import("./order.entity").Order>;
    findActiveByTable(tableId: string): Promise<import("./order.entity").Order>;
    openOrder(dto: OpenOrderDto): Promise<import("./order.entity").Order>;
    addItem(id: string, dto: AddItemDto): Promise<import("./order.entity").Order>;
    removeItem(id: string, itemId: string): Promise<import("./order.entity").Order>;
    requestPayment(id: string): Promise<import("./order.entity").Order>;
    confirmPayment(id: string): Promise<import("./order.entity").Order>;
}
