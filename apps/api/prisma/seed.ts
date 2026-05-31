import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient, Rarity, ShopItemType } from '../generated/prisma/client';

const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new TypeError('DATABASE_URL must be defined in .env');

const adapter = new PrismaPg({ connectionString });
const prisma = new PrismaClient({ adapter });

const DEFAULT_CATEGORIES = [
  { title: 'Продукти', isBase: false },
  { title: 'Транспорт', isBase: false },
  { title: 'Кафе та ресторани', isBase: false },
  { title: 'Розваги', isBase: false },
  { title: "Здоров'я та аптека", isBase: false },
  { title: 'Одяг та взуття', isBase: false },
  { title: 'Комунальні послуги', isBase: false },
  { title: "Зв'язок та інтернет", isBase: false },
  { title: 'Освіта', isBase: false },
  { title: 'Подорожі', isBase: false },
  { title: 'Подарунки', isBase: false },
  { title: 'Інше', isBase: true },
] as const;

const SHOP_CATALOG = [
  {
    id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
    type: ShopItemType.SKIN,
    rarity: Rarity.COMMON,
    name: 'Звичайний костюм',
    description: 'Простий та зручний повсякденний образ для вашого кота.',
    pricePoints: 300,
    assetValue: 'CASUAL',
  },
  {
    id: 'b2c3d4e5-f6a7-8901-bcde-f12345678901',
    type: ShopItemType.SKIN,
    rarity: Rarity.RARE,
    name: 'Формальний костюм',
    description: 'Елегантний діловий образ — ваш кіт готовий до важливих переговорів.',
    pricePoints: 750,
    assetValue: 'FORMAL',
  },
  {
    id: 'c3d4e5f6-a7b8-9012-cdef-123456789012',
    type: ShopItemType.SKIN,
    rarity: Rarity.EPIC,
    name: 'Спортивний костюм',
    description: 'Динамічний образ для активного та енергійного кота.',
    pricePoints: 1200,
    assetValue: 'SPORTY',
  },
  {
    id: 'd4e5f6a7-b8c9-0123-defa-234567890123',
    type: ShopItemType.SKIN,
    rarity: Rarity.LEGENDARY,
    name: 'Футуристичний костюм',
    description: 'Унікальний образ з майбутнього — для справжніх легенд.',
    pricePoints: 2500,
    assetValue: 'FUTURISTIC',
  },
  {
    id: 'e5f6a7b8-c9d0-1234-efab-345678901234',
    type: ShopItemType.BACKGROUND,
    rarity: Rarity.COMMON,
    name: 'Зелений луг',
    description: 'Спокійний зелений фон з ніжними пасовищами.',
    pricePoints: 200,
    assetValue: 'MEADOW',
  },
  {
    id: 'f6a7b8c9-d0e1-2345-fabc-456789012345',
    type: ShopItemType.BACKGROUND,
    rarity: Rarity.RARE,
    name: 'Нічне місто',
    description: 'Яскраве місто вночі — атмосферний фон для вашого кота.',
    pricePoints: 600,
    assetValue: 'CITY_NIGHT',
  },
  {
    id: 'a7b8c9d0-e1f2-3456-abcd-567890123456',
    type: ShopItemType.SOUND,
    rarity: Rarity.COMMON,
    name: 'Ніжне муркотання',
    description: 'Заспокійливий звук муркотання після кожної витрати.',
    pricePoints: 150,
    assetValue: 'NATURE',
  },
  {
    id: 'b8c9d0e1-f2a3-4567-bcde-678901234567',
    type: ShopItemType.SOUND,
    rarity: Rarity.EPIC,
    name: 'Переможний рик',
    description: 'Епічний звук перемоги — кіт святкує кожен ваш успіх.',
    pricePoints: 1800,
    assetValue: 'RETRO',
  },
] as const;

async function main() {
  console.info('Seeding default categories...');

  let created = 0;
  // Idempotent: default categories are global (userId = null). Insert only missing ones,
  // never delete (deleting would break expenses referencing a default — FK Restrict).
  for (const category of DEFAULT_CATEGORIES) {
    const existing = await prisma.category.findFirst({
      where: { title: category.title, userId: null },
    });
    if (!existing) {
      await prisma.category.create({
        data: { title: category.title, isBase: category.isBase, userId: null },
      });
      created += 1;
    }
  }

  console.info(
    `Default categories ensured (${created} created, ${DEFAULT_CATEGORIES.length} total).`,
  );

  console.info('Seeding shop catalog...');

  for (const item of SHOP_CATALOG) {
    await prisma.shopItem.upsert({
      where: { id: item.id },
      create: {
        id: item.id,
        type: item.type,
        rarity: item.rarity,
        name: item.name,
        description: item.description,
        pricePoints: item.pricePoints,
        assetValue: item.assetValue,
      },
      update: {
        type: item.type,
        rarity: item.rarity,
        name: item.name,
        description: item.description,
        pricePoints: item.pricePoints,
        assetValue: item.assetValue,
      },
    });
  }

  console.info(`Shop catalog ensured (${SHOP_CATALOG.length} items upserted).`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
