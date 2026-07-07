import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('attendance')
export class Attendance {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  employee_id: number;

  @Column({ type: 'date' })
  date: Date;

  @Column({ type: 'time' })
  check_in: string;

  @Column({ type: 'time' })
  check_out: string;

  @Column()
  status: string;
}