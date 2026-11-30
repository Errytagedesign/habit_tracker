import {
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '@nestjs/passport';
import { IS_PUBLIC_KEY } from '../../common/decorators/public.decorator.js';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  constructor(private readonly reflector: Reflector) {
    super();
  }
  // this get checks if the route is marked as public using the custom decorator
  // if it is public, the guard allows access without authentication
  canActivate(context: ExecutionContext) {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (isPublic) {
      return true;
    }

    return super.canActivate(context);
  }

  //this handleRequest method will override the default behavior of the AuthGuard functiona with same name
  //and also gain access to the authentication info such as the user and any errors
  // this handles the request after the guard has authenticated the user
  // it checks for errors and token expiration, and throws appropriate exceptions
  handleRequest(err: any, user: any, info: any) {
    if (err || !user) {
      if (
        info &&
        (info.name === 'TokenExpiredError' || info.message === 'jwt expired')
      ) {
        throw new UnauthorizedException(
          'Your session has expired. Please log in again.',
        );
      }
      throw err || new UnauthorizedException('Please log in to continue.');
    }
    return user;
  }
}
