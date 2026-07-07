import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('payroll')
export class Payroll {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  employee_salary_id: number;

  @Column('decimal')
  bonus: number;

  @Column('decimal')
  deductions: number;

  @Column('decimal')
  net_salary: number;

  @Column()
  payment_status: string;

  @Column({ type: 'date' })
  pay_period_start: Date;

  @Column({ type: 'date' })
  pay_period_end: Date;
}