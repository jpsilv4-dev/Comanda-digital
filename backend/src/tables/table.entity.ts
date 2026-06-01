import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Order } from '../orders/order.entity';

export enum TableStatus {
  AVAILABLE = 'DISPONIVEL',
  OCCUPIED = 'OCUPADA',
  WAITING_PAYMENT = 'AGUARDANDO_PAGAMENTO',
}

@Entity('tables')
export class Table {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ unique: true })
  number: number;

  @Column({ type: 'enum', enum: TableStatus, default: TableStatus.AVAILABLE })
  status: TableStatus;

  @OneToMany(() => Order, (o) => o.table)
  orders: Order[];
}
