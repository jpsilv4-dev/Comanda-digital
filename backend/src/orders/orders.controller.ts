import { Controller, Get, Post, Delete, Param, Body } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OpenOrderDto, AddItemDto } from './dto/order.dto';

@Controller('orders')
export class OrdersController {
  constructor(private readonly service: OrdersService) {}

  @Get()
  findAll() { return this.service.findAll(); }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.service.findOne(+id); }

  @Get('table/:tableId/active')
  findActiveByTable(@Param('tableId') tableId: string) {
    return this.service.findActiveByTable(+tableId);
  }

  @Post()
  openOrder(@Body() dto: OpenOrderDto) { return this.service.openOrder(dto); }

  @Post(':id/items')
  addItem(@Param('id') id: string, @Body() dto: AddItemDto) {
    return this.service.addItem(+id, dto);
  }

  @Delete(':id/items/:itemId')
  removeItem(@Param('id') id: string, @Param('itemId') itemId: string) {
    return this.service.removeItem(+id, +itemId);
  }

  @Post(':id/request-payment')
  requestPayment(@Param('id') id: string) { return this.service.requestPayment(+id); }

  @Post(':id/confirm-payment')
  confirmPayment(@Param('id') id: string) { return this.service.confirmPayment(+id); }
}
