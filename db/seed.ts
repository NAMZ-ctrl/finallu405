import { prisma } from "./db";
import { sampleData } from "./data";

const main = async () => {
 // seed script
await prisma.shippingRate.deleteMany();
await prisma.shippingRate.createMany({
  data: [
    { zone: "LAGOS", price: 6000 },
    { zone: "INTERSTATE", price: 10000 }, // adjust to whatever your actual interstate rate is
  ],
});
  console.log("Database seeded successfully.");
};

main();