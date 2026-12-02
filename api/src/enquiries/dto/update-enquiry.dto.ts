import { IsIn } from 'class-validator';

export class UpdateEnquiryDto {
  @IsIn(['REPLIED', 'CLOSED'])
  status: 'REPLIED' | 'CLOSED';
}