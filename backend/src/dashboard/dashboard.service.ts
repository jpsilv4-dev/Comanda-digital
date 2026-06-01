import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Between } from 'typeorm';
import { Order, OrderItem, OrderStatus } from '../orders/order.entity';
import { Table, TableStatus } from '../tables/table.entity';

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    @InjectRepository(OrderItem) private itemRepo: Repository<OrderItem>,
    @InjectRepository(Table) private tableRepo: Repository<Table>,
  ) {}

  async getSummary() {
    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate(), 23, 59, 59);

    const openTables = await this.tableRepo.count({
      where: [
        { status: TableStatus.OCCUPIED },
        { status: TableStatus.WAITING_PAYMENT },
      ],
    });

    const paidToday = await this.orderRepo.find({
      where: { status: OrderStatus.PAID, updatedAt: Between(startOfDay, endOfDay) },
    });

    const revenueToday = paidToday.reduce((sum, o) => sum + Number(o.total), 0);
    const tablesServedToday = paidToday.length;

    // Top 5 itens mais vendidos hoje
    const itemsToday = await this.itemRepo
      .createQueryBuilder('item')
      .innerJoin('item.order', 'order')
      .where('order.status = :status', { status: OrderStatus.PAID })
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
}
