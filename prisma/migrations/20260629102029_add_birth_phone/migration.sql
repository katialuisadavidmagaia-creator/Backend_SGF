/*
  Warnings:

  - You are about to drop the column `telefone` on the `funcionarios` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "funcionarios" DROP COLUMN "telefone",
ADD COLUMN     "birth" TEXT,
ADD COLUMN     "phone" TEXT;
