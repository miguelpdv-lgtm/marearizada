-- CreateTable
CREATE TABLE "Supply" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "normalizedName" TEXT NOT NULL,
    "stock" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "Supply_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupplyAssignment" (
    "id" TEXT NOT NULL,
    "supplyId" TEXT NOT NULL,
    "staffId" TEXT NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "exhaustedAt" TIMESTAMP(3),
    "serviceCount" INTEGER,

    CONSTRAINT "SupplyAssignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ExpenseCategory" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "normalizedName" TEXT NOT NULL,

    CONSTRAINT "ExpenseCategory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "MonthlyExpense" (
    "categoryId" TEXT NOT NULL,
    "month" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,

    CONSTRAINT "MonthlyExpense_pkey" PRIMARY KEY ("categoryId","month")
);

-- CreateIndex
CREATE UNIQUE INDEX "Supply_normalizedName_key" ON "Supply"("normalizedName");

-- CreateIndex
CREATE INDEX "SupplyAssignment_staffId_exhaustedAt_idx" ON "SupplyAssignment"("staffId", "exhaustedAt");

-- CreateIndex
CREATE INDEX "SupplyAssignment_supplyId_idx" ON "SupplyAssignment"("supplyId");

-- CreateIndex
CREATE UNIQUE INDEX "ExpenseCategory_normalizedName_key" ON "ExpenseCategory"("normalizedName");

-- CreateIndex
CREATE INDEX "MonthlyExpense_month_idx" ON "MonthlyExpense"("month");

-- AddForeignKey
ALTER TABLE "SupplyAssignment" ADD CONSTRAINT "SupplyAssignment_supplyId_fkey" FOREIGN KEY ("supplyId") REFERENCES "Supply"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SupplyAssignment" ADD CONSTRAINT "SupplyAssignment_staffId_fkey" FOREIGN KEY ("staffId") REFERENCES "TeamMember"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MonthlyExpense" ADD CONSTRAINT "MonthlyExpense_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES "ExpenseCategory"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
