import { Controller, Post, Body, UseGuards, Get, Req } from '@nestjs/common';
import { UsersService } from './users.service';
import { FirebaseAuthGuard } from 'src/auth/guards/firebase-auth.guard';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // Endpoint para sincronizar usuario después del registro en Firebase
  // Se llama automáticamente después de registrarse
  @Post('register')
  @UseGuards(FirebaseAuthGuard)
  async registerUser(@Req() req: any) {
    // El FirebaseAuthGuard ya se encargó de crear o encontrar el usuario en Prisma
    return req.user;
  }

  // Endpoint para obtener perfil del usuario actual
  @Get('profile')
  @UseGuards(FirebaseAuthGuard)
  async getProfile(@Req() req: any) {
    return req.user;
  }
}
