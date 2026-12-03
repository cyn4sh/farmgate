import { ForbiddenException } from '@nestjs/common';
import { ListingsService } from './listings.service.js';

describe('ListingsService', () => {
  const prisma = {
    crop: { findUnique: vi.fn() },
    listing: { create: vi.fn(), findUnique: vi.fn(), update: vi.fn() },
    pricePoint: { create: vi.fn() },
  };
  const service = new ListingsService(prisma as never);
  const dto = {
    cropId: 1,
    quantity: 10,
    unit: 'kg' as const,
    pricePerUnit: 800,
    state: 'Kano',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    prisma.crop.findUnique.mockResolvedValue({ id: 1 });
    prisma.listing.findUnique.mockResolvedValue({ id: 5, farmerId: 1 });
  });

  it('records a price point for per-kg listings', async () => {
    await service.create(1, dto);
    expect(prisma.pricePoint.create).toHaveBeenCalledWith({
      data: { cropId: 1, price: 800, state: 'Kano' },
    });
  });

  it('does not record a price point for other units', async () => {
    await service.create(1, { ...dto, unit: 'bag' });
    expect(prisma.pricePoint.create).not.toHaveBeenCalled();
  });

  it('stops a farmer changing another farmer’s listing', async () => {
    await expect(
      service.update(5, { id: 2, role: 'FARMER' }, { status: 'SOLD' }),
    ).rejects.toThrow(ForbiddenException);
    expect(prisma.listing.update).not.toHaveBeenCalled();
  });

  it('lets the owner and an admin change it', async () => {
    await service.update(5, { id: 1, role: 'FARMER' }, { status: 'SOLD' });
    await service.update(5, { id: 9, role: 'ADMIN' }, { status: 'CLOSED' });
    expect(prisma.listing.update).toHaveBeenCalledTimes(2);
  });
});
