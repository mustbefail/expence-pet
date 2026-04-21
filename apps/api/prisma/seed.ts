import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new TypeError('DATABASE_URL must be defined in .env');

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const DEFAULT_CATEGORIES = [
  {
    title: 'Продукти',
    isBase: false,
  },
  {
    title: 'Транспорт',
    isBase: false,
  },
  {
    title: 'Кафе та ресторани',
    isBase: false,
  },
  {
    title: 'Розваги',
    isBase: false,
  },
  {
    title: "Здоров'я та аптека",
    isBase: false,
  },
  {
    title: 'Одяг та взуття',
    isBase: false,
  },
  {
    title: 'Комунальні послуги',
    isBase: false,
  },
  {
    title: "Зв'язок та інтернет",
    isBase: false,
  },
  {
    title: 'Освіта',
    isBase: false,
  },
  {
    title: 'Подорожі',
    isBase: false,
  },
  {
    title: 'Подарунки',
    isBase: false,
  },
  {
    title: 'Інше',
    isBase: true,
  },
] as const;

async function main() {
  console.info('Seeding default categories...');

  await prisma.category.deleteMany({ where: { isDefault: true } });

  await prisma.category.createMany({
    data: DEFAULT_CATEGORIES.map((category) => ({
      ...category,
      isDefault: true,
      isBase: category.isBase ?? false,
    })),
  });

  console.info(`Created ${DEFAULT_CATEGORIES.length} default categories.`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
