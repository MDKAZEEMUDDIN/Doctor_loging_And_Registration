/**
 * Repository: PatientRepository — patient-specific user queries.
 */
import { Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '../common/enums/role.enum';
import { User } from '../users/entities/user.entity';
import { UsersRepository } from '../repositories/users.repository';

@Injectable()
export class PatientRepository {
  constructor(private usersRepository: UsersRepository) {}

  findAll(): User[] {
    return this.usersRepository.findByRole(Role.PATIENT);
  }

  findById(id: string): User | undefined {
    const user = this.usersRepository.findById(id);
    if (!user || user.role !== Role.PATIENT) {
      return undefined;
    }
    return user;
  }

  findByIdOrFail(id: string): User {
    const patient = this.findById(id);
    if (!patient) {
      throw new NotFoundException(`Patient ${id} not found`);
    }
    return patient;
  }
}
