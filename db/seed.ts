import { prisma } from "./db";
import { sampleData } from "./data";

const main = async () => {
  await prisma.product.deleteMany();
  await prisma.account.deleteMany();
  await prisma.session.deleteMany();
  await prisma.verificationToken.deleteMany();
  await prisma.user.deleteMany();
  await prisma.lagosAreaZone.deleteMany();
  await prisma.shippingRate.deleteMany();

  await prisma.user.createMany({ data: sampleData.users });

  await prisma.shippingRate.createMany({
    data: sampleData.shippingRates,
  });

  await prisma.lagosAreaZone.createMany({
    data: sampleData.lagosAreaZones,
  });

  console.log("Database seeded successfully.");
};

main();