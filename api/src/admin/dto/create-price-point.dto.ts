import { IsDateString, IsInt, IsOptional, IsString, Min } from 'class-validator';

export class CreatePricePointDto {
  @IsInt()
  cropId: number;

  @IsInt()
  @Min(1)
  price: number;

  @IsString()
  state: string;

  @IsOptional()
  @IsDateString()
  recordedAt?: string;
}