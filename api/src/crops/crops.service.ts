import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';

@Injectable()
export class CropsService {
  constructor(private readonly prisma: PrismaService) {}

  findAll() {
    return this.prisma.crop.findMany({ orderBy: { name: 'asc' } });
  }

  async findPrices(id: number, state?: string) {
    const crop = await this.prisma.crop.findUnique({ where: { id } });
    if (!crop) throw new NotFoundException(`Crop ${id} not found`);

    const points = await this.prisma.pricePoint.findMany({
      where: {
        cropId: id,
        ...(state
          ? { state: { equals: state, mode: 'insensitive' as const } }
          : {}),
      },
      orderBy: { recordedAt: 'asc' },
      select: { price: true, state: true, recordedAt: true },
    });
    return { crop: { id: crop.id, name: crop.name }, points };
  }
}