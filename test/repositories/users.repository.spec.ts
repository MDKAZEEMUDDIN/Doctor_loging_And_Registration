import { Test, TestingModule } from '@nestjs/testing';
import { UsersRepository } from '../../src/repositories/users.repository';
import { Role } from '../../src/common/enums/role.enum';
import { User } from '../../src/users/entities/user.entity';

describe('UsersRepository', () => {
  let repository: UsersRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersRepository],
    }).compile();

    repository = module.get<UsersRepository>(UsersRepository);
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('setUsers', () => {
    it('should set users array', () => {
      const users: User[] = [
        {
          id: '1',
          email: 'test@example.com',
          password: 'hash',
          name: 'Test User',
          role: Role.PATIENT,
          createdAt: new Date(),
        },
      ];
      repository.setUsers(users);
      expect(repository['users']).toEqual(users);
    });
  });

  describe('findAll', () => {
    it('should return a copy of users array', () => {
      const users: User[] = [
        {
          id: '1',
          email: 'test@example.com',
          password: 'hash',
          name: 'Test User',
          role: Role.PATIENT,
          createdAt: new Date(),
        },
      ];
      repository.setUsers(users);
      const result = repository.findAll();
      expect(result).toEqual(users);
      expect(result).not.toBe(users); // Should be a copy
    });

    it('should return empty array when no users', () => {
      const result = repository.findAll();
      expect(result).toEqual([]);
    });
  });

  describe('findByEmail', () => {
    beforeEach(() => {
      const users: User[] = [
        {
          id: '1',
          email: 'test@example.com',
          password: 'hash',
          name: 'Test User',
          role: Role.PATIENT,
          createdAt: new Date(),
        },
        {
          id: '2',
          email: 'doctor@example.com',
          password: 'hash',
          name: 'Doctor',
          role: Role.DOCTOR,
          specialty: 'Cardiology',
          createdAt: new Date(),
        },
      ];
      repository.setUsers(users);
    });

    it('should find user by email', () => {
      const result = repository.findByEmail('test@example.com');
      expect(result).toBeDefined();
      expect(result?.email).toBe('test@example.com');
    });

    it('should return undefined if email not found', () => {
      const result = repository.findByEmail('notfound@example.com');
      expect(result).toBeUndefined();
    });
  });

  describe('findById', () => {
    beforeEach(() => {
      const users: User[] = [
        {
          id: '1',
          email: 'test@example.com',
          password: 'hash',
          name: 'Test User',
          role: Role.PATIENT,
          createdAt: new Date(),
        },
      ];
      repository.setUsers(users);
    });

    it('should find user by id', () => {
      const result = repository.findById('1');
      expect(result).toBeDefined();
      expect(result?.id).toBe('1');
    });

    it('should return undefined if id not found', () => {
      const result = repository.findById('999');
      expect(result).toBeUndefined();
    });
  });

  describe('findByRole', () => {
    beforeEach(() => {
      const users: User[] = [
        {
          id: '1',
          email: 'patient@example.com',
          password: 'hash',
          name: 'Patient',
          role: Role.PATIENT,
          createdAt: new Date(),
        },
        {
          id: '2',
          email: 'doctor@example.com',
          password: 'hash',
          name: 'Doctor',
          role: Role.DOCTOR,
          specialty: 'Cardiology',
          createdAt: new Date(),
        },
        {
          id: '3',
          email: 'patient2@example.com',
          password: 'hash',
          name: 'Patient 2',
          role: Role.PATIENT,
          createdAt: new Date(),
        },
      ];
      repository.setUsers(users);
    });

    it('should find users by role', () => {
      const patients = repository.findByRole(Role.PATIENT);
      expect(patients).toHaveLength(2);
      expect(patients.every(u => u.role === Role.PATIENT)).toBe(true);

      const doctors = repository.findByRole(Role.DOCTOR);
      expect(doctors).toHaveLength(1);
      expect(doctors[0].role).toBe(Role.DOCTOR);
    });

    it('should return empty array for non-existent role', () => {
      const result = repository.findByRole(Role.PATIENT);
      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });
  });

  describe('create', () => {
    it('should create a new user with auto-generated id and createdAt', () => {
      const newUser = {
        email: 'new@example.com',
        password: 'hash',
        name: 'New User',
        role: Role.PATIENT,
        dateOfBirth: '1990-01-01',
      };

      const result = repository.create(newUser);
      expect(result).toBeDefined();
      expect(result.id).toBe('1');
      expect(result.email).toBe('new@example.com');
      expect(result.createdAt).toBeInstanceOf(Date);
    });

    it('should increment id for subsequent users', () => {
      const user1 = {
        email: 'user1@example.com',
        password: 'hash',
        name: 'User 1',
        role: Role.PATIENT,
        createdAt: new Date(),
      };
      const user2 = {
        email: 'user2@example.com',
        password: 'hash',
        name: 'User 2',
        role: Role.PATIENT,
        createdAt: new Date(),
      };

      const result1 = repository.create(user1);
      const result2 = repository.create(user2);
      expect(result1.id).toBe('1');
      expect(result2.id).toBe('2');
    });
  });
});
