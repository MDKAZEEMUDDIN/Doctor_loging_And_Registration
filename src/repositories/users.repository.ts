/**
 * Repository: UsersRepository — in-memory user data access.
 */
import { Injectable } from '@nestjs/common';
import { Role } from '../common/enums/role.enum';
import { User } from '../users/entities/user.entity';

@Injectable()
export class UsersRepository {
  private users: User[] = [];

  setUsers(users: User[]): void {
    this.users = users;
  }

  findAll(): User[] {
    return [...this.users];
  }

  findByEmail(email: string): User | undefined {
    return this.users.find((u) => u.email === email);
  }

  findById(id: string): User | undefined {
    return this.users.find((u) => u.id === id);
  }

  findByRole(role: Role): User[] {
    return this.users.filter((u) => u.role === role);
  }

  create(user: Omit<User, 'id' | 'createdAt'>): User {
    const newUser: User = {
      ...user,
      id: String(this.users.length + 1),
      createdAt: new Date(),
    };
    this.users.push(newUser);
    return newUser;
  }
}
