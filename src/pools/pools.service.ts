import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { IsString, IsNumber, MinLength, IsPositive } from 'class-validator';

export class CreatePoolDto {
  @IsString()
  @MinLength(5)
  title: string;

  @IsString()
  @MinLength(4)
  shortCode: string;

  @IsNumber()
  @IsPositive()
  price: number;

  @IsString()
  reward: string;

  @IsString()
  ownerId: string;
}

@Injectable()
export class PoolsService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreatePoolDto) {
    return this.prisma.pool.create({
      data: {
        title: data.title,
        shortCode: data.shortCode,
        price: data.price,
        reward: data.reward,
        ownerId: data.ownerId,
      },
    });
  }

  async getLeaderboard(poolId: string) {
    return this.prisma.ranking.findMany({
      where: { poolId },
      include: {
        ticket: {
          include: {
            participant: { // Asumiendo que en tu schema el Ticket tiene "participant"
              select: { 
                name: true, 
                avatar: true 
              } 
            }
          }
        }
      },
      orderBy: {
        points: 'desc',
      },
      take: 10,
    });
  }

  async findByShortCode(code: string) {
    const pool = await this.prisma.pool.findUnique({
      where: { shortCode: code }
    });
    if (!pool) throw new NotFoundException('Quiniela no encontrada');
    return pool;
  }
}
