/**
 * Interface: JwtPayload — decoded JWT token fields.
 */
import { Role } from '../../common/enums/role.enum';

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
}
