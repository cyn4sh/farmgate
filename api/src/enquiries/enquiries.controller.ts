import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { EnquiriesService } from './enquiries.service.js';
import { CreateEnquiryDto } from './dto/create-enquiry.dto.js';
import { UpdateEnquiryDto } from './dto/update-enquiry.dto.js';

type AuthedRequest = { user: { id: number; role: string } };

@Controller('enquiries')
@UseGuards(JwtAuthGuard, RolesGuard)
export class EnquiriesController {
  constructor(private readonly service: EnquiriesService) {}

  @Post()
  @Roles('BUYER')
  create(@Req() req: AuthedRequest, @Body() dto: CreateEnquiryDto) {
    return this.service.create(req.user.id, dto);
  }

  @Get('mine')
  @Roles('BUYER')
  findMine(@Req() req: AuthedRequest) {
    return this.service.findMine(req.user.id);
  }

  @Get('incoming')
  @Roles('FARMER')
  findIncoming(@Req() req: AuthedRequest) {
    return this.service.findIncoming(req.user.id);
  }

  @Get()
  @Roles('ADMIN')
  findAll() {
    return this.service.findAll();
  }

  @Patch(':id')
  @Roles('FARMER', 'ADMIN')
  updateStatus(
    @Req() req: AuthedRequest,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateEnquiryDto,
  ) {
    return this.service.updateStatus(id, req.user, dto.status);
  }
}