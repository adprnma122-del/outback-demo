import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱  Seeding database…');

  // ── Store Settings ─────────────────────────────────────────────────────────
  await prisma.storeSetting.upsert({
    where: { id: 'singleton' },
    update: {},
    create: {
      id: 'singleton',
      name: 'Outback Smash Burgers',
      address: '12 Marine Parade, Bondi Beach NSW 2026',
      hours: 'Open 11am–10pm',
      primaryColor: '#D4A843',
      heroSubtitle: 'Freshly Smashed Daily — Bondi Beach, Sydney',
    },
  });

  // ── Menu Items ─────────────────────────────────────────────────────────────
  const menuData = [
    // Smash Burgers
    {
      name: 'The Classic Smash',
      description: 'Double smashed beef patty, American cheese, pickles, onion, mustard & ketchup on a toasted brioche bun.',
      price: 16.90,
      category: 'Smash Burgers',
      image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=600&q=80',
      popular: true,
      sortOrder: 1,
    },
    {
      name: 'Outback BBQ Stack',
      description: 'Triple smash patty, smoked bacon, cheddar, crispy onion rings, house BBQ sauce.',
      price: 21.90,
      category: 'Smash Burgers',
      image: 'https://images.unsplash.com/photo-1553979459-d2229ba7433b?w=600&q=80',
      popular: true,
      sortOrder: 2,
    },
    {
      name: 'Mushroom Swiss Melt',
      description: 'Smashed patty, sautéed mushrooms, Swiss cheese, garlic aioli, rocket leaves.',
      price: 18.50,
      category: 'Smash Burgers',
      image: 'https://images.unsplash.com/photo-1572802419224-296b0aeee0d9?w=600&q=80',
      popular: false,
      sortOrder: 3,
    },
    {
      name: 'Spicy Aussie Kick',
      description: 'Double patty, jalapeños, pepper jack cheese, chipotle mayo, shredded iceberg.',
      price: 19.90,
      category: 'Smash Burgers',
      image: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?w=600&q=80',
      popular: false,
      sortOrder: 4,
    },
    // Loaded Fries
    {
      name: 'Classic Cheese Fries',
      description: 'Crispy golden fries smothered in house cheese sauce and chives.',
      price: 10.90,
      category: 'Loaded Fries',
      image: 'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=600&q=80',
      popular: true,
      sortOrder: 5,
    },
    {
      name: 'Bacon Ranch Loaded',
      description: 'Fries topped with smoked bacon bits, ranch drizzle, shredded cheese, spring onion.',
      price: 13.90,
      category: 'Loaded Fries',
      image: 'https://images.unsplash.com/photo-1630431341973-02e1b662ec35?w=600&q=80',
      popular: false,
      sortOrder: 6,
    },
    {
      name: 'Truffle Parmesan',
      description: 'Waffle fries tossed in truffle oil, shaved parmesan, fresh rosemary.',
      price: 14.50,
      category: 'Loaded Fries',
      image: 'https://images.unsplash.com/photo-1541592106381-b31e9677c0e5?w=600&q=80',
      popular: false,
      sortOrder: 7,
    },
    {
      name: 'Chilli Cheese',
      description: 'Fries piled with beef chilli, cheddar, sour cream, fresh coriander.',
      price: 15.90,
      category: 'Loaded Fries',
      image: 'https://images.unsplash.com/photo-1619740455153-ab3b82f8fe0b?w=600&q=80',
      popular: false,
      sortOrder: 8,
    },
    // Cold Drinks
    {
      name: 'Lemon Mint Cooler',
      description: 'Fresh squeezed lemon, mint syrup, sparkling water over ice.',
      price: 6.50,
      category: 'Cold Drinks',
      image: 'https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=600&q=80',
      popular: false,
      sortOrder: 9,
    },
    {
      name: 'Classic Cola',
      description: 'Ice cold Coca-Cola served in a frosted glass.',
      price: 4.90,
      category: 'Cold Drinks',
      image: 'https://images.unsplash.com/photo-1581006852262-e4307cf6283a?w=600&q=80',
      popular: true,
      sortOrder: 10,
    },
    {
      name: 'Watermelon Crush',
      description: 'Blended fresh watermelon, lime juice, sparkling water.',
      price: 7.50,
      category: 'Cold Drinks',
      image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=600&q=80',
      popular: false,
      sortOrder: 11,
    },
    {
      name: 'Iced Peach Tea',
      description: 'Brewed black tea with peach syrup and lemon slices over crushed ice.',
      price: 6.90,
      category: 'Cold Drinks',
      image: 'https://images.unsplash.com/photo-1499638673689-79a0b5115d87?w=600&q=80',
      popular: false,
      sortOrder: 12,
    },
    // Shakes
    {
      name: 'Salted Caramel Shake',
      description: 'Thick vanilla soft serve blended with house salted caramel sauce, topped with whipped cream.',
      price: 10.90,
      category: 'Shakes',
      image: 'https://images.unsplash.com/photo-1572490122747-3e9197aa173c?w=600&q=80',
      popular: true,
      sortOrder: 13,
    },
    {
      name: 'Double Choc Fudge',
      description: 'Rich chocolate ice cream, chocolate fudge swirl, crushed Oreo crumble.',
      price: 11.90,
      category: 'Shakes',
      image: 'https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=600&q=80',
      popular: false,
      sortOrder: 14,
    },
    {
      name: 'Strawberry Fields',
      description: 'Fresh strawberry purée blended with vanilla soft serve and house strawberry milk.',
      price: 10.50,
      category: 'Shakes',
      image: 'https://images.unsplash.com/photo-1553361371-9b22f78e8b1d?w=600&q=80',
      popular: false,
      sortOrder: 15,
    },
    {
      name: 'Peanut Butter Crunch',
      description: 'Creamy peanut butter, banana, vanilla ice cream, crushed peanuts on top.',
      price: 12.50,
      category: 'Shakes',
      image: 'https://images.unsplash.com/photo-1541658016709-a7b3a4ff1dc5?w=600&q=80',
      popular: false,
      sortOrder: 16,
    },
  ];

  for (const item of menuData) {
    await prisma.menuItem.upsert({
      where: { name: item.name },
      update: { price: item.price, available: true },
      create: { ...item, available: true },
    });
  }

  console.log(`✅  Seeded ${menuData.length} menu items + store settings.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
