import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order, OrderItem } from '../orders/order.entity';
import { Table } from '../tables/table.entity';
import { DashboardService } from './dashboard.service';
import { DashboardController } from './dashboard.controller';

@Module({
  imports: [TypeOrmModule.forFeature([Order, OrderItem, Table])],
  providers: [DashboardService],
  controllers: [DashboardController],
})
export class DashboardModule {}
