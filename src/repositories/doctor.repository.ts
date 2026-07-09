/**
 * Repository: DoctorRepository — doctor-specific user queries.
 */
import { Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '../common/enums/role.enum';
import { User } from '../entities/user.entity';
import { UsersRepository } from '../repositories/users.repository';

@Injectable()
export class DoctorRepository {
  constructor(private usersRepository: UsersRepository) {}

  async findAll(): Promise<User[]> {
    return await this.usersRepository.findByRole(Role.DOCTOR);
  }

  async findById(id: number): Promise<User | null> {
    const user = await this.usersRepository.findById(id);
    if (!user || user.role !== Role.DOCTOR) {
      return null;
    }
    return user;
  }

  async findByIdOrFail(id: number): Promise<User> {
    const doctor = await this.findById(id);
    if (!doctor) {
      throw new NotFoundException(`Doctor ${id} not found`);
    }
    return doctor;
  }
}
