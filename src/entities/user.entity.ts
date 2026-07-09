/**
 * Entity: User — doctor or patient account stored in PostgreSQL.
 */
import {
  Column,
  CreateDateColumn,
  Entity,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Role } from '../common/enums/role.enum';
import { Appointment } from './appointment.entity';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('increment')
  id!: number;

  @Column({ unique: true })
  email!: string;

  @Column()
  password!: string;

  @Column()
  name!: string;

  @Column({
    type: 'enum',
    enum: Role,
  })
  role!: Role;

  @Column({ nullable: true })
  specialty?: string;

  @Column({ name: 'date_of_birth', type: 'date', nullable: true })
  dateOfBirth?: string;

  @CreateDateColumn({ name: 'created_at' })
  createdAt?: Date;

  @OneToMany(() => Appointment, (appointment) => appointment.doctor)
  doctorAppointments?: Appointment[];

  @OneToMany(() => Appointment, (appointment) => appointment.patient)
  patientAppointments?: Appointment[];
}

export type SafeUser = Omit<User, 'password'>;
