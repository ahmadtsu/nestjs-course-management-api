import {
  Injectable,
  ConflictException,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { CreateEnrollmentDto } from './dto/create-enrollment.dto.js';
import { UpdateEnrollmentDto } from './dto/update-enrollment.dto.js';
import {
  Enrollment,
  enEnrollmentStatus,
} from './entities/enrollment.entity.js';
import { Student } from '../students/entities/student.entity.js';
import { Course } from '../courses/entities/course.entity.js';
import { calculateFinalPrice } from '../courses/course-price.utils.js';
import { type JwtPayload } from '../auth/decorators/current-user.decorator.js';

@Injectable()
export class EnrollmentsService {
  constructor(
    @InjectRepository(Enrollment)
    private enrollmentRepo: Repository<Enrollment>,
    private dataSource: DataSource,
  ) {}

  async create(
    createEnrollmentDto: CreateEnrollmentDto,
    currentUser: JwtPayload,
  ) {
    const { courseId } = createEnrollmentDto;
    let studentId: number;

    if (currentUser.role === 'student') {
      if (
        createEnrollmentDto.studentId !== undefined &&
        createEnrollmentDto.studentId !== currentUser.sub
      ) {
        throw new ForbiddenException('Students can only enroll themselves');
      }
      studentId = currentUser.sub;
    } else {
      if (!createEnrollmentDto.studentId) {
        throw new BadRequestException('studentId is required');
      }
      studentId = createEnrollmentDto.studentId;
    }

    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      // 1. Check student exists
      const student = await queryRunner.manager.findOneBy(Student, {
        id: studentId,
      });
      if (!student) {
        throw new NotFoundException(`Student with id ${studentId} not found`);
      }

      // 2. Check course exists and is active
      const course = await queryRunner.manager.findOneBy(Course, {
        id: courseId,
      });
      if (!course) {
        throw new NotFoundException(`Course with id ${courseId} not found`);
      }
      if (!course.isActive) {
        throw new BadRequestException('Cannot enroll in an inactive course');
      }

      // 3. Check no duplicate active enrollment
      const existing = await queryRunner.manager.findOneBy(Enrollment, {
        studentId,
        courseId,
        status: enEnrollmentStatus.ACTIVE,
      });
      if (existing) {
        throw new ConflictException(
          'Student is already enrolled in this course',
        );
      }

      // 4. Insert enrollment with server-calculated final price
      const finalPrice = calculateFinalPrice(
        course.price,
        course.discountType,
        course.discountValue,
      );

      const newEnrollment = queryRunner.manager.create(Enrollment, {
        studentId,
        courseId,
        priceAtEnrollment: finalPrice,
      });

      const saved = await queryRunner.manager.save(Enrollment, newEnrollment);
      await queryRunner.commitTransaction();
      return saved;
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findAll() {
    return await this.enrollmentRepo.find();
  }

  async findOne(id: number, currentUser?: JwtPayload) {
    const enrollment = await this.enrollmentRepo.findOneBy({ id });

    if (currentUser?.role === 'student') {
      if (!enrollment || enrollment.studentId !== currentUser.sub) {
        throw new ForbiddenException(
          'You can only access your own enrollments',
        );
      }
    }

    if (!enrollment) {
      throw new NotFoundException(`Enrollment with id ${id} does not exist`);
    }

    return enrollment;
  }

  async update(
    id: number,
    updateEnrollmentDto: UpdateEnrollmentDto,
    currentUser: JwtPayload,
  ) {
    const enrollment = await this.findOne(id, currentUser);

    if (
      currentUser.role === 'student' &&
      updateEnrollmentDto.status !== enEnrollmentStatus.CANCELLED
    ) {
      throw new ForbiddenException(
        'Students can only cancel their own enrollment',
      );
    }

    if (
      enrollment.status !== enEnrollmentStatus.ACTIVE &&
      updateEnrollmentDto.status === enEnrollmentStatus.ACTIVE
    ) {
      await this.checkNotEnrolled(enrollment.studentId, enrollment.courseId);
    }

    Object.assign(enrollment, updateEnrollmentDto);
    return await this.enrollmentRepo.save(enrollment);
  }

  async remove(id: number) {
    const enrollment = await this.findOne(id);
    return await this.enrollmentRepo.remove(enrollment);
  }

  private async checkNotEnrolled(studentId: number, courseId: number) {
    const existing = await this.enrollmentRepo.findOneBy({
      studentId,
      courseId,
      status: enEnrollmentStatus.ACTIVE,
    });
    if (existing) {
      throw new ConflictException('Student is already enrolled in this course');
    }
  }
}
