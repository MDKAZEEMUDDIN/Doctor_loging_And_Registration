/**
 * Repository: AppointmentsRepository — in-memory appointment data access.
 */
import { Injectable, OnModuleInit } from '@nestjs/common';
import { AppointmentStatus } from '../common/enums/appointment-status.enum';
import { Appointment } from '../appointments/entities/appointment.entity';

@Injectable()
export class AppointmentsRepository implements OnModuleInit {
  private appointments: Appointment[] = [];

  onModuleInit() {
    const now = new Date();
    this.appointments = [
      {
        id: '1',
        doctorId: '1',
        patientId: '2',
        appointmentDate: '2026-06-01',
        time: '10:00 AM',
        reason: 'Cardiology checkup',
        status: AppointmentStatus.SCHEDULED,
        createdAt: now,
        updatedAt: now,
      },
    ];
  }

  findAll(): Appointment[] {
    return [...this.appointments];
  }

  findByDoctorId(doctorId: string): Appointment[] {
    return this.appointments.filter((a) => a.doctorId === doctorId);
  }

  findByPatientId(patientId: string): Appointment[] {
    return this.appointments.filter((a) => a.patientId === patientId);
  }

  findById(id: string): Appointment | undefined {
    return this.appointments.find((a) => a.id === id);
  }

  create(appointment: Appointment): Appointment {
    this.appointments.push(appointment);
    return appointment;
  }

  update(id: string, data: Partial<Appointment>): Appointment | undefined {
    const appointment = this.findById(id);
    if (!appointment) {
      return undefined;
    }
    Object.assign(appointment, data, { updatedAt: new Date() });
    return appointment;
  }

  delete(id: string): boolean {
    const lengthBefore = this.appointments.length;
    this.appointments = this.appointments.filter((a) => a.id !== id);
    return this.appointments.length < lengthBefore;
  }
}
