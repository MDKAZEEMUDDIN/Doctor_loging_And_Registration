/**
 * Service: UsersService — user business logic (uses UsersRepository).
 */
import { Injectable, OnModuleInit } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { Role } from '../common/enums/role.enum';
import { SafeUser, User } from '../entities/user.entity';
import { UsersRepository } from '../repositories/users.repository';

@Injectable()
export class UsersService implements OnModuleInit {
  constructor(private usersRepository: UsersRepository) {}

  async onModuleInit() {
    await this.seedDemoUsers();
  }

  private async seedDemoUsers() {
    const existingUsers = await this.usersRepository.findAll();
    if (existingUsers.length > 0) {
      return;
    }

    const doctorHash = await bcrypt.hash('doctor123', 10);
    const patientHash = await bcrypt.hash('patient123', 10);

    await this.usersRepository.create({
      email: 'dr.smith@clinic.com',
      password: doctorHash,
      name: 'Dr. John Smith',
      role: Role.DOCTOR,
      specialty: 'Cardiology',
    });

    await this.usersRepository.create({
      email: 'jane.doe@email.com',
      password: patientHash,
      name: 'Jane Doe',
      role: Role.PATIENT,
      dateOfBirth: '1990-05-15',
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.usersRepository.findByEmail(email);
  }

  async findById(id: number): Promise<User | null> {
    return await this.usersRepository.findById(id);
  }

  async findAllByRole(role: Role): Promise<User[]> {
    return await this.usersRepository.findByRole(role);
  }

  async create(user: Omit<User, 'id' | 'createdAt'>): Promise<User> {
    return await this.usersRepository.create(user);
  }

  sanitize(user: User): SafeUser {
    const { password, ...safe } = user;
    return safe;
  }
}
