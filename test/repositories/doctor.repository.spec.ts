import { Test, TestingModule } from '@nestjs/testing';
import { DoctorRepository } from '../../src/repositories/doctor.repository';
import { UsersRepository } from '../../src/repositories/users.repository';
import { Role } from '../../src/common/enums/role.enum';
import { User } from '../../src/users/entities/user.entity';
import { NotFoundException } from '@nestjs/common';

describe('DoctorRepository', () => {
  let repository: DoctorRepository;
  let usersRepository: UsersRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DoctorRepository,
        {
          provide: UsersRepository,
          useValue: {
            findByRole: jest.fn(),
            findById: jest.fn(),
          },
        },
      ],
    }).compile();

    repository = module.get<DoctorRepository>(DoctorRepository);
    usersRepository = module.get<UsersRepository>(UsersRepository);
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all doctors', () => {
      const doctors: User[] = [
        {
          id: '1',
          email: 'doctor1@example.com',
          password: 'hash',
          name: 'Dr. Smith',
          role: Role.DOCTOR,
          specialty: 'Cardiology',
          createdAt: new Date(),
        },
        {
          id: '2',
          email: 'doctor2@example.com',
          password: 'hash',
          name: 'Dr. Johnson',
          role: Role.DOCTOR,
          specialty: 'Neurology',
          createdAt: new Date(),
        },
      ];

      jest.spyOn(usersRepository, 'findByRole').mockReturnValue(doctors);
      const result = repository.findAll();
      expect(result).toEqual(doctors);
      expect(usersRepository.findByRole).toHaveBeenCalledWith(Role.DOCTOR);
    });

    it('should return empty array when no doctors', () => {
      jest.spyOn(usersRepository, 'findByRole').mockReturnValue([]);
      const result = repository.findAll();
      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    it('should find doctor by id', () => {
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
      expect(result).toEqual(doctor);
    });

    it('should return undefined if user is not a doctor', () => {
      const patient: User = {
        id: '1',
        email: 'patient@example.com',
        password: 'hash',
        name: 'Patient',
        role: Role.PATIENT,
        createdAt: new Date(),
      };

      jest.spyOn(usersRepository, 'findById').mockReturnValue(patient);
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
    it('should return doctor if found', () => {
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
      const result = repository.findByIdOrFail('1');
      expect(result).toEqual(doctor);
    });

    it('should throw NotFoundException if doctor not found', () => {
      jest.spyOn(usersRepository, 'findById').mockReturnValue(undefined);
      expect(() => repository.findByIdOrFail('999')).toThrow(NotFoundException);
      expect(() => repository.findByIdOrFail('999')).toThrow('Doctor 999 not found');
    });

    it('should throw NotFoundException if user is not a doctor', () => {
      const patient: User = {
        id: '1',
        email: 'patient@example.com',
        password: 'hash',
        name: 'Patient',
        role: Role.PATIENT,
        createdAt: new Date(),
      };

      jest.spyOn(usersRepository, 'findById').mockReturnValue(patient);
      expect(() => repository.findByIdOrFail('1')).toThrow(NotFoundException);
    });
  });
});
