import { IsEnum, IsNotEmpty, IsString } from 'class-validator';
import { Frequency } from '../../generated/prisma/browser.js';

export class CreateHabitDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  description?: string;

  @IsEnum(Frequency)
  frequency: Frequency;
}
