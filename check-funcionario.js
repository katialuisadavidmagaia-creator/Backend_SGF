require("dotenv").config();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

async function main() {
  const total = await prisma.funcionario.count();
  console.log("Funcionários encontrados:", total);
}

main()
  .catch((erro) => {
    console.error("Falha na consulta do modelo Funcionario:");
    console.error(erro);
  })
  .finally(() => prisma.$disconnect());
