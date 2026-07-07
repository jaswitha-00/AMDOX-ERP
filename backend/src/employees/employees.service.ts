import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Employee } from './entities/employee.entity';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee)
    private readonly employeeRepository: Repository<Employee>,
  ) {}

  create(data: Partial<Employee>) {
    return this.employeeRepository.save(data);
  }

  findAll() {
    return this.employeeRepository.find();
  }

  findOne(id: number) {
    return this.employeeRepository.findOneBy({ id });
  }

  async update(id: number, data: Partial<Employee>) {
    await this.employeeRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: number) {
    return this.employeeRepository.delete(id);
  }
}