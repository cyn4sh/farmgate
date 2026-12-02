import {
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';

export const UNITS = ['kg', 'bag', 'piece', 'basket'] as const;

export class CreateListingDto {
  @IsInt()
  cropId: number;

  @IsInt()
  @Min(1)
  quantity: number;

  @IsIn(UNITS)
  unit: (typeof UNITS)[number];

  @IsInt()
  @Min(1)
  pricePerUnit: number;

  @IsString()
  state: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}