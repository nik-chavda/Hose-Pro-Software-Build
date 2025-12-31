-- CreateTable
CREATE TABLE "HoseTemplate" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "boreSizeMin" INTEGER NOT NULL,
    "boreSizeMax" INTEGER NOT NULL,
    "hoseType" TEXT NOT NULL,
    "minWorkingPressure" INTEGER NOT NULL,
    "minBendRadius" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "HoseDrawing" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "hoseCode" TEXT NOT NULL,
    "templateId" INTEGER NOT NULL,
    "boreSize" INTEGER NOT NULL,
    "hoseType" TEXT NOT NULL,
    "length" REAL NOT NULL,
    "endAFittingType" TEXT NOT NULL,
    "endAFittingSize" TEXT NOT NULL,
    "endAAngle" INTEGER NOT NULL,
    "endAGender" TEXT NOT NULL,
    "endBFittingType" TEXT NOT NULL,
    "endBFittingSize" TEXT NOT NULL,
    "endBAngle" INTEGER NOT NULL,
    "endBGender" TEXT NOT NULL,
    "sleeve" TEXT,
    "pressureRating" INTEGER NOT NULL,
    "drawingData" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "HoseDrawing_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "HoseTemplate" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "HoseBaseData" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "hoseDrawingId" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "HoseBaseData_hoseDrawingId_fkey" FOREIGN KEY ("hoseDrawingId") REFERENCES "HoseDrawing" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "PhysicalHose" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "hoseBaseDataId" INTEGER NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 0,
    "locationId" INTEGER,
    "status" TEXT NOT NULL,
    "installationDate" DATETIME,
    "expectedLife" DATETIME,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "PhysicalHose_hoseBaseDataId_fkey" FOREIGN KEY ("hoseBaseDataId") REFERENCES "HoseBaseData" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "PhysicalHose_locationId_fkey" FOREIGN KEY ("locationId") REFERENCES "InventoryLocation" ("id") ON DELETE SET NULL ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "InventoryLocation" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "PricingRule" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "hoseType" TEXT,
    "boreSize" INTEGER,
    "pricePerMeter" REAL NOT NULL,
    "fittingType" TEXT,
    "fittingSize" TEXT,
    "fittingPrice" REAL,
    "sleevePrice" REAL,
    "assemblyCost" REAL,
    "marginPercent" REAL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Supplier" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "contactPerson" TEXT,
    "email" TEXT,
    "phone" TEXT,
    "address" TEXT,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "User" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "name" TEXT NOT NULL,
    "role" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "userId" INTEGER NOT NULL,
    "action" TEXT NOT NULL,
    "tableName" TEXT NOT NULL,
    "recordId" INTEGER NOT NULL,
    "description" TEXT,
    "timestamp" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "HoseDrawing_hoseCode_key" ON "HoseDrawing"("hoseCode");

-- CreateIndex
CREATE UNIQUE INDEX "HoseBaseData_hoseDrawingId_key" ON "HoseBaseData"("hoseDrawingId");
