import { Module } from '@nestjs/common';
import { EnrollmentsService } from './enrollments.service.js';
import { EnrollmentsController } from './enrollments.controller.js';
import { TypeOrmModule} from '@nestjs/typeorm'
import { Enrollment } from './entities/enrollment.entity.js'
import { Student } from '../students/entities/student.entity.js'
import { Course } from '../courses/entities/course.entity.js'
import { StudentsModule } from '../students/students.module.js'
import { CoursesModule } from '../courses/courses.module.js'

@Module({
  imports: [
    TypeOrmModule.forFeature([Enrollment]),
    StudentsModule,
    CoursesModule,
],
  controllers: [EnrollmentsController],
  providers: [EnrollmentsService],
})
export class EnrollmentsModule {}
