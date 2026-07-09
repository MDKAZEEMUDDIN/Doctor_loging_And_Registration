import { Test, TestingModule } from '@nestjs/testing';
import { DoctorService } from '../../src/services/doctor.service';
import { DoctorRepository } from '../../src/repositories/doctor.repository';
import { UsersService } from '../../src/services/users.service';
import { AppointmentsService } from '../../src/services/appointments.service';
import { SafeUser, User } from '../../src/entities/user.entity';
import { Role } from '../../src/common/enums/role.enum';
import { Appointment } from '../../src/entities/appointment.entity';

describe('DoctorService', () => {
  let service: DoctorService;
  let doctorRepository: DoctorRepository;
  let usersService: UsersService;
  let appointmentsService: AppointmentsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DoctorService,
        {
          provide: DoctorRepository,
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

    service = module.get<DoctorService>(DoctorService);
    doctorRepository = module.get<DoctorRepository>(DoctorRepository);
    usersService = module.get<UsersService>(UsersService);
    appointmentsService = module.get<AppointmentsService>(AppointmentsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('getProfile', () => {
    it('should return doctor profile and appointments', async () => {
      const user: SafeUser = {
        id: 1,
        email: 'doctor@example.com',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
      };

      const doctor: User = {
        id: 1,
        email: 'doctor@example.com',
        password: 'hashed',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
        specialty: 'Cardiology',
      };

      const doctorSanitized: SafeUser = {
        id: 1,
        email: 'doctor@example.com',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
        specialty: 'Cardiology',
      };
      const appointments: Appointment[] = [];

      jest.spyOn(doctorRepository, 'findByIdOrFail').mockResolvedValue(doctor);
      jest.spyOn(usersService, 'sanitize').mockReturnValue(doctorSanitized);
      jest.spyOn(appointmentsService, 'findAll').mockResolvedValue(appointments);

      const result = await service.getProfile(user);
      expect(result).toEqual({
        profile: doctorSanitized,
        appointments: appointments,
      });
      expect(doctorRepository.findByIdOrFail).toHaveBeenCalledWith(1);
      expect(usersService.sanitize).toHaveBeenCalledWith(doctor);
      expect(appointmentsService.findAll).toHaveBeenCalledWith(user);
    });
  });
});
