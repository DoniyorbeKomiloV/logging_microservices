import { ApiProperty } from '@nestjs/swagger';
import { IsNumber, IsPositive } from 'class-validator';

export class CardAndUserDto {
  @ApiProperty({
    example: '8600123456789012',
    description: 'Card number',
  })
  @IsNumber()
  @IsPositive()
  card_no: number;

  @ApiProperty({
    example: '1',
    description: 'User ID',
  })
  @IsNumber()
  @IsPositive()
  user_id: number;
}
