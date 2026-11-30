import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../../common/decorators/current-user.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { ResponseMessage } from '../../common/decorators/response-message.decorator.js';
import { PaginationQueryDto } from '../../common/utils/pagination.util.js';
import { LoginUserDto, RegisterUserDto } from '../dto/auth-dto.js';
import { AuthService } from '../services/auth.service.js';

@ResponseMessage('Users fetched successfully')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  // Add a route for user registration
  @Post('register')
  async registerUser(@Body() registerUserDto: RegisterUserDto) {
    return this.authService.registerUser(registerUserDto);
  }

  // Add a route for user login
  @Public()
  @Post('login')
  async loginUser(@Body() loginUserDto: LoginUserDto) {
    return this.authService.loginUser(loginUserDto);
  }

  // Add a route for fetching all users with pagination
  @Get('users')
  findAll(@Query() paginationQuery: PaginationQueryDto) {
    return this.authService.findAll(paginationQuery); // returns paginate(users, total, page, limit)
  }

  // Add a route for fetching a single user by ID
  @Get('me')
  getProfile(@CurrentUser() user: any) {
    return this.authService.getProfile(user);
  }
}
