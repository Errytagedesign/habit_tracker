import { Module } from '@nestjs/common';
import { HabitsService } from './service/habits.service.js';

@Module({
  imports: [],
  providers: [HabitsService],
  exports: [HabitsService],
})
export class HabitsModule {}
