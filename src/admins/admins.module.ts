import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminsService } from './admins.service.js';
import { AdminsController } from './admins.controller.js';
import { Admin } from './entities/admin.entity.js';
import { Student } from '../students/entities/student.entity.js';
import { Role } from '../auth/entities/role.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Admin, Student, Role])],
  controllers: [AdminsController],
  providers: [AdminsService],
  exports: [AdminsService],
})
export class AdminsModule {}
