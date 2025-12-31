-- CreateTable
CREATE TABLE "HoseDashSize" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "size" TEXT NOT NULL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "HoseType" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "FittingStandard" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "FittingShape" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "angle" INTEGER,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "SleeveType" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "TagOption" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "code" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "tagCount" INTEGER NOT NULL DEFAULT 1,
    "description" TEXT,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "PartNumberRule" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "template" TEXT NOT NULL,
    "description" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "priority" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "DrawingSleeve" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "drawingId" INTEGER NOT NULL,
    "sleeveTypeId" INTEGER NOT NULL,
    "coverageType" TEXT NOT NULL,
    "startReference" TEXT,
    "offsetMm" REAL,
    "lengthMm" REAL,
    "displayOrder" INTEGER NOT NULL DEFAULT 0,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "DrawingSleeve_drawingId_fkey" FOREIGN KEY ("drawingId") REFERENCES "HoseDrawingNew" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "HoseDrawingNew" (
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
    "createdBy" INTEGER,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "HoseType_code_key" ON "HoseType"("code");

-- CreateIndex
CREATE UNIQUE INDEX "FittingStandard_code_key" ON "FittingStandard"("code");

-- CreateIndex
CREATE UNIQUE INDEX "FittingShape_code_key" ON "FittingShape"("code");

-- CreateIndex
CREATE UNIQUE INDEX "SleeveType_code_key" ON "SleeveType"("code");

-- CreateIndex
CREATE UNIQUE INDEX "TagOption_code_key" ON "TagOption"("code");

-- CreateIndex
CREATE UNIQUE INDEX "HoseDrawingNew_partNumber_key" ON "HoseDrawingNew"("partNumber");
