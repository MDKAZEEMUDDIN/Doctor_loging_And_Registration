/**
 * Repository: DoctorRepository — doctor-specific user queries.
 */
import { Injectable, NotFoundException } from '@nestjs/common';
import { Role } from '../common/enums/role.enum';
import { User } from '../users/entities/user.entity';
import { UsersRepository } from '../repositories/users.repository';

@Injectable()
export class DoctorRepository {
  constructor(private usersRepository: UsersRepository) {}

  findAll(): User[] {
    return this.usersRepository.findByRole(Role.DOCTOR);
  }

  findById(id: string): User | undefined {
    const user = this.usersRepository.findById(id);
    if (!user || user.role !== Role.DOCTOR) {
      return undefined;
    }
    return user;
  }

  findByIdOrFail(id: string): User {
    const doctor = this.findById(id);
    if (!doctor) {
      throw new NotFoundException(`Doctor ${id} not found`);
    }
    return doctor;
  }
}
