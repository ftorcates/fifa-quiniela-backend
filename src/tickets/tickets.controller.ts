import { Controller, Post, Body, Patch, Param, Query, Get, UseGuards, Req } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { CreateTicketDto } from './dto/create-ticket.dto';
import { FirebaseAuthGuard } from 'src/auth/guards/firebase-auth.guard';
import { GetUser } from './decorators/get-user.decorator';

@Controller('tickets')
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  // 1. Endpoint para que el participante envíe su pronóstico
  @Post()
  @UseGuards(FirebaseAuthGuard) 
  async create(@Body() createTicketDto: CreateTicketDto, @Req() req: any) {
    // El usuario ya fue validado y creado por el FirebaseAuthGuard
    const user = req.user; 

    // Ahora guardamos el ticket usando el ID del usuario autenticado
    return this.ticketsService.create(createTicketDto, user.id);
  }

  // 2. Endpoint para que el organizador apruebe el ticket (pago confirmado)
  @Patch(':id/approve')
  async approve(@Param('id') id: string) {
    return this.ticketsService.approve(id);
  }

  // NestJS: tickets.controller.ts
    @Get()
    @UseGuards(FirebaseAuthGuard) 
    async findAll(
        @GetUser() user: any,
        @Query('poolId') poolId?: string,
        @Query('status') status?: string,
    ) {
        return this.ticketsService.findAllFiltered({
            poolId,
            participantId: user.uid,
            status
        });
    }

    // NUEVO: Endpoint para obtener TODOS los tickets de una quiniela (para leaderboard y simulador)
    @Get('pool/:poolId/all')
    @UseGuards(FirebaseAuthGuard)
    async findAllByPool(
        @Param('poolId') poolId: string,
        @Query('status') status?: string,
    ) {
        return this.ticketsService.findAllByPool(poolId, status);
    }

    @Patch(':id')
    async update(
      @Param('id') id: string,
      @Body() updateTicketDto: { predictions: any }
    ) {
      return this.ticketsService.update(id, updateTicketDto);
    }

    @Get('admin/pending')
    @UseGuards(FirebaseAuthGuard) // Protegemos la ruta
    async getPendingTickets(
        @Query('poolId') poolId: string,
        @Req() req: any
    ) {
        // El Guard ya inyectó el usuario de la DB en req.user
        const adminId = req.user.id; 
        
        return this.ticketsService.findPendingByPool(poolId, adminId);
    }

    @Patch(':id/status')
    @UseGuards(FirebaseAuthGuard)
    async updateTicketStatus(
        @Param('id') id: string,
        @Body('status') status: 'APPROVED' | 'REJECTED',
        @Req() req: any
    ) {
        // El Guard ya vinculó al usuario de Firebase con nuestra DB local
        const adminId = req.user.id; 
        return this.ticketsService.updateStatus(id, status as string, adminId);
    }

    /*@Get('my-tickets')
        @UseGuards(JwtAuthGuard) // Asegura que el usuario esté logueado
        async getMyTickets(
        @GetUser('id') userId: string, // Extraído de forma segura del JWT
        @Query() query: GetTicketsDto
        ) {
        // Forzamos que solo busque los del usuario autenticado
        return this.ticketsService.findAllByUser(userId, query.status);
    }*/
}