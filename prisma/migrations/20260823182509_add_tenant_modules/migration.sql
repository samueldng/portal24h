-- CreateEnum
CREATE TYPE "Module" AS ENUM ('COMERCIO', 'CONSTRUCAO', 'RESTAURANTE');

-- AlterTable
ALTER TABLE "Tenant" ADD COLUMN     "modules" "Module"[] DEFAULT ARRAY['COMERCIO']::"Module"[];
