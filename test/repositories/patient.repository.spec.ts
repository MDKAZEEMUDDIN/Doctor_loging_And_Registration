import { Test, TestingModule } from '@nestjs/testing';
import { PatientRepository } from '../../src/repositories/patient.repository';
import { UsersRepository } from '../../src/repositories/users.repository';
import { Role } from '../../src/common/enums/role.enum';
import { User } from '../../src/entities/user.entity';
import { NotFoundException } from '@nestjs/common';

describe('PatientRepository', () => {
  let repository: PatientRepository;
  let usersRepository: UsersRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PatientRepository,
        {
          provide: UsersRepository,
          useValue: {
            findByRole: jest.fn(),
            findById: jest.fn(),
          },
        },
      ],
    }).compile();

    repository = module.get<PatientRepository>(PatientRepository);
    usersRepository = module.get<UsersRepository>(UsersRepository);
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all patients', async () => {
      const patients: User[] = [
        {
          id: 1,
          email: 'patient1@example.com',
          password: 'hash',
          name: 'John Doe',
          role: Role.PATIENT,
        },
        {
          id: 2,
          email: 'patient2@example.com',
          password: 'hash',
          name: 'Jane Doe',
          role: Role.PATIENT,
        },
      ];

      jest.spyOn(usersRepository, 'findByRole').mockResolvedValue(patients);
      const result = await repository.findAll();
      expect(result).toEqual(patients);
      expect(usersRepository.findByRole).toHaveBeenCalledWith(Role.PATIENT);
    });

    it('should return empty array when no patients', async () => {
      jest.spyOn(usersRepository, 'findByRole').mockResolvedValue([]);
      const result = await repository.findAll();
      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    it('should find patient by id', async () => {
      const patient: User = {
        id: 1,
        email: 'patient@example.com',
        password: 'hash',
        name: 'John Doe',
        role: Role.PATIENT,
      };

      jest.spyOn(usersRepository, 'findById').mockResolvedValue(patient);
      const result = await repository.findById(1);
      expect(result).toEqual(patient);
    });

    it('should return null if user is not a patient', async () => {
      const doctor: User = {
        id: 1,
        email: 'doctor@example.com',
        password: 'hash',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
        specialty: 'Cardiology',
      };

      jest.spyOn(usersRepository, 'findById').mockResolvedValue(doctor);
      const result = await repository.findById(1);
      expect(result).toBeNull();
    });

    it('should return null if user not found', async () => {
      jest.spyOn(usersRepository, 'findById').mockResolvedValue(null);
      const result = await repository.findById(999);
      expect(result).toBeNull();
    });
  });

  describe('findByIdOrFail', () => {
    it('should return patient if found', async () => {
      const patient: User = {
        id: 1,
        email: 'patient@example.com',
        password: 'hash',
        name: 'John Doe',
        role: Role.PATIENT,
      };

      jest.spyOn(usersRepository, 'findById').mockResolvedValue(patient);
      const result = await repository.findByIdOrFail(1);
      expect(result).toEqual(patient);
    });

    it('should throw NotFoundException if patient not found', async () => {
      jest.spyOn(usersRepository, 'findById').mockResolvedValue(null);
      await expect(repository.findByIdOrFail(999)).rejects.toThrow(NotFoundException);
      await expect(repository.findByIdOrFail(999)).rejects.toThrow('Patient 999 not found');
    });

    it('should throw NotFoundException if user is not a patient', async () => {
      const doctor: User = {
        id: 1,
        email: 'doctor@example.com',
        password: 'hash',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
        specialty: 'Cardiology',
      };

      jest.spyOn(usersRepository, 'findById').mockResolvedValue(doctor);
      await expect(repository.findByIdOrFail(1)).rejects.toThrow(NotFoundException);
    });
  });
});
