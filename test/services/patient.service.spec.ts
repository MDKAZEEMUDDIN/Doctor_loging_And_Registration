import { Test, TestingModule } from '@nestjs/testing';
import { PatientService } from '../../src/services/patient.service';
import { PatientRepository } from '../../src/repositories/patient.repository';
import { UsersService } from '../../src/services/users.service';
import { AppointmentsService } from '../../src/services/appointments.service';
import { SafeUser, User } from '../../src/entities/user.entity';
import { Role } from '../../src/common/enums/role.enum';
import { Appointment } from '../../src/entities/appointment.entity';

describe('PatientService', () => {
  let service: PatientService;
  let patientRepository: PatientRepository;
  let usersService: UsersService;
  let appointmentsService: AppointmentsService;

  
  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PatientService,
        {
          provide: PatientRepository,
          useValue: {
            findByIdOrFail: jest.fn(),
          },
        },
        {
          provide: UsersService,
          useValue: {
            sanitize: jest.fn(),
          },
        },
        {
          provide: AppointmentsService,
          useValue: {
            findAll: jest.fn(),
          },
        },
      ],
    }).compile();

    service = module.get<PatientService>(PatientService);
    patientRepository = module.get<PatientRepository>(PatientRepository);
    usersService = module.get<UsersService>(UsersService);
    appointmentsService = module.get<AppointmentsService>(AppointmentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getProfile', () => {
    it('should return patient profile and appointments', async () => {
      const user: SafeUser = {
        id: 2,
        email: 'patient@example.com',
        name: 'Jane Doe',
        role: Role.PATIENT,
      };

      const patient: User = {
        id: 2,
        email: 'patient@example.com',
        password: 'hashed',
        name: 'Jane Doe',
        role: Role.PATIENT,
        dateOfBirth: '1990-01-01',
      };

      const patientSanitized: SafeUser = {
        id: 2,
        email: 'patient@example.com',
        name: 'Jane Doe',
        role: Role.PATIENT,
        dateOfBirth: '1990-01-01',
      };

      const appointments: Appointment[] = [];

      jest.spyOn(patientRepository, 'findByIdOrFail').mockResolvedValue(patient);
      jest.spyOn(usersService, 'sanitize').mockReturnValue(patientSanitized);
      jest.spyOn(appointmentsService, 'findAll').mockResolvedValue(appointments);

      const result = await service.getProfile(user);
      expect(result).toEqual({
        profile: patientSanitized,
        appointments: appointments,
      });
      expect(patientRepository.findByIdOrFail).toHaveBeenCalledWith(2);
      expect(usersService.sanitize).toHaveBeenCalledWith(patient);
      expect(appointmentsService.findAll).toHaveBeenCalledWith(user);
    });
  });
});
