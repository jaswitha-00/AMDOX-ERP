import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Forecast } from './entities/forecast.entity';

@Injectable()
export class ForecastsService {
  constructor(
    @InjectRepository(Forecast)
    private readonly forecastRepository: Repository<Forecast>,
  ) {}

  create(data: Partial<Forecast>) {
    return this.forecastRepository.save(data);
  }

  findAll() {
    return this.forecastRepository.find();
  }

  findOne(id: number) {
    return this.forecastRepository.findOneBy({ id });
  }

  async update(id: number, data: Partial<Forecast>) {
    await this.forecastRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: number) {
    return this.forecastRepository.delete(id);
  }
}