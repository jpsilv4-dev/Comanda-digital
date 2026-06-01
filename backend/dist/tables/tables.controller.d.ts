import { TablesService } from './tables.service';
import { CreateTableDto } from './dto/table.dto';
export declare class TablesController {
    private readonly service;
    constructor(service: TablesService);
    findAll(): Promise<import("./table.entity").Table[]>;
    findOne(id: string): Promise<import("./table.entity").Table>;
    create(dto: CreateTableDto): Promise<import("./table.entity").Table>;
    remove(id: string): Promise<import("./table.entity").Table>;
}
