import { Injectable , ConflictException, NotFoundException, BadRequestException} from '@nestjs/common'
import { InjectRepository } from '@nestjs/typeorm'
import { Repository } from 'typeorm'
import { CreateEnrollmentDto } from './dto/create-enrollment.dto.js';
import { UpdateEnrollmentDto } from './dto/update-enrollment.dto.js';
import { Enrollment, enEnrollmentStatus } from './entities/enrollment.entity.js'
import { StudentsService } from '../students/students.service.js'
import { CoursesService } from '../courses/courses.service.js'

@Injectable()
export class EnrollmentsService {
  constructor(
    @InjectRepository(Enrollment) private enrollmentRepo: Repository<Enrollment>,
    private studentsService: StudentsService,
    private coursesService: CoursesService
  ) {}

   async create(createEnrollmentDto: CreateEnrollmentDto) {
    const { studentId, courseId } = createEnrollmentDto;

    // Check if course id is already usd
    await this.studentsService.findOne(studentId)

    // check if course is active
    const course = await this.coursesService.findOne(courseId);
    if (!course.isActive) {
      throw new BadRequestException('Cannot enroll in an inactive course');
    }

    await this.checkNotEnrolled(studentId, courseId);

    const newEnrollment = this.enrollmentRepo.create({
      studentId,
      courseId,
      priceAtEnrollment: course.finalPrice,
    })

    return await this.enrollmentRepo.save(newEnrollment);
  }

  async findAll() {
    return await this.enrollmentRepo.find();
  }

  async findOne(id: number) {
    const enrollment = await this.enrollmentRepo.findOneBy({id})
    if (!enrollment)
    {
      throw new NotFoundException(`Enrollment with id ${id} does not exist`);
    }

    return enrollment;
  }

  async update(id: number, updateEnrollmentDto: UpdateEnrollmentDto) {
    const enrollment = await this.findOne(id);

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
    const existing = await this.enrollmentRepo.findOneBy({ studentId, courseId , status: enEnrollmentStatus.ACTIVE});
    if (existing) {
      throw new ConflictException('Student is already enrolled in this course');
    }
  }
}
