import { Repository } from 'typeorm';
import { Table, TableStatus } from './table.entity';
import { CreateTableDto } from './dto/table.dto';
export declare class TablesService {
    private repo;
    constructor(repo: Repository<Table>);
    findAll(): Promise<Table[]>;
    findOne(id: number): Promise<Table>;
    create(dto: CreateTableDto): Promise<Table>;
    remove(id: number): Promise<Table>;
    updateStatus(id: number, status: TableStatus): Promise<Table>;
}
