import { ConflictException, UnauthorizedException } from '@nestjs/common';
import bcrypt from 'bcrypt';
import { AuthService } from './auth.service.js';

describe('AuthService', () => {
  const prisma = { user: { findUnique: vi.fn(), create: vi.fn() } };
  const jwt = { signAsync: vi.fn().mockResolvedValue('signed-token') };
  const service = new AuthService(prisma as never, jwt as never);

  beforeEach(() => {
    prisma.user.findUnique.mockReset();
    prisma.user.create.mockReset();
  });

  it('stores a hashed password, never the plain one', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await service.register({
      name: 'Ada',
      email: 'ada@test.com',
      password: 'Secret123',
      role: 'FARMER',
    });
    const saved = prisma.user.create.mock.calls[0][0].data.password;
    expect(saved).not.toBe('Secret123');
    expect(await bcrypt.compare('Secret123', saved)).toBe(true);
  });

  it('rejects an email that is already registered', async () => {
    prisma.user.findUnique.mockResolvedValue({ id: 1 });
    await expect(
      service.register({
        name: 'Ada',
        email: 'ada@test.com',
        password: 'Secret123',
        role: 'BUYER',
      }),
    ).rejects.toThrow(ConflictException);
  });

  it('rejects a wrong password', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      password: await bcrypt.hash('Secret123', 4),
    });
    await expect(
      service.login({ email: 'ada@test.com', password: 'wrong' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
