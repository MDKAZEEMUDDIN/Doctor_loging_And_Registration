/**
 * Service: AuthService — register, login, JWT token generation.
 */
import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { Role } from '../common/enums/role.enum';
import { User } from '../users/entities/user.entity';
import { UsersService } from '../services/users.service';
import { LoginDto } from '../auth/dto/login.dto';
import { RegisterDoctorDto } from '../auth/dto/register-doctor.dto';
import { RegisterPatientDto } from '../auth/dto/register-patient.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(dto: LoginDto, expectedRole: Role) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user || user.role !== expectedRole) {
      throw new UnauthorizedException('Invalid email or password');
    }

    const valid = await bcrypt.compare(dto.password, user.password);
    if (!valid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return this.buildTokenResponse(user);
  }

  async registerDoctor(dto: RegisterDoctorDto) {
    await this.ensureEmailAvailable(dto.email);
    const hash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create({
      email: dto.email,
      password: hash,
      name: dto.name,
      role: Role.DOCTOR,
      specialty: dto.specialty,
    });
    return this.buildTokenResponse(user);
  }

  async registerPatient(dto: RegisterPatientDto) {
    await this.ensureEmailAvailable(dto.email);
    const hash = await bcrypt.hash(dto.password, 10);
    const user = await this.usersService.create({
      email: dto.email,
      password: hash,
      name: dto.name,
      role: Role.PATIENT,
      dateOfBirth: dto.dateOfBirth,
    });
    return this.buildTokenResponse(user);
  }

  private async ensureEmailAvailable(email: string) {
    const existing = await this.usersService.findByEmail(email);
    if (existing) {
      throw new ConflictException('Email already registered');
    }
  }

  private buildTokenResponse(user: User) {
    const payload = { sub: user.id, email: user.email, role: user.role };
    return {
      access_token: this.jwtService.sign(payload),
      user: this.usersService.sanitize(user),
    };
  }
}
