import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('inventory')
export class Inventory {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  product_id: number;

  @Column()
  stock_quantity: number;

  @Column()
  warehouse_location: string;

  @Column()
  low_stock_threshold: number;

  @Column()
  created_at: Date;

  @Column()
  updated_at: Date;
}