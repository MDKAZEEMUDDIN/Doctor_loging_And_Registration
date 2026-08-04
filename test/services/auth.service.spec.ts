import { Test, TestingModule } from '@nestjs/testing';
import { AuthService } from '../../src/services/auth.service';
import { UsersService } from '../../src/services/users.service';
import { JwtService } from '@nestjs/jwt';
import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { Role } from '../../src/common/enums/role.enum';
import { User } from '../../src/users/entities/user.entity';
import * as bcrypt from 'bcrypt';
const mockedHash = bcrypt.hash as jest.Mock;
const mockedCompare = bcrypt.compare as jest.Mock;

jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  compare: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;
  let usersService: UsersService;
  let jwtService: JwtService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        {
          provide: UsersService,
          useValue: {
            findByEmail: jest.fn(),
            findById: jest.fn(),
            create: jest.fn(),
            sanitize: jest.fn(),
          },
        },
        {
          provide: JwtService,
          useValue: {
            sign: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    usersService = module.get<UsersService>(UsersService);
    jwtService = module.get<JwtService>(JwtService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('login', () => {
    it('should login successfully with valid credentials', async () => {
      const user: User = {
        id: '1',
        email: 'doctor@example.com',
        password: 'hashed_password',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
        specialty: 'Cardiology',
        createdAt: new Date(),
      };

      const loginDto = { email: 'doctor@example.com', password: 'password123' };

      jest.spyOn(usersService, 'findByEmail').mockResolvedValue(user);
      mockedCompare.mockResolvedValue(true);
      jest.spyOn(jwtService, 'sign').mockReturnValue('jwt_token');
      jest.spyOn(usersService, 'sanitize').mockReturnValue({ id: user.id, email: user.email, name: user.name, role: user.role });

      const result = await service.login(loginDto, Role.DOCTOR);
      expect(result).toHaveProperty('access_token', 'jwt_token');
      expect(result).toHaveProperty('user');
      expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashed_password');
    });

    it('should throw UnauthorizedException if user not found', async () => {
      const loginDto = { email: 'notfound@example.com', password: 'password123' };
      jest.spyOn(usersService, 'findByEmail').mockResolvedValue(undefined);

      await expect(service.login(loginDto, Role.DOCTOR)).rejects.toThrow(UnauthorizedException);
      await expect(service.login(loginDto, Role.DOCTOR)).rejects.toThrow('Invalid email or password');
    });

    it('should throw UnauthorizedException if role does not match', async () => {
      const patient: User = {
        id: '1',
        email: 'patient@example.com',
        password: 'hashed_password',
        name: 'Patient',
        role: Role.PATIENT,
        createdAt: new Date(),
      };

      const loginDto = { email: 'patient@example.com', password: 'password123' };

      jest.spyOn(usersService, 'findByEmail').mockResolvedValue(patient);

      await expect(service.login(loginDto, Role.DOCTOR)).rejects.toThrow(UnauthorizedException);
    });

    it('should throw UnauthorizedException if password is invalid', async () => {
      const user: User = {
        id: '1',
        email: 'doctor@example.com',
        password: 'hashed_password',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
        specialty: 'Cardiology',
        createdAt: new Date(),
      };

      const loginDto = { email: 'doctor@example.com', password: 'wrong_password' };

      jest.spyOn(usersService, 'findByEmail').mockResolvedValue(user);
      mockedCompare.mockResolvedValue(false);

      await expect(service.login(loginDto, Role.DOCTOR)).rejects.toThrow(UnauthorizedException);
    });
  });

  describe('registerDoctor', () => {
    it('should register a new doctor successfully', async () => {
      const registerDto = {
        email: 'newdoctor@example.com',
        password: 'password123',
        name: 'Dr. New',
        specialty: 'Cardiology',
      };

      const user: User = {
        id: '1',
        email: 'newdoctor@example.com',
        password: 'hashed_password',
        name: 'Dr. New',
        role: Role.DOCTOR,
        specialty: 'Cardiology',
        createdAt: new Date(),
      };

      jest.spyOn(usersService, 'findByEmail').mockResolvedValue(undefined);
      mockedHash.mockResolvedValue('hashed_password');
      jest.spyOn(usersService, 'create').mockResolvedValue(user);
      jest.spyOn(jwtService, 'sign').mockReturnValue('jwt_token');
      jest.spyOn(usersService, 'sanitize').mockReturnValue({ id: user.id, email: user.email, name: user.name, role: user.role });

      const result = await service.registerDoctor(registerDto);
      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('user');
      expect(bcrypt.hash).toHaveBeenCalledWith('password123', 10);
      expect(usersService.create).toHaveBeenCalledWith({
        email: registerDto.email,
        password: 'hashed_password',
        name: registerDto.name,
        role: Role.DOCTOR,
        specialty: registerDto.specialty,
      });
    });

    it('should throw ConflictException if email already exists', async () => {
      const registerDto = {
        email: 'existing@example.com',
        password: 'password123',
        name: 'Dr. Existing',
        specialty: 'Cardiology',
      };

      const existingUser: User = {
        id: '1',
        email: 'existing@example.com',
        password: 'hashed_password',
        name: 'Dr. Existing',
        role: Role.DOCTOR,
        specialty: 'Cardiology',
        createdAt: new Date(),
      };

      jest.spyOn(usersService, 'findByEmail').mockResolvedValue(existingUser);

      await expect(service.registerDoctor(registerDto)).rejects.toThrow(ConflictException);
      await expect(service.registerDoctor(registerDto)).rejects.toThrow('Email already registered');
    });
  });

  describe('registerPatient', () => {
    it('should register a new patient successfully', async () => {
      const registerDto = {
        email: 'newpatient@example.com',
        password: 'password123',
        name: 'Patient New',
        dateOfBirth: '1990-01-01',
      };

      const user: User = {
        id: '1',
        email: 'newpatient@example.com',
        password: 'hashed_password',
        name: 'Patient New',
        role: Role.PATIENT,
        dateOfBirth: '1990-01-01',
        createdAt: new Date(),
      };

      jest.spyOn(usersService, 'findByEmail').mockResolvedValue(undefined);
      mockedHash.mockResolvedValue('hashed_password');
      jest.spyOn(usersService, 'create').mockResolvedValue(user);
      jest.spyOn(jwtService, 'sign').mockReturnValue('jwt_token');
      jest.spyOn(usersService, 'sanitize').mockReturnValue({ id: user.id, email: user.email, name: user.name, role: user.role });

      const result = await service.registerPatient(registerDto);
      expect(result).toHaveProperty('access_token');
      expect(result).toHaveProperty('user');
      expect(usersService.create).toHaveBeenCalledWith({
        email: registerDto.email,
        password: 'hashed_password',
        name: registerDto.name,
        role: Role.PATIENT,
        dateOfBirth: registerDto.dateOfBirth,
      });
    });

    it('should throw ConflictException if email already exists', async () => {
      const registerDto = {
        email: 'existing@example.com',
        password: 'password123',
        name: 'Patient Existing',
        dateOfBirth: '1990-01-01',
      };

      const existingUser: User = {
        id: '1',
        email: 'existing@example.com',
        password: 'hashed_password',
        name: 'Patient Existing',
        role: Role.PATIENT,
        createdAt: new Date(),
      };

      jest.spyOn(usersService, 'findByEmail').mockResolvedValue(existingUser);

      await expect(service.registerPatient(registerDto)).rejects.toThrow(ConflictException);
    });
  });
});
