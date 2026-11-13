import { Module } from '@nestjs/common';
import { SeedService } from './seed.service.js';
import { AuthService } from './auth.service.js';

@Module({
  providers: [SeedService, AuthService]
})
export class AuthModule {}
