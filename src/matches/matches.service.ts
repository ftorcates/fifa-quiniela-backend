import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MatchesService {
  constructor(private prisma: PrismaService) {}

  async createMany(matches: any[]) {
    return this.prisma.match.createMany({
      data: matches,
    });
  }

  async findAll() {
    return this.prisma.match.findMany({
      orderBy: { matchDate: 'asc' },
    });
  }

  async finishMatch(matchId: string, homeScore: number, awayScore: number) {
    // 1. Actualizamos el partido con el resultado oficial
    const match = await this.prisma.match.update({
      where: { id: matchId },
      data: {
        homeScore,
        awayScore,
        isFinished: true,
      },
    });

    // 2. Buscamos todos los tickets aprobados de las quinielas
    const tickets = await this.prisma.ticket.findMany({
      where: { status: 'APPROVED' },
    });

    console.log('tickets aprobados', tickets);

    // 3. Procesamos los puntos para cada ticket
    const results = tickets.map((ticket) => {
      const predictions = ticket.predictions as any;
      console.log('predictions', predictions);
      const userPrediction = predictions[matchId];
      console.log('userPrediction', userPrediction);

      if (!userPrediction) return null;

      const points = this.calculatePoints(
        userPrediction.home,
        userPrediction.away,
        homeScore,
        awayScore,
      );
      
      console.log('points', points);

      return {
        ticketId: ticket.id,
        participantId: ticket.participantId,
        poolId: ticket.poolId,
        pointsObtained: points,
      };
    });
    console.log('results', results);

    for (const res of results) {
      if (res && res.pointsObtained >= 0) {
        await this.prisma.ranking.upsert({
          where: {
            ticketId: res.ticketId, // La clave única ahora es el ticket
          },
          update: {
            points: {
              increment: res.pointsObtained, // ¡Magia de Prisma! Suma atómica
            },
          },
          create: {
            ticketId: res.ticketId,
            poolId: res.poolId,
            points: res.pointsObtained,
          },
        });
      }
    }

    return {
      message: 'Partido finalizado y puntos calculados',
      match,
      results,
    };
  }

  private calculatePoints(pl: number, pv: number, rl: number, rv: number): number {
    // Marcador Exacto (3 pts si no es empate, 2 pts si es empate exacto)
    if (pl === rl && pv === rv) {
      return pl === pv ? 2 : 3;
    }

    // Empate no exacto (1 pt)
    if (rl === rv && pl === pv) return 1;

    // Ganador
    const ganoLocal = rl > rv && pl > pv;
    const ganoVisita = rv > rl && pv > pl;

    if (ganoLocal || ganoVisita) {
      const difPronostico = Math.abs(pl - pv);
      const difReal = Math.abs(rl - rv);
      // Ganador + Diferencia (2 pts)
      if (difPronostico === difReal) return 2;
      // Solo Ganador (1 pt)
      return 1;
    }

    return 0;
  }
}