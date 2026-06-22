import { Test, TestingModule } from '@nestjs/testing';
import { AuthController } from '../../src/controllers/auth.controller';
import { AuthService } from '../../src/services/auth.service';
import { Role } from '../../src/common/enums/role.enum';

describe('AuthController', () => {
  let controller: AuthController;
  let authService: AuthService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [
        {
          provide: AuthService,
          useValue: {
            registerDoctor: jest.fn(),
            registerPatient: jest.fn(),
            login: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<AuthController>(AuthController);
    authService = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('doctorRegister', () => {
    it('should register a new doctor', async () => {
      const registerDto = {
        email: 'doctor@example.com',
        password: 'password123',
        name: 'Dr. Smith',
        specialty: 'Cardiology',
      };

      const expectedResult = {
        access_token: 'jwt_token',
        user: { id: '1', email: 'doctor@example.com', name: 'Dr. Smith', role: Role.DOCTOR },
      };

      jest.spyOn(authService, 'registerDoctor').mockResolvedValue(expectedResult);

      const result = await controller.doctorRegister(registerDto);
      expect(result).toEqual(expectedResult);
      expect(authService.registerDoctor).toHaveBeenCalledWith(registerDto);
    });
  });

  describe('doctorLogin', () => {
    it('should login a doctor', async () => {
      const loginDto = { email: 'doctor@example.com', password: 'password123' };

      const expectedResult = {
        access_token: 'jwt_token',
        user: { id: '1', email: 'doctor@example.com', name: 'Dr. Smith', role: Role.DOCTOR },
      };

      jest.spyOn(authService, 'login').mockResolvedValue(expectedResult);

      const result = await controller.doctorLogin(loginDto);
      expect(result).toEqual(expectedResult);
      expect(authService.login).toHaveBeenCalledWith(loginDto, Role.DOCTOR);
    });
  });

  describe('patientRegister', () => {
    it('should register a new patient', async () => {
      const registerDto = {
        email: 'patient@example.com',
        password: 'password123',
        name: 'Jane Doe',
        dateOfBirth: '1990-01-01',
      };

      const expectedResult = {
        access_token: 'jwt_token',
        user: { id: '2', email: 'patient@example.com', name: 'Jane Doe', role: Role.PATIENT },
      };

      jest.spyOn(authService, 'registerPatient').mockResolvedValue(expectedResult);

      const result = await controller.patientRegister(registerDto);
      expect(result).toEqual(expectedResult);
      expect(authService.registerPatient).toHaveBeenCalledWith(registerDto);
    });
  });

  describe('patientLogin', () => {
    it('should login a patient', async () => {
      const loginDto = { email: 'patient@example.com', password: 'password123' };

      const expectedResult = {
        access_token: 'jwt_token',
        user: { id: '2', email: 'patient@example.com', name: 'Jane Doe', role: Role.PATIENT },
      };

      jest.spyOn(authService, 'login').mockResolvedValue(expectedResult);

      const result = await controller.patientLogin(loginDto);
      expect(result).toEqual(expectedResult);
      expect(authService.login).toHaveBeenCalledWith(loginDto, Role.PATIENT);
    });
  });
});
