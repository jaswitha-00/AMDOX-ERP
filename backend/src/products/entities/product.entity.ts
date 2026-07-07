import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  product_name: string;

  @Column('decimal')
  price: number;

  @Column()
  supplier_id: number;

  @Column()
  category: string;

  @Column()
  created_at: Date;

  @Column()
  updated_at: Date;
}