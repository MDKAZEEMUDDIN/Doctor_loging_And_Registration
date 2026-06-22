/**
 * Service: UsersService — user business logic (uses UsersRepository).
 */
import { Injectable, OnModuleInit } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Role } from '../common/enums/role.enum';
import { SafeUser, User } from '../users/entities/user.entity';
import { UsersRepository } from '../repositories/users.repository';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(private usersRepository: UsersRepository) {}

  async onModuleInit() {
    await this.seedDemoUsers();
  }

  private async seedDemoUsers() {
    const doctorHash = await bcrypt.hash('doctor123', 10);
    const patientHash = await bcrypt.hash('patient123', 10);
    const now = new Date();

    this.usersRepository.setUsers([
      {
        id: '1',
        email: 'dr.smith@clinic.com',
        password: doctorHash,
        name: 'Dr. John Smith',
        role: Role.DOCTOR,
        specialty: 'Cardiology',
        createdAt: now,
      },
      {
        id: '2',
        email: 'jane.doe@email.com',
        password: patientHash,
        name: 'Jane Doe',
        role: Role.PATIENT,
        dateOfBirth: '1990-05-15',
        createdAt: now,
      },
    ]);
  }

  async findByEmail(email: string): Promise<User | undefined> {
    return this.usersRepository.findByEmail(email);
  }

  async findById(id: string): Promise<User | undefined> {
    return this.usersRepository.findById(id);
  }

  async findAllByRole(role: Role): Promise<User[]> {
    return this.usersRepository.findByRole(role);
  }

  async create(user: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    return this.usersRepository.create(user);
  }

  sanitize(user: User): SafeUser {
    const { password, ...safe } = user;
    return safe;
  }
}
