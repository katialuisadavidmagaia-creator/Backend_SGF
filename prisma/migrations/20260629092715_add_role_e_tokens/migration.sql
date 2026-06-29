/*
  Warnings:

  - The values [GESTOR,UTILIZADOR] on the enum `Role` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "Role_new" AS ENUM ('ADMIN', 'RH', 'FUNCIONARIO');
ALTER TABLE "public"."funcionarios" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "funcionarios" ALTER COLUMN "role" TYPE "Role_new" USING ("role"::text::"Role_new");
ALTER TYPE "Role" RENAME TO "Role_old";
ALTER TYPE "Role_new" RENAME TO "Role";
DROP TYPE "public"."Role_old";
ALTER TABLE "funcionarios" ALTER COLUMN "role" SET DEFAULT 'FUNCIONARIO';
COMMIT;

-- AlterTable
ALTER TABLE "funcionarios" ALTER COLUMN "role" SET DEFAULT 'FUNCIONARIO';
