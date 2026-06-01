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
var SeedService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.SeedModule = exports.SeedService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("@nestjs/typeorm");
const typeorm_3 = require("typeorm");
const user_entity_1 = require("../users/user.entity");
const category_entity_1 = require("../categories/category.entity");
const table_entity_1 = require("../tables/table.entity");
let SeedService = SeedService_1 = class SeedService {
    constructor(userRepo, categoryRepo, tableRepo) {
        this.userRepo = userRepo;
        this.categoryRepo = categoryRepo;
        this.tableRepo = tableRepo;
        this.logger = new common_1.Logger(SeedService_1.name);
    }
    async onModuleInit() {
        await this.seedUsers();
        await this.seedCategories();
        await this.seedTables();
    }
    async seedUsers() {
        const count = await this.userRepo.count();
        if (count > 0)
            return;
        await this.userRepo.save([
            { name: 'Administrador', role: user_entity_1.UserRole.ADMIN, isActive: true },
            { name: 'João Garçom', role: user_entity_1.UserRole.GARCOM, isActive: true },
            { name: 'Maria Caixa', role: user_entity_1.UserRole.CAIXA, isActive: true },
        ]);
        this.logger.log('✅ Usuários iniciais criados');
    }
    async seedCategories() {
        const count = await this.categoryRepo.count();
        if (count > 0)
            return;
        await this.categoryRepo.save([
            { name: 'Bebidas' },
            { name: 'Porções' },
            { name: 'Pratos' },
        ]);
        this.logger.log('✅ Categorias iniciais criadas');
    }
    async seedTables() {
        const count = await this.tableRepo.count();
        if (count > 0)
            return;
        const tables = Array.from({ length: 10 }, (_, i) => ({ number: i + 1 }));
        await this.tableRepo.save(tables);
        this.logger.log('✅ 10 mesas criadas');
    }
};
exports.SeedService = SeedService;
exports.SeedService = SeedService = SeedService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_2.InjectRepository)(user_entity_1.User)),
    __param(1, (0, typeorm_2.InjectRepository)(category_entity_1.Category)),
    __param(2, (0, typeorm_2.InjectRepository)(table_entity_1.Table)),
    __metadata("design:paramtypes", [typeorm_3.Repository,
        typeorm_3.Repository,
        typeorm_3.Repository])
], SeedService);
let SeedModule = class SeedModule {
};
exports.SeedModule = SeedModule;
exports.SeedModule = SeedModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([user_entity_1.User, category_entity_1.Category, table_entity_1.Table])],
        providers: [SeedService],
    })
], SeedModule);
//# sourceMappingURL=seed.module.js.map