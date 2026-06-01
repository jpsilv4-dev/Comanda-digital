import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly service;
    constructor(service: DashboardService);
    getSummary(): Promise<{
        openTables: number;
        revenueToday: number;
        tablesServedToday: number;
        topItems: any[];
        recentOrders: import("../orders/order.entity").Order[];
    }>;
}
