import { IsNumber, IsPositive, IsOptional } from 'class-validator';

export class OpenOrderDto {
  @IsNumber()
  tableId: number;

  @IsNumber()
  @IsOptional()
  openedById?: number;
}

export class AddItemDto {
  @IsNumber()
  productId: number;

  @IsNumber()
  @IsPositive()
  quantity: number;
}
