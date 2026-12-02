import { IsInt, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateEnquiryDto {
  @IsInt()
  listingId: number;

  @IsString()
  @MinLength(5)
  @MaxLength(500)
  message: string;
}