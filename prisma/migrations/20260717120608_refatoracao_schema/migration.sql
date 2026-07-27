/*
  Warnings:

  - You are about to drop the column `expira_em` on the `tokens_recuperacao` table. All the data in the column will be lost.
  - You are about to drop the column `funcionario_id` on the `tokens_recuperacao` table. All the data in the column will be lost.
  - You are about to drop the `AuditLog` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `autenticacao` table. If the table is not empty, all the data it contains will be lost.
  - You are about to drop the `departamento` table. If the table is not empty, all the data it contains will be lost.
  - A unique constraint covering the columns `[funcionarioId]` on the table `tokens_recuperacao` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `expiraEm` to the `tokens_recuperacao` table without a default value. This is not possible if the table is not empty.
  - Added the required column `funcionarioId` to the `tokens_recuperacao` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "Role" AS ENUM ('ADMIN', 'RH', 'FUNCIONARIO');

-- DropForeignKey
ALTER TABLE "AuditLog" DROP CONSTRAINT "AuditLog_funcionario_id_fkey";

-- DropForeignKey


-- DropForeignKey
ALTER TABLE "projetos_funcionarios" DROP CONSTRAINT "projetos_funcionarios_funcionarioId_fkey";

-- DropForeignKey
ALTER TABLE "relatorios" DROP CONSTRAINT "relatorios_funcionarioId_fkey";

-- DropForeignKey
ALTER TABLE "tokens_recuperacao" DROP CONSTRAINT "tokens_recuperacao_funcionario_id_fkey";

-- DropIndex
DROP INDEX "tokens_recuperacao_funcionario_id_key";

-- AlterTable
ALTER TABLE "tokens_recuperacao" DROP COLUMN "expira_em",
DROP COLUMN "funcionario_id",
ADD COLUMN     "expiraEm" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "funcionarioId" INTEGER NOT NULL;

-- DropTable
DROP TABLE "AuditLog";

-- DropTable
DROP TABLE "autenticacao";

-- DropTable
DROP TABLE "departamento";

-- DropEnum
DROP TYPE "role";

-- CreateTable
CREATE TABLE "funcionarios" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "perfil" TEXT,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "phone" TEXT,
    "birth" TEXT,
    "ativo" BOOLEAN NOT NULL DEFAULT true,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "role" "Role" NOT NULL DEFAULT 'FUNCIONARIO',


    CONSTRAINT "funcionarios_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "audit_logs" (
    "id" TEXT NOT NULL,
    "funcionarioId" INTEGER,
    "acao" TEXT NOT NULL,
    "descricao" TEXT NOT NULL,
    "criadoEm" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "departamentos" (
    "id" TEXT NOT NULL,
    "nome" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "departamentos_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "funcionarios_email_key" ON "funcionarios"("email");

-- CreateIndex
CREATE UNIQUE INDEX "departamentos_nome_key" ON "departamentos"("nome");

-- CreateIndex
CREATE UNIQUE INDEX "tokens_recuperacao_funcionarioId_key" ON "tokens_recuperacao"("funcionarioId");

-- AddForeignKey


-- AddForeignKey
ALTER TABLE "tokens_recuperacao" ADD CONSTRAINT "tokens_recuperacao_funcionarioId_fkey" FOREIGN KEY ("funcionarioId") REFERENCES "funcionarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "audit_logs" ADD CONSTRAINT "audit_logs_funcionarioId_fkey" FOREIGN KEY ("funcionarioId") REFERENCES "funcionarios"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "projetos_funcionarios" ADD CONSTRAINT "projetos_funcionarios_funcionarioId_fkey" FOREIGN KEY ("funcionarioId") REFERENCES "funcionarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "relatorios" ADD CONSTRAINT "relatorios_funcionarioId_fkey" FOREIGN KEY ("funcionarioId") REFERENCES "funcionarios"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
