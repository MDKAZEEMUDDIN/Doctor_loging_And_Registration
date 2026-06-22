/**
 * Entity: User — domain model stored in the database (in-memory).
 */
import { Role } from '../../common/enums/role.enum';

export class User {
  id!: string;
  email!: string;
  password!: string;
  name!: string;
  role!: Role;
  specialty?: string;
  dateOfBirth?: string;
  createdAt?: Date;
}

export type SafeUser = Omit<User, 'password'>;
