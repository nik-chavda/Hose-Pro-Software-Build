const { PrismaClient } = require('@prisma/client');

class InventoryService {
    constructor() {
        this.prisma = new PrismaClient();
    }

    /**
     * Check if a specific hose drawing is available in stock
     * @param {number} drawingId 
     * @returns {Promise<number>} Total quantity available
     */
    async checkStockAvailability(drawingId) {
        try {
            // Find all physical hoses for this drawing that are IN_STOCK
            const stockItems = await this.prisma.physicalHose.findMany({
                where: {
                    hoseDrawingId: parseInt(drawingId),
                    status: 'IN_STOCK'
                }
            });

            // Sum quantities
            const totalQuantity = stockItems.reduce((sum, item) => sum + item.quantity, 0);
            return totalQuantity;
        } catch (error) {
            console.error('Error checking stock availability:', error);
            throw error;
        }
    }

    /**
     * Add a hose to inventory (Finished Good)
     * @param {Object} itemData 
     */
    async addToInventory(itemData) {
        try {
            const newItem = await this.prisma.physicalHose.create({
                data: {
                    ...itemData,
                    status: 'IN_STOCK',
                    quantity: itemData.quantity || 1
                }
            });
            return newItem;
        } catch (error) {
            console.error('Error adding to inventory:', error);
            throw error;
        }
    }

    /**
     * Deduct stock (Consume a hose)
     * @param {number} physicalHoseId 
     * @param {number} quantityToDeduct 
     * @param {string} reason 
     */
    async consumeStock(physicalHoseId, quantityToDeduct, reason, userId) {
        try {
            return await this.prisma.$transaction(async (tx) => {
                // 1. Get current item
                const item = await tx.physicalHose.findUnique({
                    where: { id: parseInt(physicalHoseId) }
                });

                if (!item) throw new Error('Inventory item not found');
                if (item.quantity < quantityToDeduct) throw new Error('Insufficient stock');

                // 2. Deduct quantity
                const newQuantity = item.quantity - quantityToDeduct;
                let updatedItem;

                if (newQuantity === 0) {
                    // Option A: Delete? Option B: Mark as OUT_OF_STOCK?
                    // Let's mark as EXHAUSTED or keep IN_STOCK with 0?
                    // Usually strict inventory keeps 0 or deletes.
                    // Let's update to 0.
                    updatedItem = await tx.physicalHose.update({
                        where: { id: item.id },
                        data: { quantity: 0, status: 'OUT_OF_STOCK' }
                    });
                } else {
                    updatedItem = await tx.physicalHose.update({
                        where: { id: item.id },
                        data: { quantity: newQuantity }
                    });
                }

                // 3. Log usage (if we had a UsageLog table, explicitly requested?)
                // Task says "Add transaction support". The prisma.$transaction handles the atomicity.
                // We could log to AuditLog.
                if (userId) {
                    await tx.auditLog.create({
                        data: {
                            userId: userId,
                            action: 'STOCK_DEDUCT',
                            tableName: 'PhysicalHose',
                            recordId: item.id,
                            description: `Consumed ${quantityToDeduct}. Reason: ${reason}`
                        }
                    });
                }

                return updatedItem;
            });
        } catch (error) {
            console.error('Error consuming stock:', error);
            throw error;
        }
    }

    async getAllInventory() {
        try {
            return await this.prisma.physicalHose.findMany({
                where: { status: 'IN_STOCK' },
                include: { hoseDrawing: true },
                orderBy: { createdAt: 'desc' }
            });
        } catch (error) {
            console.error('Error fetching inventory:', error);
            throw error;
        }
    }

    async disconnect() {
        await this.prisma.$disconnect();
    }
}

module.exports = InventoryService;
