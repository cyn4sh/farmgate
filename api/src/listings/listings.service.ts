import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateListingDto } from './dto/create-listing.dto.js';
import { UpdateListingDto } from './dto/update-listing.dto.js';

const farmerPublic = { select: { id: true, name: true, state: true } };

@Injectable()
export class ListingsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(farmerId: number, dto: CreateListingDto) {
    const crop = await this.prisma.crop.findUnique({
      where: { id: dto.cropId },
    });
    if (!crop) throw new NotFoundException(`Crop ${dto.cropId} not found`);

    const listing = await this.prisma.listing.create({
      data: { ...dto, farmerId },
      include: { crop: true },
    });

    // Only per-kg prices feed the trend chart, so the units stay comparable
    if (dto.unit === 'kg') {
      await this.prisma.pricePoint.create({
        data: { cropId: dto.cropId, price: dto.pricePerUnit, state: dto.state },
      });
    }
    return listing;
  }

  async findAll(q: {
    cropId?: number;
    state?: string;
    search?: string;
    page: number;
    limit: number;
  }) {
    const where = {
      status: 'ACTIVE' as const,
      ...(q.cropId ? { cropId: q.cropId } : {}),
      ...(q.state
        ? { state: { equals: q.state, mode: 'insensitive' as const } }
        : {}),
      ...(q.search
        ? {
            crop: {
              name: { contains: q.search, mode: 'insensitive' as const },
            },
          }
        : {}),
    };

    const [data, total] = await this.prisma.$transaction([
      this.prisma.listing.findMany({
        where,
        include: { crop: true, farmer: farmerPublic },
        orderBy: { createdAt: 'desc' },
        skip: (q.page - 1) * q.limit,
        take: q.limit,
      }),
      this.prisma.listing.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page: q.page,
        limit: q.limit,
        totalPages: Math.ceil(total / q.limit),
      },
    };
  }

  async findOne(id: number) {
    const listing = await this.prisma.listing.findUnique({
      where: { id },
      include: { crop: true, farmer: farmerPublic },
    });
    if (!listing) throw new NotFoundException(`Listing ${id} not found`);
    return listing;
  }

  findMine(farmerId: number) {
    return this.prisma.listing.findMany({
      where: { farmerId },
      include: { crop: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async update(
    id: number,
    user: { id: number; role: string },
    dto: UpdateListingDto,
  ) {
    const listing = await this.prisma.listing.findUnique({ where: { id } });
    if (!listing) throw new NotFoundException(`Listing ${id} not found`);
    if (listing.farmerId !== user.id && user.role !== 'ADMIN') {
      throw new ForbiddenException('You can only change your own listings');
    }
    return this.prisma.listing.update({
      where: { id },
      data: dto,
      include: { crop: true },
    });
  }
}