import { IsString, IsInt, IsNumber, Min, Length } from 'class-validator';

export class CreateCardDto {
  @IsString()
  @Length(16, 16, {
    message: 'Card number must be 16 characters',
  })
  card_no: number;

  @IsInt()
  user_id: number;

  @IsNumber()
  @Min(0)
  balance: number;
}
