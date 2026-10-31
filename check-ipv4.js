require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const url = process.env.DATABASE_URL.replace("localhost", "127.0.0.1");
const prisma = new PrismaClient({
  datasources: { db: { url } }
});

async function main() {
  const resultado = await prisma.$queryRawUnsafe(
    "SELECT current_database() AS db, current_schema() AS esquema, inet_server_addr()::text AS servidor, inet_server_port() AS porta, (SELECT count(*) FROM pg_tables WHERE schemaname = 'public') AS total_tabelas"
  );

  console.log("Resultado da ligação IPv4:");
  console.log(resultado);
}

main()
  .catch((erro) => console.error("ERRO:", erro))
  .finally(() => prisma.$disconnect());
