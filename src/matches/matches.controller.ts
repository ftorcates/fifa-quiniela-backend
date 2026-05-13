import { Controller, Post, Get, Body, Param, Patch } from '@nestjs/common';
import { MatchesService } from './matches.service';

@Controller('matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Post('bulk')
  async createMany(@Body() matches: any[]) {
    return this.matchesService.createMany(matches);
  }

  @Get()
  async findAll() {
    return this.matchesService.findAll();
  }

  @Patch(':id/finish')
    async finish(
      @Param('id') id: string,
      @Body() result: { homeScore: number; awayScore: number }
    ) {
      return this.matchesService.finishMatch(id, result.homeScore, result.awayScore);
    }
}