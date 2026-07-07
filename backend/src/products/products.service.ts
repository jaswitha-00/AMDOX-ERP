import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Product } from './entities/product.entity';

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  create(data: Partial<Product>) {
    return this.productRepository.save(data);
  }

  findAll() {
    return this.productRepository.find();
  }

  findOne(id: number) {
    return this.productRepository.findOneBy({ id });
  }

  async update(id: number, data: Partial<Product>) {
    await this.productRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: number) {
    return this.productRepository.delete(id);
  }
}