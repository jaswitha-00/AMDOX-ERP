import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Order } from './entities/order.entity';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
  ) {}

  create(data: Partial<Order>) {
    return this.orderRepository.save(data);
  }

  findAll() {
    return this.orderRepository.find();
  }

  findOne(id: number) {
    return this.orderRepository.findOneBy({ id });
  }

  async update(id: number, data: Partial<Order>) {
    await this.orderRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: number) {
    return this.orderRepository.delete(id);
  }
}