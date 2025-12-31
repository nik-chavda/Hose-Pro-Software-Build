/*
  Warnings:

  - Added the required column `password` to the `User` table without a default value. This is not possible if the table is not empty.
  - Added the required column `username` to the `User` table without a default value. This is not possible if the table is not empty.

*/
-- CreateTable
CREATE TABLE "DrawingComment" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "drawingId" INTEGER NOT NULL,
    "userId" INTEGER NOT NULL,
    "userName" TEXT NOT NULL,
    "userRole" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DrawingComment_drawingId_fkey" FOREIGN KEY ("drawingId") REFERENCES "HoseDrawingNew" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "DrawingApprovalHistory" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "drawingId" INTEGER NOT NULL,
    "action" TEXT NOT NULL,
    "by" INTEGER NOT NULL,
    "byName" TEXT NOT NULL,
    "note" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "DrawingApprovalHistory_drawingId_fkey" FOREIGN KEY ("drawingId") REFERENCES "HoseDrawingNew" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "type" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "read" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Notification_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_HoseDrawingNew" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "partNumber" TEXT NOT NULL,
    "hoseDashSize" TEXT NOT NULL,
    "hoseTypeId" INTEGER NOT NULL,
    "endADashSize" TEXT NOT NULL,
    "endAUseSameSize" BOOLEAN NOT NULL DEFAULT false,
    "endAFittingStd" TEXT NOT NULL,
    "endAFittingShape" TEXT NOT NULL,
    "endAFittingSex" TEXT NOT NULL DEFAULT 'FEMALE',
    "endBDashSize" TEXT NOT NULL,
    "endBUseSameSize" BOOLEAN NOT NULL DEFAULT false,
    "endBFittingStd" TEXT NOT NULL,
    "endBFittingShape" TEXT NOT NULL,
    "endBFittingSex" TEXT NOT NULL DEFAULT 'FEMALE',
    "phaseAngle" INTEGER,
    "lengthMm" REAL NOT NULL,
    "lengthInch" REAL,
    "hasAbrasion" BOOLEAN NOT NULL DEFAULT false,
    "tagOptionId" INTEGER,
    "notes" TEXT,
    "drawingSvg" TEXT,
    "drawingPdf" TEXT,
    "status" TEXT NOT NULL DEFAULT 'DRAFT',
    "submittedForApprovalAt" DATETIME,
    "approvedByUserId" INTEGER,
    "approvedAt" DATETIME,
    "rejectedByUserId" INTEGER,
    "rejectedAt" DATETIME,
    "rejectionNote" TEXT,
    "rejectionCount" INTEGER NOT NULL DEFAULT 0,
    "resubmissionCount" INTEGER NOT NULL DEFAULT 0,
    "approvalNote" TEXT,
    "source" TEXT NOT NULL DEFAULT 'MANUAL',
    "importedAt" DATETIME,
    "createdBy" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "HoseDrawingNew_createdBy_fkey" FOREIGN KEY ("createdBy") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "HoseDrawingNew_approvedByUserId_fkey" FOREIGN KEY ("approvedByUserId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT "HoseDrawingNew_rejectedByUserId_fkey" FOREIGN KEY ("rejectedByUserId") REFERENCES "User" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);
INSERT INTO "new_HoseDrawingNew" ("createdAt", "createdBy", "drawingPdf", "drawingSvg", "endADashSize", "endAFittingSex", "endAFittingShape", "endAFittingStd", "endAUseSameSize", "endBDashSize", "endBFittingSex", "endBFittingShape", "endBFittingStd", "endBUseSameSize", "hasAbrasion", "hoseDashSize", "hoseTypeId", "id", "lengthInch", "lengthMm", "notes", "partNumber", "phaseAngle", "tagOptionId", "updatedAt") SELECT "createdAt", "createdBy", "drawingPdf", "drawingSvg", "endADashSize", "endAFittingSex", "endAFittingShape", "endAFittingStd", "endAUseSameSize", "endBDashSize", "endBFittingSex", "endBFittingShape", "endBFittingStd", "endBUseSameSize", "hasAbrasion", "hoseDashSize", "hoseTypeId", "id", "lengthInch", "lengthMm", "notes", "partNumber", "phaseAngle", "tagOptionId", "updatedAt" FROM "HoseDrawingNew";
DROP TABLE "HoseDrawingNew";
ALTER TABLE "new_HoseDrawingNew" RENAME TO "HoseDrawingNew";
CREATE UNIQUE INDEX "HoseDrawingNew_partNumber_key" ON "HoseDrawingNew"("partNumber");
CREATE TABLE "new_User" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "username" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "email" TEXT,
    "role" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdBy" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    "lastLogin" DATETIME
);
INSERT INTO "new_User" ("createdAt", "id", "name", "role", "updatedAt") SELECT "createdAt", "id", "name", "role", "updatedAt" FROM "User";
DROP TABLE "User";
ALTER TABLE "new_User" RENAME TO "User";
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");
PRAGMA foreign_key_check;
PRAGMA foreign_keys=ON;
