-- AlterTable
ALTER TABLE "User" ADD COLUMN     "displayName" TEXT,
ALTER COLUMN "name" DROP NOT NULL;
