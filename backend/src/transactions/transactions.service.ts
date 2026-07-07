import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Transaction } from './entities/transaction.entity';

@Injectable()
export class TransactionsService {
  constructor(
    @InjectRepository(Transaction)
    private readonly transactionRepository: Repository<Transaction>,
  ) {}

  create(data: Partial<Transaction>) {
    return this.transactionRepository.save(data);
  }

  findAll() {
    return this.transactionRepository.find();
  }

  findOne(id: number) {
    return this.transactionRepository.findOneBy({ id });
  }

  async update(id: number, data: Partial<Transaction>) {
    await this.transactionRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: number) {
    return this.transactionRepository.delete(id);
  }
}