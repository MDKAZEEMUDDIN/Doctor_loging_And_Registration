/**
 * Module: EntitiesModule — registers TypeORM entities for PostgreSQL.
 */
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Appointment } from './appointment.entity';
import { User } from './user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Appointment])],
  exports: [TypeOrmModule],
})
export class EntitiesModule {}
