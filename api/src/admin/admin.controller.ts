import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/jwt-auth.guard.js';
import { RolesGuard } from '../auth/roles.guard.js';
import { Roles } from '../auth/roles.decorator.js';
import { AdminService } from './admin.service.js';
import { CreatePricePointDto } from './dto/create-price-point.dto.js';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
export class AdminController {
  constructor(private readonly service: AdminService) {}

  @Get('stats')
  stats() {
    return this.service.stats();
  }

  @Get('users')
  findUsers() {
    return this.service.findUsers();
  }

  @Post('price-points')
  addPricePoint(@Body() dto: CreatePricePointDto) {
    return this.service.addPricePoint(dto);
  }
}