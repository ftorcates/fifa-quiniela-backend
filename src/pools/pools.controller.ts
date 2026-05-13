import { Controller, Post, Body, Get, Param } from '@nestjs/common';
import { PoolsService, CreatePoolDto } from './pools.service';

@Controller('pools')
export class PoolsController {
  constructor(private readonly poolsService: PoolsService) {}

  @Post()
  async create(@Body() createPoolDto: CreatePoolDto) {
    return this.poolsService.create(createPoolDto);
  }

  @Get(':id/leaderboard')
  async getLeaderboard(@Param('id') id: string) {
    return this.poolsService.getLeaderboard(id);
  }

  @Get('code/:code')
  async findByCode(@Param('code') code: string) {
    // Llamamos al método del Service que ya definimos
    return this.poolsService.findByShortCode(code);
  }
}