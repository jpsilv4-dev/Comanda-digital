import { Controller, Get, Post, Delete, Param, Body } from '@nestjs/common';
import { TablesService } from './tables.service';
import { CreateTableDto } from './dto/table.dto';

@Controller('tables')
export class TablesController {
  constructor(private readonly service: TablesService) {}

  @Get() findAll() { return this.service.findAll(); }
  @Get(':id') findOne(@Param('id') id: string) { return this.service.findOne(+id); }
  @Post() create(@Body() dto: CreateTableDto) { return this.service.create(dto); }
  @Delete(':id') remove(@Param('id') id: string) { return this.service.remove(+id); }
}
