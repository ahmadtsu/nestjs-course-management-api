import { Injectable, NotFoundException , ConflictException} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm'
import { Admin } from './entities/admin.entity.js'
import { CreateAdminDto } from './dto/create-admin.dto.js';
import { UpdateAdminDto } from './dto/update-admin.dto.js';

@Injectable()
export class AdminsService {

  constructor(
    @InjectRepository(Admin)
    private adminRepo: Repository<Admin>,
  ) {}

  async create(createAdminDto: CreateAdminDto) {
    const existing = await this.adminRepo.findOneBy({ email: createAdminDto.email })
    if (existing) {
      throw new ConflictException('Admin with this email already exists');
    }

    const newAdmin = this.adminRepo.create(createAdminDto);
    return await this.adminRepo.save(newAdmin);
  }

  async findAll() {
    return await this.adminRepo.find();
  }

  async findOne(id: number) {
    const admin = await this.adminRepo.findOneBy({ id });
    if (!admin) {
      throw new NotFoundException(`Admin with ID ${id} not found`);
    }

    return admin;
  }

  async update(id: number, updateAdminDto: UpdateAdminDto) {
    const admin = await this.findOne(id);
    Object.assign(admin, updateAdminDto);

    return await this.adminRepo.save(admin);
  }

  async remove(id: number) {
    const admin = await this.findOne(id);
    await this.adminRepo.remove(admin);
  }
}
