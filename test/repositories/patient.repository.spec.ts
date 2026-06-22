import { Test, TestingModule } from '@nestjs/testing';
import { PatientRepository } from '../../src/repositories/patient.repository';
import { UsersRepository } from '../../src/repositories/users.repository';
import { Role } from '../../src/common/enums/role.enum';
import { User } from '../../src/users/entities/user.entity';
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
    it('should return all patients', () => {
      const patients: User[] = [
        {
          id: '1',
          email: 'patient1@example.com',
          password: 'hash',
          name: 'John Doe',
          role: Role.PATIENT,
          createdAt: new Date(),
        },
        {
          id: '2',
          email: 'patient2@example.com',
          password: 'hash',
          name: 'Jane Doe',
          role: Role.PATIENT,
          createdAt: new Date(),
        },
      ];

      jest.spyOn(usersRepository, 'findByRole').mockReturnValue(patients);
      const result = repository.findAll();
      expect(result).toEqual(patients);
      expect(usersRepository.findByRole).toHaveBeenCalledWith(Role.PATIENT);
    });

    it('should return empty array when no patients', () => {
      jest.spyOn(usersRepository, 'findByRole').mockReturnValue([]);
      const result = repository.findAll();
      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    it('should find patient by id', () => {
      const patient: User = {
        id: '1',
        email: 'patient@example.com',
        password: 'hash',
        name: 'John Doe',
        role: Role.PATIENT,
        createdAt: new Date(),
      };

      jest.spyOn(usersRepository, 'findById').mockReturnValue(patient);
      const result = repository.findById('1');
      expect(result).toEqual(patient);
    });

    it('should return undefined if user is not a patient', () => {
      const doctor: User = {
        id: '1',
        email: 'doctor@example.com',
        password: 'hash',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
        specialty: 'Cardiology',
        createdAt: new Date(),
      };

      jest.spyOn(usersRepository, 'findById').mockReturnValue(doctor);
      const result = repository.findById('1');
      expect(result).toBeUndefined();
    });

    it('should return undefined if user not found', () => {
      jest.spyOn(usersRepository, 'findById').mockReturnValue(undefined);
      const result = repository.findById('999');
      expect(result).toBeUndefined();
    });
  });

  describe('findByIdOrFail', () => {
    it('should return patient if found', () => {
      const patient: User = {
        id: '1',
        email: 'patient@example.com',
        password: 'hash',
        name: 'John Doe',
        role: Role.PATIENT,
        createdAt: new Date(),
      };

      jest.spyOn(usersRepository, 'findById').mockReturnValue(patient);
      const result = repository.findByIdOrFail('1');
      expect(result).toEqual(patient);
    });

    it('should throw NotFoundException if patient not found', () => {
      jest.spyOn(usersRepository, 'findById').mockReturnValue(undefined);
      expect(() => repository.findByIdOrFail('999')).toThrow(NotFoundException);
      expect(() => repository.findByIdOrFail('999')).toThrow('Patient 999 not found');
    });

    it('should throw NotFoundException if user is not a patient', () => {
      const doctor: User = {
        id: '1',
        email: 'doctor@example.com',
        password: 'hash',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
        specialty: 'Cardiology',
        createdAt: new Date(),
      };

      jest.spyOn(usersRepository, 'findById').mockReturnValue(doctor);
      expect(() => repository.findByIdOrFail('1')).toThrow(NotFoundException);
    });
  });
});
