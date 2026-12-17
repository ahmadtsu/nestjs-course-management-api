import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Course, enDiscountType } from './entities/course.entity.js';
import { CreateCourseDto } from './dto/create-course.dto.js';
import { UpdateCourseDto } from './dto/update-course.dto.js';
import { calculateFinalPrice } from './course-price.utils.js';
import { Enrollment } from '../enrollments/entities/enrollment.entity.js';
import { toStudentResponse } from '../auth/sanitize.utils.js';

@Injectable()
export class CoursesService {
  constructor(
    @InjectRepository(Course)
    private courseRepo: Repository<Course>,

    @InjectRepository(Enrollment)
    private enrollmentRepo: Repository<Enrollment>,
  ) {}

  async create(createCourseDto: CreateCourseDto) {
    const newCourse = this.courseRepo.create(createCourseDto);

    this.checkDiscount(newCourse);

    const saved = await this.courseRepo.save(newCourse);

    return this.withFinalPrice(saved);
  }

  async findAll() {
    const courses = await this.courseRepo.find();
    return courses.map((course) => this.withFinalPrice(course));
  }

  async findOne(id: number) {
    const course = await this.findOrFail(id);
    return this.withFinalPrice(course);
  }

  async update(id: number, updateCourseDto: UpdateCourseDto) {
    const course = await this.findOrFail(id);
    Object.assign(course, updateCourseDto);
    this.checkDiscount(course);
    const saved = await this.courseRepo.save(course);

    return this.withFinalPrice(saved);
  }

  async remove(id: number) {
    const course = await this.findOrFail(id);
    return await this.courseRepo.remove(course);
  }

  async findEnrollments(id: number) {
    await this.findOne(id);

    const enrollments = await this.enrollmentRepo.find({
      where: { courseId: id },
      relations: { student: true },
    });

    return enrollments.map((enrollment) => ({
      ...enrollment,
      student: enrollment.student
        ? toStudentResponse(enrollment.student)
        : enrollment.student,
    }));
  }

  private checkDiscount(course: Course) {
    if (!course.discountType || course.discountType === enDiscountType.NONE) {
      course.discountType = enDiscountType.NONE;
      course.discountValue = 0;
      return;
    }

    if (
      course.discountType === enDiscountType.PERCENTAGE &&
      course.discountValue > 100
    ) {
      throw new BadRequestException(
        'Percentage discount cannot be more than 100',
      );
    }

    if (
      course.discountType === enDiscountType.FIXED &&
      course.discountValue > course.price
    ) {
      throw new BadRequestException(
        'Fixed discount cannot be greater than the course price',
      );
    }
  }

  private withFinalPrice(course: Course) {
    return {
      ...course,
      finalPrice: calculateFinalPrice(
        course.price,
        course.discountType,
        course.discountValue,
      ),
    };
  }

  private async findOrFail(id: number) {
    const course = await this.courseRepo.findOneBy({ id });
    if (!course) throw new NotFoundException(`Course with id ${id} not found`);
    return course;
  }
}
