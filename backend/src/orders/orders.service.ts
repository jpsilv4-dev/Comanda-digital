import {
  Injectable, NotFoundException, BadRequestException
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderItem, OrderStatus } from './order.entity';
import { Table, TableStatus } from '../tables/table.entity';
import { Product } from '../products/product.entity';
import { OpenOrderDto, AddItemDto } from './dto/order.dto';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order) private orderRepo: Repository<Order>,
    @InjectRepository(OrderItem) private itemRepo: Repository<OrderItem>,
    @InjectRepository(Table) private tableRepo: Repository<Table>,
    @InjectRepository(Product) private productRepo: Repository<Product>,
  ) {}

  findAll() {
    return this.orderRepo.find({ order: { createdAt: 'DESC' } });
  }

  async findOne(id: number) {
    const order = await this.orderRepo.findOne({ where: { id } });
    if (!order) throw new NotFoundException('Comanda não encontrada');
    return order;
  }

  async findActiveByTable(tableId: number) {
    return this.orderRepo.findOne({
      where: [
        { tableId, status: OrderStatus.OPEN },
        { tableId, status: OrderStatus.WAITING_PAYMENT },
      ],
      order: { createdAt: 'DESC' },
    });
  }

  async openOrder(dto: OpenOrderDto) {
    const table = await this.tableRepo.findOne({ where: { id: dto.tableId } });
    if (!table) throw new NotFoundException('Mesa não encontrada');
    if (table.status !== TableStatus.AVAILABLE) {
      throw new BadRequestException('Mesa já está ocupada');
    }

    const order = this.orderRepo.create({
      tableId: dto.tableId,
      openedById: dto.openedById,
      status: OrderStatus.OPEN,
      total: 0,
    });
    await this.orderRepo.save(order);

    table.status = TableStatus.OCCUPIED;
    await this.tableRepo.save(table);

    return order;
  }

  async addItem(orderId: number, dto: AddItemDto) {
    const order = await this.findOne(orderId);
    if (order.status !== OrderStatus.OPEN) {
      throw new BadRequestException('Só é possível adicionar itens em comandas abertas');
    }

    const product = await this.productRepo.findOne({ where: { id: dto.productId } });
    if (!product) throw new NotFoundException('Produto não encontrado');
    if (!product.isActive) throw new BadRequestException('Produto inativo');

    const item = this.itemRepo.create({
      order,
      productId: product.id,
      productName: product.name,
      quantity: dto.quantity,
      unitPrice: product.price,
    });
    await this.itemRepo.save(item);

    await this.recalculateTotal(orderId);
    return this.findOne(orderId);
  }

  async removeItem(orderId: number, itemId: number) {
    const order = await this.findOne(orderId);
    if (order.status !== OrderStatus.OPEN) {
      throw new BadRequestException('Só é possível remover itens de comandas abertas');
    }

    const item = await this.itemRepo.findOne({ where: { id: itemId } });
    if (!item) throw new NotFoundException('Item não encontrado');

    await this.itemRepo.remove(item);
    await this.recalculateTotal(orderId);
    return this.findOne(orderId);
  }

  async requestPayment(orderId: number) {
    const order = await this.findOne(orderId);
    if (order.status !== OrderStatus.OPEN) {
      throw new BadRequestException('Comanda precisa estar aberta para solicitar fechamento');
    }
    if (order.items.length === 0) {
      throw new BadRequestException('Comanda sem itens não pode ser fechada');
    }

    order.status = OrderStatus.WAITING_PAYMENT;
    await this.orderRepo.save(order);

    const table = await this.tableRepo.findOne({ where: { id: order.tableId } });
    table.status = TableStatus.WAITING_PAYMENT;
    await this.tableRepo.save(table);

    return order;
  }

  async confirmPayment(orderId: number) {
    const order = await this.findOne(orderId);
    if (order.status !== OrderStatus.WAITING_PAYMENT) {
      throw new BadRequestException('Comanda não está aguardando pagamento');
    }

    order.status = OrderStatus.PAID;
    await this.orderRepo.save(order);

    const table = await this.tableRepo.findOne({ where: { id: order.tableId } });
    table.status = TableStatus.AVAILABLE;
    await this.tableRepo.save(table);

    return order;
  }

  private async recalculateTotal(orderId: number) {
    const items = await this.itemRepo.find({ where: { order: { id: orderId } } });
    const total = items.reduce((sum, i) => sum + Number(i.unitPrice) * Number(i.quantity), 0);
    await this.orderRepo.update(orderId, { total: parseFloat(total.toFixed(2)) });
  }
}
