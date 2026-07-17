/*
  Warnings:

  - You are about to drop the column `criado_em` on the `tokens_recuperacao` table. All the data in the column will be lost.
  - You are about to drop the `funcionarios` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "role" AS ENUM ('ADMIN', 'RH', 'FUNCIONARIO');

-- CreateEnum
CREATE TYPE "StatusProjeto" AS ENUM ('EM_ANDAMENTO', 'CONCLUIDO', 'CANCELADO');

-- DropForeignKey
ALTER TABLE "tokens_recuperacao" DROP CONSTRAINT "tokens_recuperacao_funcionario_id_fkey";

-- AlterTable
ALTER TABLE "tokens_recuperacao" DROP COLUMN "criado_em";

-- DropTable
DROP TABLE "funcionarios";

-- DropEnum
DROP TYPE "Role";

-- CreateTable
CREATE TABLE "autenticacao" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "perfil" TEXT,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "phone" TEXT,
    "birth" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "role" "role" DEFAULT 'FUNCIONARIO',
    "departamentoId" TEXT,

    CONSTRAINT "autenticacao_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "funcionario_id" INTEGER,
    "acao" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "criado_em" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "departamento" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "departamento_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projetos" (
    "id" SERIAL NOT NULL,
    "nome" TEXT NOT NULL,
    "descricao" TEXT,
    "dataInicio" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dataFim" TIMESTAMP(3),
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "projetos_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "projetos_funcionarios" (
    "id" SERIAL NOT NULL,
    "projetoId" INTEGER NOT NULL,
    "funcionarioId" INTEGER NOT NULL,
    "status" "StatusProjeto" NOT NULL DEFAULT 'EM_ANDAMENTO',
    "atribuidoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "projetos_funcionarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "relatorios" (
    "id" SERIAL NOT NULL,
    "titulo" TEXT NOT NULL,
    "descricao" TEXT,
    "caminhoArquivo" TEXT NOT NULL,
    "nomeArquivo" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "funcionarioId" INTEGER NOT NULL,

    CONSTRAINT "relatorios_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "autenticacao_email_key" ON "autenticacao"("email");

-- CreateIndex
CREATE UNIQUE INDEX "departamento_nome_key" ON "departamento"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "projetos_funcionarios_projetoId_funcionarioId_key" ON "projetos_funcionarios"("projetoId", "funcionarioId");

-- AddForeignKey
ALTER TABLE "autenticacao" ADD CONSTRAINT "autenticacao_departamentoId_fkey" FOREIGN KEY ("departamentoId") REFERENCES "departamento"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "tokens_recuperacao" ADD CONSTRAINT "tokens_recuperacao_funcionario_id_fkey" FOREIGN KEY ("funcionario_id") REFERENCES "autenticacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_funcionario_id_fkey" FOREIGN KEY ("funcionario_id") REFERENCES "autenticacao"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projetos_funcionarios" ADD CONSTRAINT "projetos_funcionarios_projetoId_fkey" FOREIGN KEY ("projetoId") REFERENCES "projetos"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projetos_funcionarios" ADD CONSTRAINT "projetos_funcionarios_funcionarioId_fkey" FOREIGN KEY ("funcionarioId") REFERENCES "autenticacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "relatorios" ADD CONSTRAINT "relatorios_funcionarioId_fkey" FOREIGN KEY ("funcionarioId") REFERENCES "autenticacao"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
