require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const tabelas = await prisma.$queryRawUnsafe(
    "SELECT schemaname, tablename FROM pg_tables WHERE schemaname = 'public' ORDER BY tablename"
  );

  console.log("Tabelas encontradas pelo Prisma:");
  console.table(tabelas);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
