import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common';
import { Throttle, ThrottlerGuard } from '@nestjs/throttler';
import type { LoginResponse } from '@cafeteria/shared';
import { AuthService } from './auth.service.js';
import { LoginDto } from './login.dto.js';

// El tope es por correo y no por IP: la web llama a la API desde un solo servidor. Así, insistir con
// otros correos no deja fuera al admin. El guard corre antes de validar, por eso el body puede ser cualquier cosa.
const porCorreo = (req: Record<string, any>): string => String(req.body?.email ?? '').trim().toLowerCase();

@Controller('auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 10, ttl: 60_000, getTracker: porCorreo } })
  @Post('login')
  @HttpCode(200)
  login(@Body() dto: LoginDto): Promise<LoginResponse> {
    return this.auth.login(dto.email, dto.password);
  }
}
