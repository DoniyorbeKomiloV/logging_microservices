import { IsString, IsNumber, IsOptional, Min, Length } from 'class-validator';

export class UpdateCardDto {
  @IsString()
  @IsOptional()
  @Length(16, 16)
  card_no?: string;

  @IsNumber()
  @IsOptional()
  @Min(0)
  balance?: number;
}
