import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('transactions')
export class Transaction {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  employee_id: number;

  @Column()
  order_id: number;

  @Column('decimal')
  amount: number;

  @Column()
  transaction_type: string;

  @Column()
  transaction_date: Date;

  @Column()
  created_at: Date;

  @Column()
  updated_at: Date;
}