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
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const order_entity_1 = require("./order.entity");
const table_entity_1 = require("../tables/table.entity");
const product_entity_1 = require("../products/product.entity");
let OrdersService = class OrdersService {
    constructor(orderRepo, itemRepo, tableRepo, productRepo) {
        this.orderRepo = orderRepo;
        this.itemRepo = itemRepo;
        this.tableRepo = tableRepo;
        this.productRepo = productRepo;
    }
    findAll() {
        return this.orderRepo.find({ order: { createdAt: 'DESC' } });
    }
    async findOne(id) {
        const order = await this.orderRepo.findOne({ where: { id } });
        if (!order)
            throw new common_1.NotFoundException('Comanda não encontrada');
        return order;
    }
    async findActiveByTable(tableId) {
        return this.orderRepo.findOne({
            where: [
                { tableId, status: order_entity_1.OrderStatus.OPEN },
                { tableId, status: order_entity_1.OrderStatus.WAITING_PAYMENT },
            ],
            order: { createdAt: 'DESC' },
        });
    }
    async openOrder(dto) {
        const table = await this.tableRepo.findOne({ where: { id: dto.tableId } });
        if (!table)
            throw new common_1.NotFoundException('Mesa não encontrada');
        if (table.status !== table_entity_1.TableStatus.AVAILABLE) {
            throw new common_1.BadRequestException('Mesa já está ocupada');
        }
        const order = this.orderRepo.create({
            tableId: dto.tableId,
            openedById: dto.openedById,
            status: order_entity_1.OrderStatus.OPEN,
            total: 0,
        });
        await this.orderRepo.save(order);
        table.status = table_entity_1.TableStatus.OCCUPIED;
        await this.tableRepo.save(table);
        return order;
    }
    async addItem(orderId, dto) {
        const order = await this.findOne(orderId);
        if (order.status !== order_entity_1.OrderStatus.OPEN) {
            throw new common_1.BadRequestException('Só é possível adicionar itens em comandas abertas');
        }
        const product = await this.productRepo.findOne({ where: { id: dto.productId } });
        if (!product)
            throw new common_1.NotFoundException('Produto não encontrado');
        if (!product.isActive)
            throw new common_1.BadRequestException('Produto inativo');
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
    async removeItem(orderId, itemId) {
        const order = await this.findOne(orderId);
        if (order.status !== order_entity_1.OrderStatus.OPEN) {
            throw new common_1.BadRequestException('Só é possível remover itens de comandas abertas');
        }
        const item = await this.itemRepo.findOne({ where: { id: itemId } });
        if (!item)
            throw new common_1.NotFoundException('Item não encontrado');
        await this.itemRepo.remove(item);
        await this.recalculateTotal(orderId);
        return this.findOne(orderId);
    }
    async requestPayment(orderId) {
        const order = await this.findOne(orderId);
        if (order.status !== order_entity_1.OrderStatus.OPEN) {
            throw new common_1.BadRequestException('Comanda precisa estar aberta para solicitar fechamento');
        }
        if (order.items.length === 0) {
            throw new common_1.BadRequestException('Comanda sem itens não pode ser fechada');
        }
        order.status = order_entity_1.OrderStatus.WAITING_PAYMENT;
        await this.orderRepo.save(order);
        const table = await this.tableRepo.findOne({ where: { id: order.tableId } });
        table.status = table_entity_1.TableStatus.WAITING_PAYMENT;
        await this.tableRepo.save(table);
        return order;
    }
    async confirmPayment(orderId) {
        const order = await this.findOne(orderId);
        if (order.status !== order_entity_1.OrderStatus.WAITING_PAYMENT) {
            throw new common_1.BadRequestException('Comanda não está aguardando pagamento');
        }
        order.status = order_entity_1.OrderStatus.PAID;
        await this.orderRepo.save(order);
        const table = await this.tableRepo.findOne({ where: { id: order.tableId } });
        table.status = table_entity_1.TableStatus.AVAILABLE;
        await this.tableRepo.save(table);
        return order;
    }
    async recalculateTotal(orderId) {
        const items = await this.itemRepo.find({ where: { order: { id: orderId } } });
        const total = items.reduce((sum, i) => sum + Number(i.unitPrice) * Number(i.quantity), 0);
        await this.orderRepo.update(orderId, { total: parseFloat(total.toFixed(2)) });
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(order_entity_1.Order)),
    __param(1, (0, typeorm_1.InjectRepository)(order_entity_1.OrderItem)),
    __param(2, (0, typeorm_1.InjectRepository)(table_entity_1.Table)),
    __param(3, (0, typeorm_1.InjectRepository)(product_entity_1.Product)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], OrdersService);
//# sourceMappingURL=orders.service.js.map