import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { EnquiriesService } from './enquiries.service.js';

describe('EnquiriesService', () => {
  const prisma = {
    listing: { findUnique: vi.fn() },
    enquiry: { create: vi.fn(), findUnique: vi.fn(), update: vi.fn() },
  };
  const service = new EnquiriesService(prisma as never);
  const owner = { id: 1, role: 'FARMER' };

  beforeEach(() => vi.clearAllMocks());

  it('refuses an enquiry on an inactive listing', async () => {
    prisma.listing.findUnique.mockResolvedValue({ id: 1, status: 'SOLD' });
    await expect(
      service.create(2, { listingId: 1, message: 'Still available?' }),
    ).rejects.toThrow(BadRequestException);
  });

  it('stops another farmer updating the enquiry', async () => {
    prisma.enquiry.findUnique.mockResolvedValue({
      status: 'NEW',
      listing: { farmerId: 1 },
    });
    await expect(
      service.updateStatus(1, { id: 3, role: 'FARMER' }, 'REPLIED'),
    ).rejects.toThrow(ForbiddenException);
  });

  it('does not reopen a closed enquiry', async () => {
    prisma.enquiry.findUnique.mockResolvedValue({
      status: 'CLOSED',
      listing: { farmerId: 1 },
    });
    await expect(service.updateStatus(1, owner, 'REPLIED')).rejects.toThrow(
      BadRequestException,
    );
  });
});
