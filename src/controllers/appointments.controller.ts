/**
 * Controller: AppointmentsController — CRUD HTTP routes for appointments.
 */
import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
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
import { SafeUser } from '../entities/user.entity';
import { CreateAppointmentDto } from '../appointments/dto/create-appointment.dto';
import { UpdateAppointmentDto } from '../appointments/dto/update-appointment.dto';
import { AppointmentsService } from '../services/appointments.service';

@ApiTags('Appointments')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(Role.DOCTOR, Role.PATIENT)
@Controller('appointments')
export class AppointmentsController {
  constructor(private appointmentsService: AppointmentsService) { }

  @Post()
  @ApiOperation({ summary: 'Create appointment (doctor or patient)' })
  create(
    @Body() dto: CreateAppointmentDto,
    @CurrentUser() user: SafeUser,
  ) {
    return this.appointmentsService.create(dto, user);
  }

  @Get()
  @ApiOperation({ summary: 'List appointments for logged-in user' })
  findAll(@CurrentUser() user: SafeUser) {
    return this.appointmentsService.findAll(user);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get appointment by id' })
  findOne(@Param('id') id: string, @CurrentUser() user: SafeUser) {
    return this.appointmentsService.findOne(parseInt(id), user);
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update appointment' })
  update(
    @Param('id') id: string,
    @Body() dto: UpdateAppointmentDto,
    @CurrentUser() user: SafeUser,
  ) {
    return this.appointmentsService.update(parseInt(id), dto, user);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete appointment' })
  remove(@Param('id') id: string, @CurrentUser() user: SafeUser) {
    return this.appointmentsService.remove(parseInt(id), user);
  }
}
