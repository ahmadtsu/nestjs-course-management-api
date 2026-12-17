import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';
import { DataSource, Repository } from 'typeorm';
import { Student } from './entities/student.entity.js';
import {
  Enrollment,
  enEnrollmentStatus,
} from '../enrollments/entities/enrollment.entity.js';
import { InjectRepository } from '@nestjs/typeorm';
import { Admin } from '../admins/entities/admin.entity.js';
import { Role } from '../auth/entities/role.entity.js';
import * as bcrypt from 'bcrypt';
import { toStudentResponse } from '../auth/sanitize.utils.js';
import { type JwtPayload } from '../auth/decorators/current-user.decorator.js';

@Injectable()
export class StudentsService {
  constructor(
    @InjectRepository(Student) private studentRepo: Repository<Student>,
    @InjectRepository(Enrollment)
    private enrollmentRepo: Repository<Enrollment>,
    @InjectRepository(Admin) private adminRepo: Repository<Admin>,
    @InjectRepository(Role) private roleRepo: Repository<Role>,
    private dataSource: DataSource,
  ) {}

  private async ensureEmailUnique(email: string, ignoreStudentId?: number) {
    const existingAdmin = await this.adminRepo.findOneBy({ email });
    if (existingAdmin) throw new ConflictException('Email already exists');
    const existingStudent = await this.studentRepo.findOneBy({ email });
    if (existingStudent && existingStudent.id !== ignoreStudentId) {
      throw new ConflictException('Email already exists');
    }
  }

  async create(dto: CreateStudentDto) {
    await this.ensureEmailUnique(dto.email);
    const existingPhone = await this.studentRepo.findOneBy({
      phone: dto.phone,
    });
    if (existingPhone) throw new ConflictException('Phone already exists');

    const studentRole = await this.roleRepo.findOneByOrFail({
      name: 'student',
    });
    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const newStudent = this.studentRepo.create({
      name: dto.name,
      email: dto.email,
      phone: dto.phone,
      password: hashedPassword,
      refreshToken: null,
      roleId: studentRole.id,
    });
    return toStudentResponse(await this.studentRepo.save(newStudent));
  }

  async findAll() {
    const students = await this.studentRepo.find();
    return students.map(toStudentResponse);
  }

  async findOne(id: number, currentUser?: JwtPayload) {
    if (currentUser?.role === 'student' && currentUser.sub !== id) {
      throw new ForbiddenException(
        'You can only access your own student profile',
      );
    }

    const student = await this.studentRepo.findOneBy({ id });
    if (!student)
      throw new NotFoundException(`Student with id ${id} not found`);
    return toStudentResponse(student);
  }

  async update(id: number, dto: UpdateStudentDto, currentUser: JwtPayload) {
    if (currentUser.role === 'student') {
      if (currentUser.sub !== id) {
        throw new ForbiddenException(
          'You can only update your own student profile',
        );
      }
      if (dto.email !== undefined) {
        throw new BadRequestException('Students cannot update their email');
      }
    }

    const student = await this.studentRepo.findOneBy({ id });
    if (!student)
      throw new NotFoundException(`Student with id ${id} not found`);

    if (dto.email && dto.email !== student.email) {
      await this.ensureEmailUnique(dto.email, id);
    }

    if (dto.phone && dto.phone !== student.phone) {
      const existingPhone = await this.studentRepo.findOneBy({
        phone: dto.phone,
      });
      if (existingPhone && existingPhone.id !== id) {
        throw new ConflictException('Phone already exists');
      }
    }

    Object.assign(student, dto);
    return toStudentResponse(await this.studentRepo.save(student));
  }

  async remove(id: number) {
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      const student = await queryRunner.manager.findOneBy(Student, { id });
      if (!student) {
        throw new NotFoundException(`Student with id ${id} not found`);
      }

      // 1. Cancel any active enrollments and delete related enrollment records inside the transaction
      await queryRunner.manager.update(
        Enrollment,
        { studentId: id, status: enEnrollmentStatus.ACTIVE },
        { status: enEnrollmentStatus.CANCELLED },
      );
      await queryRunner.manager.delete(Enrollment, { studentId: id });

      // 2. Delete the student
      await queryRunner.manager.remove(Student, student);

      await queryRunner.commitTransaction();
    } catch (error) {
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }

  async findEnrollments(id: number, currentUser: JwtPayload) {
    await this.findOne(id, currentUser);
    return await this.enrollmentRepo.find({
      where: { studentId: id },
      relations: { course: true },
    });
  }
}
