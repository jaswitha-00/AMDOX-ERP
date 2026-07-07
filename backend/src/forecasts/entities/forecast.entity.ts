import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('forecasts')
export class Forecast {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  product_id: number;

  @Column({ type: 'timestamp' })
  generated_at: Date;

  @Column()
  predicted_demand: number;

  @Column('decimal')
  confidence_score: number;

  @Column()
  model_used: string;
}