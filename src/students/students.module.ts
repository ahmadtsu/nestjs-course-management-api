import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { StudentsService } from './students.service.js';
import { StudentsController } from './students.controller.js';
import { Student } from './entities/student.entity.js';
import { Enrollment } from '../enrollments/entities/enrollment.entity.js'
import { CoursesModule } from '../courses/courses.module.js'

@Module({
  imports: [
    TypeOrmModule.forFeature([Student, Enrollment]),
    CoursesModule,
  ],
  controllers: [StudentsController],
  providers: [StudentsService],
  exports: [StudentsService]
})
export class StudentsModule {}
