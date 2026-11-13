import { Module } from '@nestjs/common';
import { SeedService } from './seed.service.js';
import { AuthService } from './auth.service.js';
import { AuthController } from './auth.controller.js';

@Module({
  providers: [SeedService, AuthService],
  controllers: [AuthController]
})
export class AuthModule {}
