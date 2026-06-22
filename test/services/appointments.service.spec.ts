import { Test, TestingModule } from '@nestjs/testing';
import { AppointmentsService } from '../../src/services/appointments.service';
import { AppointmentsRepository } from '../../src/repositories/appointments.repository';
import { UsersService } from '../../src/services/users.service';
import { Role } from '../../src/common/enums/role.enum';
import { SafeUser } from '../../src/users/entities/user.entity';
import { Appointment } from '../../src/appointments/entities/appointment.entity';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { AppointmentStatus } from '../../src/common/enums/appointment-status.enum';

describe('AppointmentsService', () => {
  let service: AppointmentsService;
  let appointmentsRepository: AppointmentsRepository;
  let usersService: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppointmentsService,
        {
          provide: AppointmentsRepository,
          useValue: {
            findAll: jest.fn().mockReturnValue([]),
            findByDoctorId: jest.fn(),
            findByPatientId: jest.fn(),
            findById: jest.fn(),
            create: jest.fn(),
            update: jest.fn(),
            delete: jest.fn(),
          },
        },
        {
          provide: UsersService,
          useValue: {
            findById: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<AppointmentsService>(AppointmentsService);
    appointmentsRepository = module.get<AppointmentsRepository>(AppointmentsRepository);
    usersService = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('should create a new appointment', async () => {
      const user: SafeUser = {
        id: '1',
        email: 'doctor@example.com',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
      };

      const createDto = {
        doctorId: '1',
        patientId: '2',
        appointmentDate: '2026-06-01',
        time: '10:00 AM',
        reason: 'Checkup',
      };

      const doctor: SafeUser = {
        id: '1',
        email: 'doctor@example.com',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
        specialty: 'Cardiology',
      };

      const patient: SafeUser = {
        id: '2',
        email: 'patient@example.com',
        name: 'Jane Doe',
        role: Role.PATIENT,
      };

      const expectedResult: Appointment = {
        id: '1',
        doctorId: '1',
        patientId: '2',
        appointmentDate: '2026-06-01',
        time: '10:00 AM',
        reason: 'Checkup',
        status: AppointmentStatus.SCHEDULED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // Mock the usersService.findById to return doctor then patient
      let callCount = 0;
      // @ts-ignore
      jest.spyOn(usersService, 'findById').mockImplementation((id: string) => {
        callCount++;
        if (callCount === 1) return doctor; // First call for doctor
        if (callCount === 2) return patient; // Second call for patient
        return undefined;
      });

      jest.spyOn(appointmentsRepository, 'create').mockReturnValue(expectedResult);

      const result = await service.create(createDto, user);
      expect(result).toEqual(expectedResult);
      expect(appointmentsRepository.create).toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('should return appointments for doctor', async () => {
      const user: SafeUser = {
        id: '1',
        email: 'doctor@example.com',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
      };

      const appointments: Appointment[] = [];

      // @ts-ignore
      jest.spyOn(appointmentsRepository, 'findByDoctorId').mockReturnValue(appointments);

      const result = await service.findAll(user);
      expect(result).toEqual(appointments);
      expect(appointmentsRepository.findByDoctorId).toHaveBeenCalledWith('1');
    });

    it('should return appointments for patient', async () => {
      const user: SafeUser = {
        id: '2',
        email: 'patient@example.com',
        name: 'Jane Doe',
        role: Role.PATIENT,
      };

      const appointments: Appointment[] = [];

      // @ts-ignore
      jest.spyOn(appointmentsRepository, 'findByPatientId').mockReturnValue(appointments);

      const result = await service.findAll(user);
      expect(result).toEqual(appointments);
      expect(appointmentsRepository.findByPatientId).toHaveBeenCalledWith('2');
    });
  });

  describe('findOne', () => {
    it('should return appointment if user has access', async () => {
      const user: SafeUser = {
        id: '1',
        email: 'doctor@example.com',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
      };

      const appointment: Appointment = {
        id: '1',
        doctorId: '1',
        patientId: '2',
        appointmentDate: '2026-06-01',
        time: '10:00 AM',
        reason: 'Checkup',
        status: AppointmentStatus.SCHEDULED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // @ts-ignore
      jest.spyOn(appointmentsRepository, 'findById').mockReturnValue(appointment);

      const result = await service.findOne('1', user);
      expect(result).toEqual(appointment);
    });

    it('should throw NotFoundException if appointment not found', async () => {
      const user: SafeUser = {
        id: '1',
        email: 'doctor@example.com',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
      };

      // @ts-ignore
      jest.spyOn(appointmentsRepository, 'findById').mockReturnValue(undefined);

      await expect(service.findOne('999', user)).rejects.toThrow(NotFoundException);
    });

    it('should throw ForbiddenException if user has no access', async () => {
      const user: SafeUser = {
        id: '3',
        email: 'other@example.com',
        name: 'Other',
        role: Role.DOCTOR,
      };

      const appointment: Appointment = {
        id: '1',
        doctorId: '1',
        patientId: '2',
        appointmentDate: '2026-06-01',
        time: '10:00 AM',
        reason: 'Checkup',
        status: AppointmentStatus.SCHEDULED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // @ts-ignore
      jest.spyOn(appointmentsRepository, 'findById').mockReturnValue(appointment);

      await expect(service.findOne('1', user)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('update', () => {
    it('should update appointment if user can manage it', async () => {
      const user: SafeUser = {
        id: '1',
        email: 'doctor@example.com',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
      };

      const updateDto = {
        reason: 'Updated reason',
      };

      const appointment: Appointment = {
        id: '1',
        doctorId: '1',
        patientId: '2',
        appointmentDate: '2026-06-01',
        time: '10:00 AM',
        reason: 'Checkup',
        status: AppointmentStatus.SCHEDULED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // @ts-ignore
      jest.spyOn(appointmentsRepository, 'findById').mockReturnValue(appointment);
      // @ts-ignore
      jest.spyOn(appointmentsRepository, 'update').mockReturnValue(appointment);

      const result = await service.update('1', updateDto, user);
      expect(result).toEqual(appointment);
    });

    it('should throw NotFoundException if appointment not found', async () => {
      const user: SafeUser = {
        id: '1',
        email: 'doctor@example.com',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
      };

      const updateDto = {
        reason: 'Updated reason',
      };

      // @ts-ignore
      jest.spyOn(appointmentsRepository, 'findById').mockReturnValue(undefined);

      await expect(service.update('999', updateDto, user)).rejects.toThrow(NotFoundException);
    });
  });

  describe('remove', () => {
    it('should delete appointment if user can manage it', async () => {
      const user: SafeUser = {
        id: '1',
        email: 'doctor@example.com',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
      };

      const appointment: Appointment = {
        id: '1',
        doctorId: '1',
        patientId: '2',
        appointmentDate: '2026-06-01',
        time: '10:00 AM',
        reason: 'Checkup',
        status: AppointmentStatus.SCHEDULED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      // @ts-ignore
      jest.spyOn(appointmentsRepository, 'findById').mockReturnValue(appointment);
      jest.spyOn(appointmentsRepository, 'delete').mockReturnValue(true);

      const result = await service.remove('1', user);
      expect(result).toEqual({ deleted: true });
    });

    it('should throw NotFoundException if appointment not found', async () => {
      const user: SafeUser = {
        id: '1',
        email: 'doctor@example.com',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
      };

      // @ts-ignore
      jest.spyOn(appointmentsRepository, 'findById').mockReturnValue(undefined);

      await expect(service.remove('999', user)).rejects.toThrow(NotFoundException);
    });
  });
});
