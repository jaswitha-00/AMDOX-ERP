import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Payroll } from './entities/payroll.entity';

@Injectable()
export class PayrollService {
  constructor(
    @InjectRepository(Payroll)
    private readonly payrollRepository: Repository<Payroll>,
  ) {}

  create(data: Partial<Payroll>) {
    return this.payrollRepository.save(data);
  }

  findAll() {
    return this.payrollRepository.find();
  }

  findOne(id: number) {
    return this.payrollRepository.findOneBy({ id });
  }

  async update(id: number, data: Partial<Payroll>) {
    await this.payrollRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: number) {
    return this.payrollRepository.delete(id);
  }
}