import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new TypeError('DATABASE_URL must be defined in .env');

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const DEFAULT_CATEGORIES = [
  'Продукти',
  'Транспорт',
  'Кафе та ресторани',
  'Розваги',
  "Здоров'я та аптека",
  'Одяг та взуття',
  'Комунальні послуги',
  "Зв'язок та інтернет",
  'Освіта',
  'Подорожі',
  'Подарунки',
  'Інше',
];

async function main() {
  console.info('Seeding default categories...');

  await prisma.defaultCategory.deleteMany();

  await prisma.defaultCategory.createMany({
    data: DEFAULT_CATEGORIES.map((title) => ({ title })),
  });

  console.info(`Created ${DEFAULT_CATEGORIES.length} default categories.`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
