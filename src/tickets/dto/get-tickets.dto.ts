import { IsEnum, IsOptional, IsUUID } from 'class-validator';
import { TicketStatus } from '../enums/ticket-status.enum';

export class GetTicketsDto {
  @IsOptional()
  @IsEnum(TicketStatus, {
    message: 'El estado debe ser PENDING, APPROVED o REJECTED',
  })
  status?: TicketStatus;

  @IsOptional()
  @IsUUID('4', { message: 'El participantId debe ser un UUID válido' })
  participantId?: string;
}