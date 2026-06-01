import { Repository } from 'typeorm';
import { Order, OrderItem } from '../orders/order.entity';
import { Table } from '../tables/table.entity';
export declare class DashboardService {
    private orderRepo;
    private itemRepo;
    private tableRepo;
    constructor(orderRepo: Repository<Order>, itemRepo: Repository<OrderItem>, tableRepo: Repository<Table>);
    getSummary(): Promise<{
        openTables: number;
        revenueToday: number;
        tablesServedToday: number;
        topItems: any[];
        recentOrders: Order[];
    }>;
}
