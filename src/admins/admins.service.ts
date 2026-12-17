import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Admin } from './entities/admin.entity.js';
import { CreateAdminDto } from './dto/create-admin.dto.js';
import { UpdateAdminDto } from './dto/update-admin.dto.js';
import { Student } from '../students/entities/student.entity.js';
import { Role } from '../auth/entities/role.entity.js';
import * as bcrypt from 'bcrypt';
import { toAdminResponse } from '../auth/sanitize.utils.js';
import { type JwtPayload } from '../auth/decorators/current-user.decorator.js';

@Injectable()
export class AdminsService {
  constructor(
    @InjectRepository(Admin) private adminRepo: Repository<Admin>,
    @InjectRepository(Student) private studentRepo: Repository<Student>,
    @InjectRepository(Role) private roleRepo: Repository<Role>,
  ) {}

  private async ensureEmailUnique(email: string, ignoreAdminId?: number) {
    const existingAdmin = await this.adminRepo.findOneBy({ email });

    if (existingAdmin && existingAdmin.id !== ignoreAdminId) {
      throw new ConflictException('Email already in use');
    }

    const existingStudent = await this.studentRepo.findOneBy({ email });
    if (existingStudent) {
      throw new ConflictException('Email already in use');
    }
  }

  async create(dto: CreateAdminDto) {
    await this.ensureEmailUnique(dto.email);

    const adminRole = await this.roleRepo.findOneBy({ name: 'admin' });
    if (!adminRole) {
      throw new NotFoundException('Admin role not found');
    }

    const hashedPassword = await bcrypt.hash(dto.password, 10);

    const newAdmin = this.adminRepo.create({
      name: dto.name,
      email: dto.email,
      password: hashedPassword,
      refreshToken: null,
      roleId: adminRole.id,
    });
    return toAdminResponse(await this.adminRepo.save(newAdmin));
  }

  async findAll() {
    const admins = await this.adminRepo.find();

    return admins.map(toAdminResponse);
  }

  async findOne(id: number) {
    const admin = await this.adminRepo.findOneBy({ id });
    if (!admin) {
      throw new NotFoundException(`Admin with ID ${id} not found`);
    }

    return toAdminResponse(admin);
  }

  async update(id: number, dto: UpdateAdminDto) {
    const admin = await this.adminRepo.findOneBy({ id });
    if (!admin) throw new NotFoundException(`Admin with ID ${id} not found`);

    if (dto.email && dto.email !== admin.email) {
      await this.ensureEmailUnique(dto.email, id);
    }

    Object.assign(admin, dto);

    return toAdminResponse(await this.adminRepo.save(admin));
  }

  async remove(id: number, currentUser: JwtPayload) {
    if (currentUser.role === 'admin' && currentUser.sub === id) {
      throw new ForbiddenException('An admin cannot delete their own account');
    }

    const admin = await this.adminRepo.findOneBy({ id });
    if (!admin) throw new NotFoundException(`Admin with Id {id} not found`);
    await this.adminRepo.remove(admin);
  }
}
