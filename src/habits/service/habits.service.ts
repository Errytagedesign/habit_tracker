import { Injectable } from '@nestjs/common';
import { RequestUser } from '../../common/interfaces/auth.interface.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateHabitDto } from '../dtos/habits.dto.js';

@Injectable()
export class HabitsService {
  constructor(private readonly prisma: PrismaService) {}

  async createHabit(body: CreateHabitDto, user: RequestUser) {
    // Implementation for creating a habit

    return this.prisma.habit.create({
      data: {
        title: body.title,
        description: body.description,
        frequency: body.frequency,
        userId: user.id,
      },
    });
  }

  updateHabit(body: CreateHabitDto, user: RequestUser) {
    // Implementation for updating a habit
  }

  async getHabits(user: RequestUser) {
    // Implementation for retrieving habits

    const habits = await this.prisma.habit.findMany({
      where: {
        userId: user.id,
      },
    });

    return { habits };
  }

  async getHabitById(id: string, user: RequestUser) {
    const habit = await this.prisma.habit.findUnique({
      where: {
        id: id,
        userId: user.id,
      },
    });

    return { habit };
  }

  deleteHabit(id: string, user: RequestUser) {
    // Implementation for deleting a habit
  }
}
