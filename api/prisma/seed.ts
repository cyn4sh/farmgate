import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const dbUrl = new URL(process.env.DATABASE_URL as string);
dbUrl.searchParams.set('uselibpqcompat', 'true');
const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: dbUrl.toString() }),
});

// Sample data only: illustrative naira per kg, not real market prices
const crops = [
  { name: 'Tomato', category: 'Vegetable', basePrice: 900 },
  { name: 'Pepper', category: 'Vegetable', basePrice: 1400 },
  { name: 'Onion', category: 'Vegetable', basePrice: 700 },
  { name: 'Maize', category: 'Grain', basePrice: 450 },
  { name: 'Yam', category: 'Tuber', basePrice: 800 },
  { name: 'Cassava', category: 'Tuber', basePrice: 300 },
  { name: 'Plantain', category: 'Fruit', basePrice: 600 },
  { name: 'Avocado', category: 'Fruit', basePrice: 1100 },
  { name: 'Watermelon', category: 'Fruit', basePrice: 350 },
  { name: 'Orange', category: 'Fruit', basePrice: 500 },
];
const states = ['Lagos', 'Kano', 'Oyo'];
const WEEKS = 8;
const MS_PER_WEEK = 7 * 24 * 60 * 60 * 1000;

async function main() {
  // Clear old sample history so running the seed twice doesn't duplicate it
  await prisma.pricePoint.deleteMany();

  for (const { name, category, basePrice } of crops) {
    const crop = await prisma.crop.upsert({
      where: { name },
      update: { category },
      create: { name, category },
    });

    const points: {
      cropId: number;
      price: number;
      state: string;
      recordedAt: Date;
    }[] = [];
    for (let week = WEEKS - 1; week >= 0; week--) {
      states.forEach((state, s) => {
        // A gentle wave plus a small state difference, rounded to whole naira
        const wave = Math.sin((WEEKS - week + crop.id) / 1.5) * 0.12;
        const price = Math.round(basePrice * (1 + wave + s * 0.04));
        points.push({
          cropId: crop.id,
          price,
          state,
          recordedAt: new Date(Date.now() - week * MS_PER_WEEK),
        });
      });
    }
    await prisma.pricePoint.createMany({ data: points });
  }

  console.log(`Seeded ${crops.length} crops with sample price history`);
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });