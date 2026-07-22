import { prisma } from "./db";
import { sampleData } from "./data";

const main = async () => {

  await prisma.user.deleteMany();


  await prisma.user.createMany({ data: sampleData.users });


  console.log("Database seeded successfully.");
};

main();