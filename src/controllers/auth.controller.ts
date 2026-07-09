import { Body, Controller, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Role } from '../common/enums/role.enum';
import { LoginDto } from '../auth/dto/login.dto';
import { RegisterDoctorDto } from '../auth/dto/register-doctor.dto';
import { RegisterPatientDto } from '../auth/dto/register-patient.dto';
import { AuthService } from '../services/auth.service';
import { Public } from '../auth/decorators/public.decorator';

@ApiTags('Auth')
@ApiBearerAuth()
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Public()
  @Post('doctor/register')
  @ApiOperation({ summary: 'Register a new doctor' })
  doctorRegister(@Body() dto: RegisterDoctorDto) {
    return this.authService.registerDoctor(dto);
  }

  @Public()
  @Post('doctor/login')
  @ApiOperation({ summary: 'Doctor login — returns JWT' })
  doctorLogin(@Body() dto: LoginDto) {
    return this.authService.login(dto, Role.DOCTOR);
  }

  @Public()
  @Post('patient/register')
  @ApiOperation({ summary: 'Register a new patient' })
  patientRegister(@Body() dto: RegisterPatientDto) {
    return this.authService.registerPatient(dto);
  }

  @Public()
  @Post('patient/login')
  @ApiOperation({ summary: 'Patient login — returns JWT' })
  patientLogin(@Body() dto: LoginDto) {
    return this.authService.login(dto, Role.PATIENT);
  }
}