import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { AppointmentsRepository } from '../../src/repositories/appointments.repository';
import { AppointmentStatus } from '../../src/common/enums/appointment-status.enum';
import { Appointment } from '../../src/entities/appointment.entity';

describe('AppointmentsRepository', () => {
  let repository: AppointmentsRepository;
  let mockAppointmentRepository: Partial<Repository<Appointment>>;

  beforeEach(async () => {
    mockAppointmentRepository = {
      find: jest.fn(),
      findBy: jest.fn(),
      findOneBy: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AppointmentsRepository,
        {
          provide: getRepositoryToken(Appointment),
          useValue: mockAppointmentRepository,
        },
      ],
    }).compile();

    repository = module.get<AppointmentsRepository>(AppointmentsRepository);
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all appointments', async () => {
      const appointment: Appointment = {
        id: 1,
        doctorId: 1,
        patientId: 2,
        appointmentDate: '2026-06-01',
        time: '10:00 AM',
        reason: 'Checkup',
        status: AppointmentStatus.SCHEDULED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      (mockAppointmentRepository.find as jest.Mock).mockResolvedValue([appointment]);
      
      const result = await repository.findAll();
      expect(result).toEqual([appointment]);
      expect(mockAppointmentRepository.find).toHaveBeenCalledTimes(1);
    });
  });

  describe('findByDoctorId', () => {
    it('should find appointments by doctor id', async () => {
      const appointment: Appointment = {
        id: 1,
        doctorId: 1,
        patientId: 2,
        appointmentDate: '2026-06-01',
        time: '10:00 AM',
        reason: 'Checkup',
        status: AppointmentStatus.SCHEDULED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      (mockAppointmentRepository.findBy as jest.Mock).mockResolvedValue([appointment]);
      
      const result = await repository.findByDoctorId(1);
      expect(result).toEqual([appointment]);
      expect(mockAppointmentRepository.findBy).toHaveBeenCalledWith({ doctorId: 1 });
    });

    it('should return empty array for non-existent doctor', async () => {
      (mockAppointmentRepository.findBy as jest.Mock).mockResolvedValue([]);
      
      const result = await repository.findByDoctorId(999);
      expect(result).toEqual([]);
    });
  });

  describe('findByPatientId', () => {
    it('should find appointments by patient id', async () => {
      const appointment: Appointment = {
        id: 1,
        doctorId: 1,
        patientId: 2,
        appointmentDate: '2026-06-01',
        time: '10:00 AM',
        reason: 'Checkup',
        status: AppointmentStatus.SCHEDULED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      (mockAppointmentRepository.findBy as jest.Mock).mockResolvedValue([appointment]);
      
      const result = await repository.findByPatientId(2);
      expect(result).toEqual([appointment]);
      expect(mockAppointmentRepository.findBy).toHaveBeenCalledWith({ patientId: 2 });
    });

    it('should return empty array for non-existent patient', async () => {
      (mockAppointmentRepository.findBy as jest.Mock).mockResolvedValue([]);
      
      const result = await repository.findByPatientId(999);
      expect(result).toEqual([]);
    });
  });

  describe('findById', () => {
    it('should find appointment by id', async () => {
      const appointment: Appointment = {
        id: 1,
        doctorId: 1,
        patientId: 2,
        appointmentDate: '2026-06-01',
        time: '10:00 AM',
        reason: 'Checkup',
        status: AppointmentStatus.SCHEDULED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      (mockAppointmentRepository.findOneBy as jest.Mock).mockResolvedValue(appointment);
      
      const result = await repository.findById(1);
      expect(result).toEqual(appointment);
      expect(mockAppointmentRepository.findOneBy).toHaveBeenCalledWith({ id: 1 });
    });

    it('should return null if id not found', async () => {
      (mockAppointmentRepository.findOneBy as jest.Mock).mockResolvedValue(null);
      
      const result = await repository.findById(999);
      expect(result).toBeNull();
    });
  });

  describe('create', () => {
    it('should create a new appointment', async () => {
      const newAppointmentData = {
        doctorId: 1,
        patientId: 2,
        appointmentDate: '2026-06-02',
        time: '11:00 AM',
        reason: 'Follow-up',
        status: AppointmentStatus.SCHEDULED,
      };
      const createdAppointment: Appointment = {
        id: 2,
        ...newAppointmentData,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      (mockAppointmentRepository.create as jest.Mock).mockReturnValue(createdAppointment);
      (mockAppointmentRepository.save as jest.Mock).mockResolvedValue(createdAppointment);
      
      const result = await repository.create(newAppointmentData);
      expect(result).toEqual(createdAppointment);
      expect(mockAppointmentRepository.create).toHaveBeenCalledWith(newAppointmentData);
      expect(mockAppointmentRepository.save).toHaveBeenCalledWith(createdAppointment);
    });
  });

  describe('update', () => {
    it('should update an existing appointment', async () => {
      const existingAppointment: Appointment = {
        id: 1,
        doctorId: 1,
        patientId: 2,
        appointmentDate: '2026-06-01',
        time: '10:00 AM',
        reason: 'Checkup',
        status: AppointmentStatus.SCHEDULED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      const updatedAppointment: Appointment = {
        ...existingAppointment,
        reason: 'Updated reason',
        status: AppointmentStatus.COMPLETED,
      };
      (mockAppointmentRepository.findOneBy as jest.Mock)
        .mockResolvedValueOnce(existingAppointment)
        .mockResolvedValueOnce(updatedAppointment);
      (mockAppointmentRepository.update as jest.Mock).mockResolvedValue({ affected: 1 });
      
      const result = await repository.update(1, { reason: 'Updated reason', status: AppointmentStatus.COMPLETED });
      expect(result).toEqual(updatedAppointment);
      expect(mockAppointmentRepository.findOneBy).toHaveBeenCalledWith({ id: 1 });
      expect(mockAppointmentRepository.update).toHaveBeenCalledWith(1, { reason: 'Updated reason', status: AppointmentStatus.COMPLETED });
    });

    it('should return null for non-existent appointment', async () => {
      (mockAppointmentRepository.findOneBy as jest.Mock).mockResolvedValue(null);
      
      const result = await repository.update(999, { reason: 'Updated' });
      expect(result).toBeNull();
    });
  });

  describe('delete', () => {
    it('should delete an existing appointment', async () => {
      (mockAppointmentRepository.delete as jest.Mock).mockResolvedValue({ affected: 1 });
      
      const result = await repository.delete(1);
      expect(result).toBe(true);
      expect(mockAppointmentRepository.delete).toHaveBeenCalledWith(1);
    });

    it('should return false for non-existent appointment', async () => {
      (mockAppointmentRepository.delete as jest.Mock).mockResolvedValue({ affected: 0 });
      
      const result = await repository.delete(999);
      expect(result).toBe(false);
    });
  });
});
