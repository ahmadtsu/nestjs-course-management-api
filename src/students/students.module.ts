import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentsService } from './students.service.js';
import { StudentsController } from './students.controller.js';
import { Student } from './entities/student.entity.js';
import { Enrollment } from '../enrollments/entities/enrollment.entity.js';
import { CoursesModule } from '../courses/courses.module.js';
import { Admin } from '../admins/entities/admin.entity.js';
import { Role } from '../auth/entities/role.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Student, Enrollment, Admin, Role]),
    CoursesModule,
  ],
  controllers: [StudentsController],
  providers: [StudentsService],
  exports: [StudentsService],
})
export class StudentsModule {}
