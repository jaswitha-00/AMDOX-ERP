import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Supplier } from './entities/supplier.entity';

@Injectable()
export class SuppliersService {
  constructor(
    @InjectRepository(Supplier)
    private readonly supplierRepository: Repository<Supplier>,
  ) {}

  create(data: Partial<Supplier>) {
    return this.supplierRepository.save(data);
  }

  findAll() {
    return this.supplierRepository.find();
  }

  findOne(id: number) {
    return this.supplierRepository.findOneBy({ id });
  }

  async update(id: number, data: Partial<Supplier>) {
    await this.supplierRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: number) {
    return this.supplierRepository.delete(id);
  }
}