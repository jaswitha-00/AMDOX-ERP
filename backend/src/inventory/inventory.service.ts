import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Inventory } from './entities/inventory.entity';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Inventory)
    private readonly inventoryRepository: Repository<Inventory>,
  ) {}

  create(data: Partial<Inventory>) {
    return this.inventoryRepository.save(data);
  }

  findAll() {
    return this.inventoryRepository.find();
  }

  findOne(id: number) {
    return this.inventoryRepository.findOneBy({ id });
  }

  async update(id: number, data: Partial<Inventory>) {
    await this.inventoryRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: number) {
    return this.inventoryRepository.delete(id);
  }
}