import { CategoriesService } from './categories.service';
import { CreateCategoryDto } from './dto/category.dto';
export declare class CategoriesController {
    private readonly service;
    constructor(service: CategoriesService);
    findAll(): Promise<import("./category.entity").Category[]>;
    findOne(id: string): Promise<import("./category.entity").Category>;
    create(dto: CreateCategoryDto): Promise<import("./category.entity").Category>;
    update(id: string, dto: CreateCategoryDto): Promise<import("./category.entity").Category>;
    remove(id: string): Promise<import("./category.entity").Category>;
}
