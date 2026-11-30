import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import type { RequestUser } from '../../common/interfaces/auth.interface.js';
import { CreateHabitDto } from '../dtos/habits.dto.js';
import { HabitsService } from '../service/habits.service.js';

@Controller('habits')
export class HabitsController {
  constructor(private readonly habitsService: HabitsService) {}

  @Post()
  createHabit(@Body() body: CreateHabitDto, @CurrentUser() user: RequestUser) {
    return this.habitsService.createHabit(body, user);
  }

  @Get()
  getHabits(@CurrentUser() user: RequestUser) {
    return this.habitsService.getHabits(user);
  }

  @Get(':id')
  getHabitById(@Param('id') id: string, @CurrentUser() user: RequestUser) {
    return this.habitsService.getHabitById(id, user);
  }
}
