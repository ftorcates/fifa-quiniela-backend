import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import * as admin from 'firebase-admin';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class FirebaseAuthGuard implements CanActivate {
    constructor(private usersService: UsersService) {}
    
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    
    console.log('[canActivate] Iniciando validación de Firebase...');
    
    // 1. Extraemos el token del header "Authorization: Bearer <token>"
    const authHeader = request.headers.authorization;
    
    if (!authHeader) {
      throw new UnauthorizedException('No se proporcionó un token de acceso');
    }

    const [bearer, token] = authHeader.split(' ');
    if (bearer !== 'Bearer' || !token) {
      throw new UnauthorizedException('Formato de token inválido');
    }

    try {
      console.log('[canActivate] Verificando token con Firebase...');
      
      // 2. Verificamos el token con Firebase
      const decodedToken = await admin.auth().verifyIdToken(token);
      
      // 3. Inyectamos los datos del usuario en la request
      // Esto elimina la necesidad de usar "hardcoded-user-id"
      // AQUÍ SE LLAMA: Vinculamos Firebase con nuestra DB local
      console.log('[canActivate] Buscando o creando usuario...');
      
      const user = await this.usersService.findOrCreateUser({
        uid: decodedToken.uid,
        email: decodedToken.email || 'unknown@email.com',
        name: decodedToken.name || (decodedToken.email ? decodedToken.email.split('@')[0] : 'Usuario'),
        displayName: decodedToken.name, // El nombre del perfil
        picture: decodedToken.picture
      });

      console.log('[canActivate] Usuario procesado exitosamente:', user);
      request.user = user;
      
      return true;
    } catch (error) {
      console.error('[canActivate] Error en verificación de token:', error);
      throw new UnauthorizedException('Token de Firebase inválido o expirado');
    }
  }
}