import { Module, OnModuleInit, Logger, Injectable } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User, UserRole } from '../users/user.entity';
import { Category } from '../categories/category.entity';
import { Table } from '../tables/table.entity';

@Injectable()
export class SeedService implements OnModuleInit {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(User) private userRepo: Repository<User>,
    @InjectRepository(Category) private categoryRepo: Repository<Category>,
    @InjectRepository(Table) private tableRepo: Repository<Table>,
  ) { }

  async onModuleInit() {
    await this.seedUsers();
    await this.seedCategories();
    await this.seedTables();
  }

  private async seedUsers() {
    const count = await this.userRepo.count();
    if (count > 0) return;
    await this.userRepo.save([
      { name: 'Administrador', role: UserRole.ADMIN, isActive: true },
      { name: 'João Garçom', role: UserRole.GARCOM, isActive: true },
      { name: 'Maria Caixa', role: UserRole.CAIXA, isActive: true },
    ]);
    this.logger.log('✅ Usuários iniciais criados');
  }

  private async seedCategories() {
    const count = await this.categoryRepo.count();
    if (count > 0) return;
    await this.categoryRepo.save([
      { name: 'Bebidas' },
      { name: 'Porções' },
      { name: 'Pratos' },
    ]);
    this.logger.log('✅ Categorias iniciais criadas');
  }

  private async seedTables() {
    const count = await this.tableRepo.count();
    if (count > 0) return;
    const tables = Array.from({ length: 10 }, (_, i) => ({ number: i + 1 }));
    await this.tableRepo.save(tables);
    this.logger.log('✅ 10 mesas criadas');
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([User, Category, Table])],
  providers: [SeedService],
})
export class SeedModule { }