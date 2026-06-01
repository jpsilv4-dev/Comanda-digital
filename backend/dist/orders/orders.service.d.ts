import { Repository } from 'typeorm';
import { Order, OrderItem } from './order.entity';
import { Table } from '../tables/table.entity';
import { Product } from '../products/product.entity';
import { OpenOrderDto, AddItemDto } from './dto/order.dto';
export declare class OrdersService {
    private orderRepo;
    private itemRepo;
    private tableRepo;
    private productRepo;
    constructor(orderRepo: Repository<Order>, itemRepo: Repository<OrderItem>, tableRepo: Repository<Table>, productRepo: Repository<Product>);
    findAll(): Promise<Order[]>;
    findOne(id: number): Promise<Order>;
    findActiveByTable(tableId: number): Promise<Order>;
    openOrder(dto: OpenOrderDto): Promise<Order>;
    addItem(orderId: number, dto: AddItemDto): Promise<Order>;
    removeItem(orderId: number, itemId: number): Promise<Order>;
    requestPayment(orderId: number): Promise<Order>;
    confirmPayment(orderId: number): Promise<Order>;
    private recalculateTotal;
}
