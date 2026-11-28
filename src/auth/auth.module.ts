import { Module } from '@nestjs/common';
import { HasherService } from '../shared/services/hasher.service.js';
import { AuthController } from './controllers/auth.controller.js';
import { AuthService } from './services/auth.service.js';

@Module({
  controllers: [AuthController],
  providers: [AuthService, HasherService],
})
export class AuthModule {}
