import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreatePricePointDto } from './dto/create-price-point.dto.js';

@Injectable()
export class AdminService {
  constructor(private readonly prisma: PrismaService) {}

  async stats() {
    const [users, farmers, buyers, activeListings, enquiries, newEnquiries] =
      await Promise.all([
        this.prisma.user.count(),
        this.prisma.user.count({ where: { role: 'FARMER' } }),
        this.prisma.user.count({ where: { role: 'BUYER' } }),
        this.prisma.listing.count({ where: { status: 'ACTIVE' } }),
        this.prisma.enquiry.count(),
        this.prisma.enquiry.count({ where: { status: 'NEW' } }),
      ]);
    return { users, farmers, buyers, activeListings, enquiries, newEnquiries };
  }

  findUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        state: true,
        createdAt: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async addPricePoint(dto: CreatePricePointDto) {
    const crop = await this.prisma.crop.findUnique({
      where: { id: dto.cropId },
    });
    if (!crop) throw new NotFoundException(`Crop ${dto.cropId} not found`);

    return this.prisma.pricePoint.create({
      data: {
        cropId: dto.cropId,
        price: dto.price,
        state: dto.state,
        ...(dto.recordedAt ? { recordedAt: new Date(dto.recordedAt) } : {}),
      },
    });
  }
}