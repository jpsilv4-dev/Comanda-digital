import { Category } from '../categories/category.entity';
export declare class Product {
    id: number;
    name: string;
    price: number;
    isActive: boolean;
    category: Category;
    categoryId: number;
    createdAt: Date;
}
