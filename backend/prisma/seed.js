import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../src/utils/helpers.js';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clear existing data (be careful with this in production!)
  // await prisma.message.deleteMany({});
  // await prisma.payment.deleteMany({});
  // await prisma.application.deleteMany({});
  // await prisma.campaign.deleteMany({});
  // await prisma.creatorProfile.deleteMany({});
  // await prisma.brandProfile.deleteMany({});
  // await prisma.user.deleteMany({});

  // Create test creator
  const creatorPassword = await hashPassword('password123');
  const creator = await prisma.user.create({
    data: {
      email: 'creator@example.com',
      passwordHash: creatorPassword,
      name: 'Sarah Johnson',
      role: 'creator',
      verified: true,
      creatorProfile: {
        create: {
          followers: 150000,
          engagementRate: 4.5,
          niches: ['fashion', 'lifestyle'],
          monthlyViews: 500000,
          avgRate: 5000,
          socialLinks: {
            instagram: 'sarahjohnson',
            tiktok: 'sarahj',
          },
        },
      },
    },
  });

  console.log('✓ Creator created:', creator.email);

  // Create test brand
  const brandPassword = await hashPassword('password123');
  const brand = await prisma.user.create({
    data: {
      email: 'brand@example.com',
      passwordHash: brandPassword,
      name: 'Fashion Co',
      role: 'brand',
      verified: true,
      brandProfile: {
        create: {
          companyName: 'Fashion Co',
          website: 'https://fashionco.com',
          industry: 'fashion',
          foundedYear: 2020,
        },
      },
    },
  });

  console.log('✓ Brand created:', brand.email);

  // Create test campaign
  const campaign = await prisma.campaign.create({
    data: {
      brandId: brand.id,
      title: 'Summer Collection Launch Campaign',
      description: 'We are looking for fashion and lifestyle influencers to promote our summer collection',
      budget: 50000,
      category: 'fashion',
      platform: 'instagram',
      niche: 'fashion',
      deliverables: 5,
      requirements: ['Instagram posts', 'Stories', 'Reels'],
      deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      maxCreators: 10,
      status: 'active',
    },
  });

  console.log('✓ Campaign created:', campaign.title);

  // Create test application
  const application = await prisma.application.create({
    data: {
      campaignId: campaign.id,
      creatorId: creator.id,
      proposal: 'I would love to collaborate on your summer collection launch! My followers love fashion and I think your brand is a great fit.',
      proposedRate: 8000,
      status: 'pending',
    },
  });

  console.log('✓ Application created');

  // Create test messages
  const message = await prisma.message.create({
    data: {
      senderId: creator.id,
      receiverId: brand.id,
      content: 'Hi! I just applied to your summer campaign. Looking forward to discussing the details!',
      status: 'delivered',
    },
  });

  console.log('✓ Message created');

  console.log('\n✅ Database seeded successfully!');
  console.log('\nTest Credentials:');
  console.log('Creator: creator@example.com / password123');
  console.log('Brand: brand@example.com / password123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
