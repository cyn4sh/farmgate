import { Controller, Get, Param, ParseIntPipe, Query } from '@nestjs/common';
import { CropsService } from './crops.service.js';

@Controller('crops')
export class CropsController {
  constructor(private readonly service: CropsService) {}

  @Get()
  findAll() {
    return this.service.findAll();
  }

  @Get(':id/prices')
  findPrices(
    @Param('id', ParseIntPipe) id: number,
    @Query('state') state?: string,
  ) {
    return this.service.findPrices(id, state);
  }
}