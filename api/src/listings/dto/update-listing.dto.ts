import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsIn, IsOptional } from 'class-validator';
import { CreateListingDto } from './create-listing.dto.js';

export class UpdateListingDto extends PartialType(
  OmitType(CreateListingDto, ['cropId'] as const),
) {
  @IsOptional()
  @IsIn(['ACTIVE', 'SOLD', 'CLOSED'])
  status?: 'ACTIVE' | 'SOLD' | 'CLOSED';
}