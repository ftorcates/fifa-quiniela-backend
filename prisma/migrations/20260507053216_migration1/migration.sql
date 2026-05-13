/*
  Warnings:

  - You are about to drop the column `userId` on the `Ranking` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[ticketId]` on the table `Ranking` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `ticketId` to the `Ranking` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Ranking" DROP CONSTRAINT "Ranking_userId_fkey";

-- DropIndex
DROP INDEX "Ranking_userId_poolId_key";

-- AlterTable
ALTER TABLE "Ranking" DROP COLUMN "userId",
ADD COLUMN     "ticketId" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "Ranking_ticketId_key" ON "Ranking"("ticketId");

-- AddForeignKey
ALTER TABLE "Ranking" ADD CONSTRAINT "Ranking_ticketId_fkey" FOREIGN KEY ("ticketId") REFERENCES "Ticket"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
