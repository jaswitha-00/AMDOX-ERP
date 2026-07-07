import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  employee_id: number;

  @Column()
  product_id: number;

  @Column()
  quantity: number;

  @Column('decimal')
  unit_price: number;

  @Column('decimal')
  total_amount: number;

  @Column()
  order_date: Date;

  @Column()
  status: string;

  @Column()
  created_at: Date;

  @Column()
  updated_at: Date;
}