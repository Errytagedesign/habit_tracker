import {
  Body,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { HasherService } from '../../shared/services/hasher.service.js';
import { LoginUserDto, RegisterUserDto } from '../dto/auth-dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hasher: HasherService,
  ) {}

  async registerUser(@Body() registerUserDto: RegisterUserDto) {
    // 1. Check if email already exists
    const userExists = await this.prisma.user.findUnique({
      where: { email: registerUserDto.email },
    });

    if (userExists) {
      throw new ConflictException('Email already exists');
    }

    // 2. Hash the password
    const hashedPassword = await this.hasher.hash(registerUserDto.password);

    // 3. Save user and return only safe fields (excludes password automatically)
    const user = await this.prisma.user.create({
      data: {
        fullName: registerUserDto.fullName,
        email: registerUserDto.email,
        password: hashedPassword,
      },
    });

    return user;
  }

  async loginUser(@Body() loginUserDto: LoginUserDto) {
    // 1. Find user by email

    const user = await this.prisma.user.findUnique({
      where: { email: loginUserDto.email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid email or password');
    }

    // 2. Check if password matches
    const isPasswordValid = await this.hasher.compare(
      loginUserDto.password,
      user.password,
    );

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password');
    }

    return user;
  }
}
