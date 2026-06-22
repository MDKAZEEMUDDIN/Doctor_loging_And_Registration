import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from '../../src/services/users.service';
import { UsersRepository } from '../../src/repositories/users.repository';
import { Role } from '../../src/common/enums/role.enum';
import { User } from '../../src/users/entities/user.entity';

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
            setUsers: jest.fn(),
            findByEmail: jest.fn().mockResolvedValue(undefined) as any,
            findById: jest.fn().mockResolvedValue(undefined) as any,
            findByRole: jest.fn().mockResolvedValue([]) as any,
            create: jest.fn().mockResolvedValue({} as any) as any,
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
      expect(usersRepository.setUsers).toHaveBeenCalled();
      expect(usersRepository.setUsers).toHaveBeenCalledWith(
        expect.arrayContaining([
          expect.objectContaining({
            email: 'dr.smith@clinic.com',
            role: Role.DOCTOR,
          }),
          expect.objectContaining({
            email: 'jane.doe@email.com',
            role: Role.PATIENT,
          }),
        ]),
      );
    });
  });

  describe('findByEmail', () => {
    it('should find user by email', async () => {
      const user: User = {
        id: '1',
        email: 'test@example.com',
        password: 'hash',
        name: 'Test User',
        role: Role.PATIENT,
        createdAt: new Date(),
      };

      // @ts-ignore
      jest.spyOn(usersRepository, 'findByEmail').mockResolvedValue(user);
      const result = await service.findByEmail('test@example.com');
      expect(result).toEqual(user);
      expect(usersRepository.findByEmail).toHaveBeenCalledWith('test@example.com');
    });

    it('should return undefined if email not found', async () => {
      // @ts-ignore
      jest.spyOn(usersRepository, 'findByEmail').mockResolvedValue(undefined);
      const result = await service.findByEmail('notfound@example.com');
      expect(result).toBeUndefined();
    });
  });

  describe('findById', () => {
    it('should find user by id', async () => {
      const user: User = {
        id: '1',
        email: 'test@example.com',
        password: 'hash',
        name: 'Test User',
        role: Role.PATIENT,
        createdAt: new Date(),
      };

      // @ts-ignore
      jest.spyOn(usersRepository, 'findById').mockResolvedValue(user);
      const result = await service.findById('1');
      expect(result).toEqual(user);
    });

    it('should return undefined if id not found', async () => {
      // @ts-ignore
      jest.spyOn(usersRepository, 'findById').mockResolvedValue(undefined);
      const result = await service.findById('999');
      expect(result).toBeUndefined();
    });
  });

  describe('findAllByRole', () => {
    it('should find users by role', async () => {
      const users: User[] = [
        {
          id: '1',
          email: 'patient@example.com',
          password: 'hash',
          name: 'Patient',
          role: Role.PATIENT,
          createdAt: new Date(),
        },
      ];

      // @ts-ignore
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
        id: '1',
        email: 'new@example.com',
        password: 'hash',
        name: 'New User',
        role: Role.PATIENT,
        createdAt: new Date(),
      };

      // @ts-ignore
      jest.spyOn(usersRepository, 'create').mockResolvedValue(createdUser);
      const result = await service.create(newUser);
      expect(result).toEqual(createdUser);
      expect(usersRepository.create).toHaveBeenCalledWith(newUser);
    });
  });

  describe('sanitize', () => {
    it('should remove password from user object', () => {
      const user: User = {
        id: '1',
        email: 'test@example.com',
        password: 'secret123',
        name: 'Test User',
        role: Role.PATIENT,
        createdAt: new Date(),
      };

      const result = service.sanitize(user);
      expect(result).not.toHaveProperty('password');
      expect(result).toHaveProperty('email');
      expect(result).toHaveProperty('name');
    });

    it('should preserve all other properties', () => {
      const user: User = {
        id: '1',
        email: 'test@example.com',
        password: 'secret123',
        name: 'Test User',
        role: Role.PATIENT,
        createdAt: new Date(),
      };

      const result = service.sanitize(user);
      expect(result.id).toBe(user.id);
      expect(result.email).toBe(user.email);
      expect(result.name).toBe(user.name);
      expect(result.role).toBe(user.role);
    });
  });
});
