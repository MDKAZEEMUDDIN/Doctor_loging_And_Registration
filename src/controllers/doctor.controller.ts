/**
 * Controller: DoctorController — doctor profile (JWT + doctor role).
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
import { DoctorService } from '../services/doctor.service';

@ApiTags('Doctor')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.DOCTOR)
@Controller('doctor')
export class DoctorController {
  constructor(private doctorService: DoctorService) {}

  @Get('profile')
  @ApiOperation({ summary: 'Get logged-in doctor profile and appointments' })
  getProfile(@CurrentUser() user: SafeUser) {
    return this.doctorService.getProfile(user);
  }
}
