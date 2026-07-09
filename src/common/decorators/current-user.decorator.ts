/**
 * Decorator: CurrentUser — injects the authenticated user from the JWT request.
 */
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { SafeUser } from '../../entities/user.entity';

export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): SafeUser => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
