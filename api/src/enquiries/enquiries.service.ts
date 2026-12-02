import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateEnquiryDto } from './dto/create-enquiry.dto.js';

const withListing = { listing: { include: { crop: true } } };
const buyerPublic = {
  select: { id: true, name: true, email: true, phone: true },
};

@Injectable()
export class EnquiriesService {
  constructor(private readonly prisma: PrismaService) {}

  async create(buyerId: number, dto: CreateEnquiryDto) {
    const listing = await this.prisma.listing.findUnique({
      where: { id: dto.listingId },
    });
    if (!listing) {
      throw new NotFoundException(`Listing ${dto.listingId} not found`);
    }
    if (listing.status !== 'ACTIVE') {
      throw new BadRequestException('This listing is no longer active');
    }
    return this.prisma.enquiry.create({
      data: { listingId: dto.listingId, buyerId, message: dto.message },
      include: withListing,
    });
  }

  findMine(buyerId: number) {
    return this.prisma.enquiry.findMany({
      where: { buyerId },
      include: withListing,
      orderBy: { createdAt: 'desc' },
    });
  }

  findIncoming(farmerId: number) {
    return this.prisma.enquiry.findMany({
      where: { listing: { farmerId } },
      include: { ...withListing, buyer: buyerPublic },
      orderBy: { createdAt: 'desc' },
    });
  }

  findAll() {
    return this.prisma.enquiry.findMany({
      include: { ...withListing, buyer: buyerPublic },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateStatus(
    id: number,
    user: { id: number; role: string },
    status: 'REPLIED' | 'CLOSED',
  ) {
    const enquiry = await this.prisma.enquiry.findUnique({
      where: { id },
      include: { listing: true },
    });
    if (!enquiry) throw new NotFoundException(`Enquiry ${id} not found`);
    if (user.role !== 'ADMIN' && enquiry.listing.farmerId !== user.id) {
      throw new ForbiddenException('This enquiry is not on your listing');
    }
    if (enquiry.status === 'CLOSED') {
      throw new BadRequestException('This enquiry is already closed');
    }
    return this.prisma.enquiry.update({
      where: { id },
      data: { status },
    });
  }
}