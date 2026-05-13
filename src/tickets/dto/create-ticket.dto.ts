import { IsString, IsObject, IsNotEmpty } from 'class-validator';

export class CreateTicketDto {
  @IsString()
  @IsNotEmpty()
  poolId: string;

  @IsString()
  @IsNotEmpty()
  participantId: string;

  @IsObject()
  @IsNotEmpty()
  // El objeto será algo como: { "uuid-partido-1": { "home": 2, "away": 1 }, ... }
  predictions: Record<string, { home: number; away: number }>;
}