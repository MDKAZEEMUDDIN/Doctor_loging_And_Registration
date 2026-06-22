/**
 * Guard: JwtAuthGuard — requires a valid JWT Bearer token on the request.
 */
import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
