import {
  Body,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { RequestUser } from '../../common/interfaces/auth.interface.js';
import { getJWTExpirationISO } from '../../common/utils/date.util.js';
import {
  paginate,
  PaginationQueryDto,
} from '../../common/utils/pagination.util.js';
import { PrismaService } from '../../prisma/prisma.service.js';
import { HasherService } from '../../shared/services/hasher.service.js';
import { LoginUserDto, RegisterUserDto } from '../dto/auth-dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly hasher: HasherService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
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
    const jwtExp = this.config.get<string>('JWT_EXPIRES_IN')!;
    const expiresAt = getJWTExpirationISO(jwtExp);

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

    const payload = {
      sub: user.id,
      email: user.email,
    };

    return {
      access_token: this.jwtService.sign(payload),
      user: { id: user.id, email: user.email, fullName: user.fullName },
      expiresAt,
    };
  }

  async getProfile(user: RequestUser) {
    return user;
  }

  async findAll({ page, limit }: PaginationQueryDto) {
    console.log({ page, limit });
    const skip = (page - 1) * limit;

    const [users, totalItems] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: { id: true, fullName: true, email: true, createdAt: true },
      }),
      this.prisma.user.count(),
    ]);

    const result = paginate(users, totalItems, page, limit);

    return {
      users: result?.items,
      pagination: result?.meta,
    };
  }
}
