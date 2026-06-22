/**
 * Controller: PatientController — patient profile (JWT + patient role).
 */
import { Controller, Get, UseGuards } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../auth/decorators/roles.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { Role } from '../common/enums/role.enum';
import { SafeUser } from '../users/entities/user.entity';
import { PatientService } from '../services/patient.service';

@ApiTags('Patient')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.PATIENT)
@Controller('patient')
export class PatientController {
  constructor(private patientService: PatientService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get logged-in patient profile and appointments' })
  getProfile(@CurrentUser() user: SafeUser) {
    return this.patientService.getProfile(user);
  }
}
