import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { SeedService } from './seed.service.js';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';
import { Role } from './entities/role.entity.js';
import { Permission } from './entities/permission.entity.js';
import { Admin } from '../admins/entities/admin.entity.js';
import { Student } from '../students/entities/student.entity.js';

@Module({
  imports: [
    TypeOrmModule.forFeature([Role, Permission, Admin, Student]),
    JwtModule.registerAsync({
      global: true,
      useFactory: () => ({
        secret: process.env.JWT_SECRET || 'dev-secret-key',
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [SeedService, AuthService],
})
export class AuthModule {}
