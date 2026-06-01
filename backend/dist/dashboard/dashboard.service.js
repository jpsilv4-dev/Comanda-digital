"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const order_entity_1 = require("../orders/order.entity");
const table_entity_1 = require("../tables/table.entity");
let DashboardService = class DashboardService {
    constructor(orderRepo, itemRepo, tableRepo) {
        this.orderRepo = orderRepo;
        this.itemRepo = itemRepo;
        this.tableRepo = tableRepo;
    }
    async getSummary() {
        const now = new Date();
        const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);
        const openTables = await this.tableRepo.count({
            where: [
                { status: table_entity_1.TableStatus.OCCUPIED },
                { status: table_entity_1.TableStatus.WAITING_PAYMENT },
            ],
        });
        const paidToday = await this.orderRepo.find({
            where: { status: order_entity_1.OrderStatus.PAID, updatedAt: (0, typeorm_2.Between)(startOfDay, endOfDay) },
        });
        const revenueToday = paidToday.reduce((sum, o) => sum + Number(o.total), 0);
        const tablesServedToday = paidToday.length;
        const itemsToday = await this.itemRepo
            .createQueryBuilder('item')
            .innerJoin('item.order', 'order')
            .where('order.status = :status', { status: order_entity_1.OrderStatus.PAID })
            .andWhere('order.updatedAt BETWEEN :start AND :end', { start: startOfDay, end: endOfDay })
            .select('item.productName', 'name')
            .addSelect('SUM(item.quantity)', 'total')
            .groupBy('item.productName')
            .orderBy('total', 'DESC')
            .limit(5)
            .getRawMany();
        const recentOrders = await this.orderRepo.find({
            order: { createdAt: 'DESC' },
            take: 5,
        });
        return {
            openTables,
            revenueToday: parseFloat(revenueToday.toFixed(2)),
            tablesServedToday,
            topItems: itemsToday,
            recentOrders,
        };
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __param(1, (0, typeorm_1.InjectRepository)(order_entity_1.OrderItem)),
    __param(2, (0, typeorm_1.InjectRepository)(table_entity_1.Table)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map