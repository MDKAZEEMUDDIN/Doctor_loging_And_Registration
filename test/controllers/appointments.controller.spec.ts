import { Test, TestingModule } from '@nestjs/testing';
import { AppointmentsController } from '../../src/controllers/appointments.controller';
import { AppointmentsService } from '../../src/services/appointments.service';
import { SafeUser } from '../../src/users/entities/user.entity';
import { Appointment } from '../../src/appointments/entities/appointment.entity';
import { Role } from '../../src/common/enums/role.enum';
import { AppointmentStatus } from '../../src/common/enums/appointment-status.enum';

describe('AppointmentsController', () => {
  let controller: AppointmentsController;
  let appointmentsService: AppointmentsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AppointmentsController],
      providers: [
        {
          provide: AppointmentsService,
          useValue: {
            create: jest.fn(),
            findAll: jest.fn(),
            findOne: jest.fn(),
            update: jest.fn(),
            remove: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AppointmentsController>(AppointmentsController);
    appointmentsService = module.get<AppointmentsService>(AppointmentsService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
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

      jest.spyOn(appointmentsService, 'create').mockResolvedValue(expectedResult);

      const result = await controller.create(createDto, user);
      expect(result).toEqual(expectedResult);
      expect(appointmentsService.create).toHaveBeenCalledWith(createDto, user);
    });
  });

  describe('findAll', () => {
    it('should return all appointments for user', async () => {
      const user: SafeUser = {
        id: '1',
        email: 'doctor@example.com',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
      };

      const expectedResult: Appointment[] = [];

      jest.spyOn(appointmentsService, 'findAll').mockResolvedValue(expectedResult);

      const result = await controller.findAll(user);
      expect(result).toEqual(expectedResult);
      expect(appointmentsService.findAll).toHaveBeenCalledWith(user);
    });
  });

  describe('findOne', () => {
    it('should return a specific appointment', async () => {
      const user: SafeUser = {
        id: '1',
        email: 'doctor@example.com',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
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

      jest.spyOn(appointmentsService, 'findOne').mockResolvedValue(expectedResult);

      const result = await controller.findOne('1', user);
      expect(result).toEqual(expectedResult);
      expect(appointmentsService.findOne).toHaveBeenCalledWith('1', user);
    });
  });

  describe('update', () => {
    it('should update an appointment', async () => {
      const user: SafeUser = {
        id: '1',
        email: 'doctor@example.com',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
      };

      const updateDto = {
        reason: 'Updated reason',
      };

      const expectedResult: Appointment = {
        id: '1',
        doctorId: '1',
        patientId: '2',
        appointmentDate: '2026-06-01',
        time: '10:00 AM',
        reason: 'Updated reason',
        status: AppointmentStatus.SCHEDULED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      jest.spyOn(appointmentsService, 'update').mockResolvedValue(expectedResult);

      const result = await controller.update('1', updateDto, user);
      expect(result).toEqual(expectedResult);
      expect(appointmentsService.update).toHaveBeenCalledWith('1', updateDto, user);
    });
  });

  describe('remove', () => {
    it('should delete an appointment', async () => {
      const user: SafeUser = {
        id: '1',
        email: 'doctor@example.com',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
      };

      const expectedResult = { deleted: true };

      jest.spyOn(appointmentsService, 'remove').mockResolvedValue(expectedResult);

      const result = await controller.remove('1', user);
      expect(result).toEqual(expectedResult);
      expect(appointmentsService.remove).toHaveBeenCalledWith('1', user);
    });
  });
});
