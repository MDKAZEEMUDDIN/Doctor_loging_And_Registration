import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UsersRepository } from '../../src/repositories/users.repository';
import { Role } from '../../src/common/enums/role.enum';
import { User } from '../../src/entities/user.entity';

describe('UsersRepository', () => {
  let repository: UsersRepository;
  let mockUserRepository: Partial<Repository<User>>;

  beforeEach(async () => {
    mockUserRepository = {
      find: jest.fn(),
      findOneBy: jest.fn(),
      findBy: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersRepository,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    repository = module.get<UsersRepository>(UsersRepository);
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all users', async () => {
      const users: User[] = [
        {
          id: 1,
          email: 'test@example.com',
          password: 'hash',
          name: 'Test User',
          role: Role.PATIENT,
        },
      ];
      (mockUserRepository.find as jest.Mock).mockResolvedValue(users);
      
      const result = await repository.findAll();
      expect(result).toEqual(users);
      expect(mockUserRepository.find).toHaveBeenCalledTimes(1);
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
      (mockUserRepository.findOneBy as jest.Mock).mockResolvedValue(user);
      
      const result = await repository.findByEmail('test@example.com');
      expect(result).toEqual(user);
      expect(mockUserRepository.findOneBy).toHaveBeenCalledWith({ email: 'test@example.com' });
    });

    it('should return null if email not found', async () => {
      (mockUserRepository.findOneBy as jest.Mock).mockResolvedValue(null);
      
      const result = await repository.findByEmail('notfound@example.com');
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
      (mockUserRepository.findOneBy as jest.Mock).mockResolvedValue(user);
      
      const result = await repository.findById(1);
      expect(result).toEqual(user);
      expect(mockUserRepository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('should return null if id not found', async () => {
      (mockUserRepository.findOneBy as jest.Mock).mockResolvedValue(null);
      
      const result = await repository.findById(999);
      expect(result).toBeNull();
    });
  });

  describe('findByRole', () => {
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
      (mockUserRepository.findBy as jest.Mock).mockResolvedValue(users);
      
      const result = await repository.findByRole(Role.PATIENT);
      expect(result).toEqual(users);
      expect(mockUserRepository.findBy).toHaveBeenCalledWith({ role: Role.PATIENT });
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
        ...newUser,
      };
      (mockUserRepository.create as jest.Mock).mockReturnValue(createdUser);
      (mockUserRepository.save as jest.Mock).mockResolvedValue(createdUser);
      
      const result = await repository.create(newUser);
      expect(result).toEqual(createdUser);
      expect(mockUserRepository.create).toHaveBeenCalledWith(newUser);
      expect(mockUserRepository.save).toHaveBeenCalledWith(createdUser);
    });
  });
});
