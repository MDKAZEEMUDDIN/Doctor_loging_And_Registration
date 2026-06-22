/**
 * Module: UsersModule — global user storage, repository, and service.
 */
import { Global, Module } from '@nestjs/common';
import { UsersRepository } from '../repositories/users.repository';
import { UsersService } from '../services/users.service';

@Global()
@Module({
  providers: [UsersRepository, UsersService],
  exports: [UsersRepository, UsersService],
})
export class UsersModule {}
