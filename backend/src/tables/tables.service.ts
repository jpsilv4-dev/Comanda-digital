import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Table, TableStatus } from './table.entity';
import { CreateTableDto } from './dto/table.dto';

@Injectable()
export class TablesService {
  constructor(@InjectRepository(Table) private repo: Repository<Table>) {}

  findAll() {
    return this.repo.find({ order: { number: 'ASC' } });
  }

  async findOne(id: number) {
    const table = await this.repo.findOne({ where: { id } });
    if (!table) throw new NotFoundException('Mesa não encontrada');
    return table;
  }

  create(dto: CreateTableDto) {
    return this.repo.save(this.repo.create(dto));
  }

  async remove(id: number) {
    const table = await this.findOne(id);
    if (table.status !== TableStatus.AVAILABLE) {
      throw new BadRequestException('Não é possível remover uma mesa ocupada');
    }
    return this.repo.remove(table);
  }

  async updateStatus(id: number, status: TableStatus) {
    const table = await this.findOne(id);
    table.status = status;
    return this.repo.save(table);
  }
}
