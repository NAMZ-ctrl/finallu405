import { prisma } from "./db";


const main = async () => {
 // seed script
  await prisma.shippingRate.upsert({
  where: { zone: "IBADAN" },
  update: { price: 5000 },
  create: { zone: "IBADAN", price: 5000 },
});
  console.log("Database seeded successfully.");
};

main();