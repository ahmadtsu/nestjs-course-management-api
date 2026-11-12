import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm'
import { AdminsService } from './admins.service.js';
import { AdminsController } from './admins.controller.js';
import { Admin } from './entities/admin.entity.js';

@Module({
  imports: [TypeOrmModule.forFeature([Admin])],
  controllers: [AdminsController],
  providers: [AdminsService],
})
export class AdminsModule {}
