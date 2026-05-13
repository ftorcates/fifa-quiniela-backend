import { Injectable } from "@nestjs/common";
import { PrismaService } from "src/prisma/prisma.service";

// users.service.ts
@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async findOrCreateUser(firebaseUser: any) {
    const { uid, email, name, displayName, picture } = firebaseUser;

    console.log('[findOrCreateUser] Buscando usuario con uid:', uid);

    // 1. Intentar buscar al usuario
    let user = await this.prisma.user.findUnique({ where: { id: uid } });

    console.log('[findOrCreateUser] Usuario encontrado:', user);

    // 2. Si no existe, lo creamos (Primera vez que inicia sesión)
    if (!user) {
      console.log('[findOrCreateUser] Usuario no existe, creando nuevo usuario...');
      
      user = await this.prisma.user.create({
        data: {
          id: uid,
          email: email,
          name: name || email.split('@')[0], // Usar email username si no hay name
          displayName: displayName, // Puede ser null
          avatar: picture,
        },
      });

      console.log('[findOrCreateUser] Usuario creado:', user);
    } else {
      // Si el usuario existe, actualizar displayName si está disponible
      if (displayName && !user.displayName) {
        user = await this.prisma.user.update({
          where: { id: uid },
          data: { displayName: displayName },
        });
      }
    }

    return user;
  }
}