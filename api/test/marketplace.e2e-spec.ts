import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types.js';
import { AppModule } from './../src/app.module.js';
import { PrismaService } from './../src/prisma/prisma.service.js';

// In-memory stand-in for the database, so tests never touch real data
type Row = Record<string, any>;

function table(rows: Row[]) {
  const find = (where: Row) =>
    rows.find((r) => Object.entries(where).every(([k, v]) => r[k] === v));
  return {
    findUnique: async ({ where, include }: Row) => {
      const row = find(where);
      if (!row) return null;
      return include?.listing ? { ...row, listing: listings[0] } : row;
    },
    create: async ({ data }: Row) => {
      const row = { id: rows.length + 1, status: undefined, ...data };
      rows.push(row);
      return row;
    },
    update: async ({ where, data }: Row) => Object.assign(find(where)!, data),
  };
}

const listings: Row[] = [];
const enquiries: Row[] = [];
const listingTable = table(listings);
const enquiryTable = table(enquiries);

const fakePrisma = {
  user: table([]),
  crop: table([{ id: 1, name: 'Tomato' }]),
  pricePoint: table([]),
  listing: {
    ...listingTable,
    create: (args: Row) =>
      listingTable.create({ data: { status: 'ACTIVE', ...args.data } }),
  },
  enquiry: {
    ...enquiryTable,
    create: (args: Row) =>
      enquiryTable.create({ data: { status: 'NEW', ...args.data } }),
  },
};

describe('Marketplace flow (e2e)', () => {
  let app: INestApplication<App>;
  let farmer: string;
  let buyer: string;

  const http = () => request(app.getHttpServer());
  const listing = {
    cropId: 1,
    quantity: 50,
    unit: 'kg',
    pricePerUnit: 900,
    state: 'Kano',
  };

  async function signUp(email: string, role: string) {
    const body = { name: 'Test User', email, password: 'Secret123', role };
    await http().post('/auth/register').send(body).expect(201);
    const res = await http()
      .post('/auth/login')
      .send({ email, password: 'Secret123' });
    return res.body.access_token as string;
  }

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(PrismaService)
      .useValue(fakePrisma)
      .compile();
    app = moduleRef.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ whitelist: true }));
    await app.init();
    farmer = await signUp('farmer@test.com', 'FARMER');
    buyer = await signUp('buyer@test.com', 'BUYER');
  });

  afterAll(async () => {
    await app.close();
  });

  it('does not allow registering as an admin', () =>
    http()
      .post('/auth/register')
      .send({
        name: 'Mallory',
        email: 'm@test.com',
        password: 'Secret123',
        role: 'ADMIN',
      })
      .expect(400));

  it('blocks posting without a token', () =>
    http().post('/listings').send(listing).expect(401));

  it('blocks a buyer from posting produce', () =>
    http()
      .post('/listings')
      .auth(buyer, { type: 'bearer' })
      .send(listing)
      .expect(403));

  it('runs the flow: farmer posts, buyer enquires, farmer replies', async () => {
    await http()
      .post('/listings')
      .auth(farmer, { type: 'bearer' })
      .send(listing)
      .expect(201);

    await http()
      .post('/enquiries')
      .auth(buyer, { type: 'bearer' })
      .send({ listingId: 1, message: 'Can I collect on Friday?' })
      .expect(201);

    const res = await http()
      .patch('/enquiries/1')
      .auth(farmer, { type: 'bearer' })
      .send({ status: 'REPLIED' })
      .expect(200);

    expect(res.body.status).toBe('REPLIED');
  });
});
