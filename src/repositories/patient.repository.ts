/**
 * Repository: PatientRepository — patient-specific user queries.
 */
import { Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '../common/enums/role.enum';
import { User } from '../entities/user.entity';
import { UsersRepository } from '../repositories/users.repository';

@Injectable()
export class PatientRepository {
  constructor(private usersRepository: UsersRepository) {}

  async findAll(): Promise<User[]> {
    return await this.usersRepository.findByRole(Role.PATIENT);
  }

  async findById(id: number): Promise<User | null> {
    const user = await this.usersRepository.findById(id);
    if (!user || user.role !== Role.PATIENT) {
      return null;
    }
    return user;
  }

  async findByIdOrFail(id: number): Promise<User> {
    const patient = await this.findById(id);
    if (!patient) {
      throw new NotFoundException(`Patient ${id} not found`);
    }
    return patient;
  }
}
