import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsPositive } from 'class-validator';

export class TransferDto {
  @ApiProperty({
    example: '8600123456789012',
    description: 'Sender card number',
  })
  @IsNumber()
  @IsPositive()
  sender_card_no: number;

  @ApiProperty({
    example: '9860123456789012',
    description: 'Receiver card number',
  })
  @IsNumber()
  @IsPositive()
  receiver_card_no: number;

  @ApiProperty({ example: 150000, description: 'Amount to transfer' })
  @IsNumber()
  @IsPositive()
  amount: number;
}
