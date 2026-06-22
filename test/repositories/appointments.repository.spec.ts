import { Test, TestingModule } from '@nestjs/testing';
import { AppointmentsRepository } from '../../src/repositories/appointments.repository';
import { AppointmentStatus } from '../../src/common/enums/appointment-status.enum';
import { Appointment } from '../../src/appointments/entities/appointment.entity';

describe('AppointmentsRepository', () => {
  let repository: AppointmentsRepository;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AppointmentsRepository],
    }).compile();

    repository = module.get<AppointmentsRepository>(AppointmentsRepository);
    repository.onModuleInit(); // Initialize with sample data
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('onModuleInit', () => {
    it('should initialize with sample data', () => {
      expect(repository['appointments']).toHaveLength(1);
      expect(repository['appointments'][0].id).toBe('1');
    });
  });

  describe('findAll', () => {
    it('should return a copy of appointments array', () => {
      const result = repository.findAll();
      expect(result).toHaveLength(1);
      expect(result).not.toBe(repository['appointments']); // Should be a copy
    });
  });

  describe('findByDoctorId', () => {
    it('should find appointments by doctor id', () => {
      const result = repository.findByDoctorId('1');
      expect(result).toHaveLength(1);
      expect(result[0].doctorId).toBe('1');
    });

    it('should return empty array for non-existent doctor', () => {
      const result = repository.findByDoctorId('999');
      expect(result).toHaveLength(0);
    });
  });

  describe('findByPatientId', () => {
    it('should find appointments by patient id', () => {
      const result = repository.findByPatientId('2');
      expect(result).toHaveLength(1);
      expect(result[0].patientId).toBe('2');
    });

    it('should return empty array for non-existent patient', () => {
      const result = repository.findByPatientId('999');
      expect(result).toHaveLength(0);
    });
  });

  describe('findById', () => {
    it('should find appointment by id', () => {
      const result = repository.findById('1');
      expect(result).toBeDefined();
      expect(result?.id).toBe('1');
    });

    it('should return undefined if id not found', () => {
      const result = repository.findById('999');
      expect(result).toBeUndefined();
    });
  });

  describe('create', () => {
    it('should create a new appointment', () => {
      const newAppointment: Appointment = {
        id: '2',
        doctorId: '1',
        patientId: '2',
        appointmentDate: '2026-06-02',
        time: '11:00 AM',
        reason: 'Follow-up',
        status: AppointmentStatus.SCHEDULED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const result = repository.create(newAppointment);
      expect(result).toEqual(newAppointment);
      expect(repository['appointments']).toHaveLength(2);
    });
  });

  describe('update', () => {
    it('should update an existing appointment', () => {
      const result = repository.update('1', {
        reason: 'Updated reason',
        status: AppointmentStatus.COMPLETED,
      });
      expect(result).toBeDefined();
      expect(result?.reason).toBe('Updated reason');
      expect(result?.status).toBe(AppointmentStatus.COMPLETED);
      expect(result?.updatedAt).toBeInstanceOf(Date);
    });

    it('should return undefined for non-existent appointment', () => {
      const result = repository.update('999', { reason: 'Updated' });
      expect(result).toBeUndefined();
    });
  });

  describe('delete', () => {
    it('should delete an existing appointment', () => {
      const result = repository.delete('1');
      expect(result).toBe(true);
      expect(repository['appointments']).toHaveLength(0);
    });

    it('should return false for non-existent appointment', () => {
      const result = repository.delete('999');
      expect(result).toBe(false);
    });

    it('should not delete any appointment when id not found', () => {
      const initialLength = repository['appointments'].length;
      repository.delete('999');
      expect(repository['appointments']).toHaveLength(initialLength);
    });
  });
});
