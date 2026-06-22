import { Test, TestingModule } from '@nestjs/testing';
import { DoctorController } from '../../src/controllers/doctor.controller';
import { DoctorService } from '../../src/services/doctor.service';
import { SafeUser } from '../../src/users/entities/user.entity';
import { Role } from '../../src/common/enums/role.enum';

describe('DoctorController', () => {
  let controller: DoctorController;
  let doctorService: DoctorService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [DoctorController],
      providers: [
        {
          provide: DoctorService,
          useValue: {
            getProfile: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<DoctorController>(DoctorController);
    doctorService = module.get<DoctorService>(DoctorService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('getProfile', () => {
    it('should return doctor profile and appointments', async () => {
      const user: SafeUser = {
        id: '1',
        email: 'doctor@example.com',
        name: 'Dr. Smith',
        role: Role.DOCTOR,
      };

      const expectedResult = {
        profile: user,
        appointments: [],
      };

      jest.spyOn(doctorService, 'getProfile').mockResolvedValue(expectedResult);

      const result = await controller.getProfile(user);
      expect(result).toEqual(expectedResult);
      expect(doctorService.getProfile).toHaveBeenCalledWith(user);
    });
  });
});
