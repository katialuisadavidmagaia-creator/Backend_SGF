require("dotenv").config();
const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const resultado = await prisma.$queryRawUnsafe(`
    SELECT
      current_database() AS base_dados,
      inet_server_addr()::text AS endereco,
      inet_server_port() AS porta,
      (SELECT oid FROM pg_database WHERE datname = current_database()) AS id_base_dados,
      (SELECT count(*) FROM pg_tables WHERE schemaname = 'public') AS total_tabelas
  `);
  console.table(resultado);
}

main().catch(console.error).finally(() => prisma.$disconnect());
