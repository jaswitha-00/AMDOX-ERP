import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Attendance } from './entities/attendance.entity';

@Injectable()
export class AttendanceService {
  constructor(
    @InjectRepository(Attendance)
    private readonly attendanceRepository: Repository<Attendance>,
  ) {}

  create(data: Partial<Attendance>) {
    return this.attendanceRepository.save(data);
  }

  findAll() {
    return this.attendanceRepository.find();
  }

  findOne(id: number) {
    return this.attendanceRepository.findOneBy({ id });
  }

  async update(id: number, data: Partial<Attendance>) {
    await this.attendanceRepository.update(id, data);
    return this.findOne(id);
  }

  async remove(id: number) {
    return this.attendanceRepository.delete(id);
  }
}