import { OnModuleInit } from '@nestjs/common';
import { Repository } from 'typeorm';
import { User } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { Table } from '../tables/table.entity';
export declare class SeedService implements OnModuleInit {
    private userRepo;
    private categoryRepo;
    private tableRepo;
    private readonly logger;
    constructor(userRepo: Repository<User>, categoryRepo: Repository<Category>, tableRepo: Repository<Table>);
    onModuleInit(): Promise<void>;
    private seedUsers;
    private seedCategories;
    private seedTables;
}
export declare class SeedModule {
}
