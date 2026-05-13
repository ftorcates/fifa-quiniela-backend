import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTicketDto } from './dto/create-ticket.dto';

@Injectable()
export class TicketsService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateTicketDto, participantId: string) {
    return this.prisma.ticket.create({
      data: {
        poolId: data.poolId,
        participantId: participantId,
        predictions: data.predictions as any, // Prisma maneja el JSON
        status: 'PENDING',
      },
    });
  }

  // Este método es clave para tu rol de admin (Organizador)
  async approve(ticketId: string) {
    return this.prisma.ticket.update({
      where: { id: ticketId },
      data: { status: 'APPROVED' },
    });
  }

  // NestJS: tickets.service.ts
    async findAllFiltered(filters: { poolId?: string; participantId?: string; status?: string }) {
        return this.prisma.ticket.findMany({
        where: {
            poolId: filters.poolId,
            participantId: filters.participantId,
            status: filters.status, // Aquí es donde filtra por 'PENDING' o 'APPROVED'
        },
        orderBy: {
            createdAt: 'desc', // Los más recientes primero
        },
        include: {
            // Incluimos la relación con el pool o participante si lo necesitas en el front
            pool: true, 
            rankings: true,
        }
        });
    }

    // NUEVO: Obtener TODOS los tickets de una quiniela con info del participante
    async findAllByPool(poolId: string, status?: string) {
        return this.prisma.ticket.findMany({
            where: {
                poolId: poolId,
                status: status || 'APPROVED', // Por defecto solo APPROVED
            },
            include: {
                participant: true, // Incluye fullName, email, displayName del participante
                pool: true,
                rankings: true,
            },
            orderBy: {
                createdAt: 'desc',
            },
        });
    }

    async update(id: string, data: { predictions: any }) {
        // Opcional: Podrías verificar primero si el ticket sigue en 'PENDING'
        // antes de permitir la edición.
        return this.prisma.ticket.update({
            where: { id },
            data: {
            predictions: data.predictions,
            },
        });
    }

    async findPendingByPool(poolId: string, adminId: string) {
        // 1. Validar que la quiniela existe y pertenece al adminId
        const pool = await this.prisma.pool.findUnique({
          where: { id: poolId, ownerId: adminId }
        });
      
        if (!pool) {
          throw new ForbiddenException('No tienes permisos para administrar esta quiniela o no existe.');
        }
      
        // 2. Buscar los tickets PENDING de esa quiniela
        // Incluimos la relación 'user' para mostrar nombre/email en la lista de aprobaciones
        return this.prisma.ticket.findMany({
          where: {
            poolId: poolId,
            status: 'PENDING'
          },
          include: {
            participant: true, // Para traer fullName y email del participante
          },
          orderBy: {
            createdAt: 'asc',
          },
        });
    }

    async updateStatus(ticketId: string, status: string, adminId: string) {
        // 1. Buscamos el ticket e incluimos la relación con la quiniela (pool)
        const ticket = await this.prisma.ticket.findUnique({
          where: { id: ticketId },
          include: {
            pool: true,
          },
        });
      
        // 2. Seguridad: Validar existencia y que el que firma sea el dueño de la pool
        if (!ticket) {
          throw new NotFoundException('El ticket no existe.');
        }
      
        if (ticket.pool.ownerId !== adminId) {
          throw new ForbiddenException('No tienes permisos para administrar esta quiniela.');
        }
      
        // 3. Actualizamos el estado y guardamos
        return this.prisma.ticket.update({
          where: { id: ticketId },
          data: { status: status },
        });
    }
}