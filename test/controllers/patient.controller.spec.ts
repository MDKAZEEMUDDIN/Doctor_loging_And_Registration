import { Test, TestingModule } from '@nestjs/testing';
import { PatientController } from '../../src/controllers/patient.controller';
import { PatientService } from '../../src/services/patient.service';
import { SafeUser } from '../../src/users/entities/user.entity';
import { Role } from '../../src/common/enums/role.enum';

describe('PatientController', () => {
  let controller: PatientController;
  let patientService: PatientService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [PatientController],
      providers: [
        {
          provide: PatientService,
          useValue: {
            getProfile: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<PatientController>(PatientController);
    patientService = module.get<PatientService>(PatientService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getProfile', () => {
    it('should return patient profile and appointments', async () => {
      const user: SafeUser = {
        id: '2',
        email: 'patient@example.com',
        name: 'Jane Doe',
        role: Role.PATIENT,
      };

      const expectedResult = {
        profile: user,
        appointments: [],
      };

      jest.spyOn(patientService, 'getProfile').mockResolvedValue(expectedResult);

      const result = await controller.getProfile(user);
      expect(result).toEqual(expectedResult);
      expect(patientService.getProfile).toHaveBeenCalledWith(user);
    });
  });
});
