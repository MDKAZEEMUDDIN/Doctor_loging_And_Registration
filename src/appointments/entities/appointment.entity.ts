/**
 * Entity: Appointment — booking between a doctor and a patient.
 */
import { AppointmentStatus } from '../../common/enums/appointment-status.enum';

export class Appointment {
  id!: string;
  doctorId!: string;
  patientId!: string;
  appointmentDate!: string;
  time!: string;
  reason!: string;
  status!: AppointmentStatus;
  createdAt!: Date;
  updatedAt!: Date;
}
