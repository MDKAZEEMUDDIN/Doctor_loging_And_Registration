import { Test, TestingModule } from '@nestjs/testing';
import { DoctorRepository } from '../../src/repositories/doctor.repository';
import { UsersRepository } from '../../src/repositories/users.repository';
import { Role } from '../../src/common/enums/role.enum';
import { User } from '../../src/entities/user.entity';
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
    it('should return all doctors', async () => {
      const doctors: User[] = [
        {
          id: 1,
          email: 'doctor1@example.com',
          password: 'hash',
          name: 'Dr. Smith',
          role: Role.DOCTOR,
          specialty: 'Cardiology',
        },
        {
          id: 2,
          email: 'doctor2@example.com',
          password: 'hash',
          name: 'Dr. Johnson',
          role: Role.DOCTOR,
          specialty: 'Neurology',
        },
      ];

      jest.spyOn(usersRepository, 'findByRole').mockResolvedValue(doctors);
      const result = await repository.findAll();
      expect(result).toEqual(doctors);
      expect(usersRepository.findByRole).toHaveBeenCalledWith(Role.DOCTOR);
    });

    it('should return empty array when no doctors', async () => {
      jest.spyOn(usersRepository, 'findByRole').mockResolvedValue([]);
      const result = await repository.findAll();
      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    it('should find doctor by id', async () => {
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
      expect(result).toEqual(doctor);
    });

    it('should return null if user is not a doctor', async () => {
      const patient: User = {
        id: 1,
        email: 'patient@example.com',
        password: 'hash',
        name: 'Patient',
        role: Role.PATIENT,
      };

      jest.spyOn(usersRepository, 'findById').mockResolvedValue(patient);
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
    it('should return doctor if found', async () => {
      const doctor: User = {
        id: 1,
        email: 'doctor@example.com',
        password: 'hash',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
        specialty: 'Cardiology',
      };

      jest.spyOn(usersRepository, 'findById').mockResolvedValue(doctor);
      const result = await repository.findByIdOrFail(1);
      expect(result).toEqual(doctor);
    });

    it('should throw NotFoundException if doctor not found', async () => {
      jest.spyOn(usersRepository, 'findById').mockResolvedValue(null);
      await expect(repository.findByIdOrFail(999)).rejects.toThrow(NotFoundException);
      await expect(repository.findByIdOrFail(999)).rejects.toThrow('Doctor 999 not found');
    });

    it('should throw NotFoundException if user is not a doctor', async () => {
      const patient: User = {
        id: 1,
        email: 'patient@example.com',
        password: 'hash',
        name: 'Patient',
        role: Role.PATIENT,
      };

      jest.spyOn(usersRepository, 'findById').mockResolvedValue(patient);
      await expect(repository.findByIdOrFail(1)).rejects.toThrow(NotFoundException);
    });
  });
});
