import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from '../../src/services/users.service';
import { UsersRepository } from '../../src/repositories/users.repository';
import { Role } from '../../src/common/enums/role.enum';
import { User } from '../../src/entities/user.entity';

describe('UsersService', () => {
  let service: UsersService;
  let usersRepository: UsersRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        {
          provide: UsersRepository,
          useValue: {
            findAll: jest.fn().mockResolvedValue([]),
            findByEmail: jest.fn().mockResolvedValue(null),
            findById: jest.fn().mockResolvedValue(null),
            findByRole: jest.fn().mockResolvedValue([]),
            create: jest.fn().mockResolvedValue({} as User),
          },
        },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
    usersRepository = module.get<UsersRepository>(UsersRepository);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('onModuleInit', () => {
    it('should seed demo users on module init', async () => {
      await service.onModuleInit();
      expect(usersRepository.create).toHaveBeenCalledTimes(2);
    });
  });

  describe('findByEmail', () => {
    it('should find user by email', async () => {
      const user: User = {
        id: 1,
        email: 'test@example.com',
        password: 'hash',
        name: 'Test User',
        role: Role.PATIENT,
      };

      jest.spyOn(usersRepository, 'findByEmail').mockResolvedValue(user);
      const result = await service.findByEmail('test@example.com');
      expect(result).toEqual(user);
      expect(usersRepository.findByEmail).toHaveBeenCalledWith('test@example.com');
    });

    it('should return null if email not found', async () => {
      jest.spyOn(usersRepository, 'findByEmail').mockResolvedValue(null);
      const result = await service.findByEmail('notfound@example.com');
      expect(result).toBeNull();
    });
  });

  describe('findById', () => {
    it('should find user by id', async () => {
      const user: User = {
        id: 1,
        email: 'test@example.com',
        password: 'hash',
        name: 'Test User',
        role: Role.PATIENT,
      };

      jest.spyOn(usersRepository, 'findById').mockResolvedValue(user);
      const result = await service.findById(1);
      expect(result).toEqual(user);
    });

    it('should return null if id not found', async () => {
      jest.spyOn(usersRepository, 'findById').mockResolvedValue(null);
      const result = await service.findById(999);
      expect(result).toBeNull();
    });
  });

  describe('findAllByRole', () => {
    it('should find users by role', async () => {
      const users: User[] = [
        {
          id: 1,
          email: 'patient@example.com',
          password: 'hash',
          name: 'Patient',
          role: Role.PATIENT,
        },
      ];

      jest.spyOn(usersRepository, 'findByRole').mockResolvedValue(users);
      const result = await service.findAllByRole(Role.PATIENT);
      expect(result).toEqual(users);
      expect(usersRepository.findByRole).toHaveBeenCalledWith(Role.PATIENT);
    });
  });

  describe('create', () => {
    it('should create a new user', async () => {
      const newUser = {
        email: 'new@example.com',
        password: 'hash',
        name: 'New User',
        role: Role.PATIENT,
      };

      const createdUser: User = {
        id: 1,
        email: 'new@example.com',
        password: 'hash',
        name: 'New User',
        role: Role.PATIENT,
      };

      jest.spyOn(usersRepository, 'create').mockResolvedValue(createdUser);
      const result = await service.create(newUser);
      expect(result).toEqual(createdUser);
      expect(usersRepository.create).toHaveBeenCalledWith(newUser);
    });
  });

  describe('sanitize', () => {
    it('should remove password from user object', () => {
      const user: User = {
        id: 1,
        email: 'test@example.com',
        password: 'secret123',
        name: 'Test User',
        role: Role.PATIENT,
      };

      const result = service.sanitize(user);
      expect(result).not.toHaveProperty('password');
      expect(result).toHaveProperty('email');
      expect(result).toHaveProperty('name');
    });

    it('should preserve all other properties', () => {
      const user: User = {
        id: 1,
        email: 'test@example.com',
        password: 'secret123',
        name: 'Test User',
        role: Role.PATIENT,
      };

      const result = service.sanitize(user);
      expect(result.id).toBe(user.id);
      expect(result.email).toBe(user.email);
      expect(result.name).toBe(user.name);
      expect(result.role).toBe(user.role);
    });
  });
});
