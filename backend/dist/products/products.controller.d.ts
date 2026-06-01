import { ProductsService } from './products.service';
import { CreateProductDto, UpdateProductDto } from './dto/product.dto';
export declare class ProductsController {
    private readonly service;
    constructor(service: ProductsService);
    findAll(active?: string): Promise<import("./product.entity").Product[]>;
    findOne(id: string): Promise<import("./product.entity").Product>;
    create(dto: CreateProductDto): Promise<import("./product.entity").Product>;
    update(id: string, dto: UpdateProductDto): Promise<import("./product.entity").Product>;
    remove(id: string): Promise<import("./product.entity").Product>;
}
