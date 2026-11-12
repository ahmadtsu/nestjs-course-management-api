import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { CreateStudentDto } from './dto/create-student.dto.js';
import { UpdateStudentDto } from './dto/update-student.dto.js';
import { Repository } from 'typeorm';
import { Student } from './entities/student.entity.js'
import { Enrollment } from '../enrollments/entities/enrollment.entity.js'
import { InjectRepository } from '@nestjs/typeorm';


@Injectable()
export class StudentsService {

  constructor(
    @InjectRepository(Student) private studentRepo: Repository<Student>,
    @InjectRepository(Enrollment) private enrollmentRepo: Repository<Enrollment>,  
  ) {}

  async create(createStudentDto: CreateStudentDto) {
    const existing = await this.studentRepo.findOneBy([
      {email: createStudentDto.email},
      {phone: createStudentDto.phone},
    ])

    if (existing) {
      throw new ConflictException('Student with this email or phone already exists');
    }

    const newStudent = this.studentRepo.create(createStudentDto);
    return await this.studentRepo.save(newStudent);
  }

  async findAll() {
    return await this.studentRepo.find();
  }

  async findOne(id: number) {
    const student = await this.studentRepo.findOneBy({ id });
    if (!student)
    {
      throw new NotFoundException(`Student with id ${id} not found`);
    }

    return student;
  }

  async update(id: number, updateStudentDto: UpdateStudentDto) {
    const student = await this.findOne(id);
    Object.assign(student, updateStudentDto);
    return await this.studentRepo.save(student);
  }

  async remove(id: number) {
    const student = await this.findOne(id);
    await this.studentRepo.remove(student);
  }

  async findEnrollments(id: number) {
    await this.findOne(id);

    return await this.enrollmentRepo.find({
      where: {studentId: id},
      relations: { course: true },
    })
  }
}
