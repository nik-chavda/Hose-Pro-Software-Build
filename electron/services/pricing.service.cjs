const { PrismaClient } = require('@prisma/client');

class PricingService {
    constructor() {
        this.prisma = new PrismaClient();
    }

    /**
     * Calculate the price of a hose assembly
     * @param {Object} hoseData - The hose configuration
     * @returns {Object} Price breakdown and total
     */
    async calculatePrice(hoseData) {
        try {
            const {
                hoseType,
                boreSize, // as integer, e.g. -4
                lengthMm,
                endAFittingType,
                endAFittingSize,
                endBFittingType,
                endBFittingSize,
                hasAbrasion,
                tagOptionId
            } = hoseData;

            let totalPrice = 0;
            let breakdown = {
                hose: 0,
                fittingA: 0,
                fittingB: 0,
                assembly: 0,
                sleeve: 0,
                tags: 0
            };

            // 1. Fetch relevant pricing rules
            const rules = await this.prisma.pricingRule.findMany({
                where: { isActive: true }
            });

            // Helper to find best matching rule
            const findRule = (type, criteria) => {
                return rules.find(r => {
                    if (r.ruleType !== type) return false;
                    // Match criteria if they exist in rule
                    // Schema uses 'partType' for both Hose Type and Fitting Type
                    if (r.partType && criteria.hoseType && r.partType !== criteria.hoseType) return false;
                    if (r.partType && criteria.partType && r.partType !== criteria.partType) return false;

                    if (r.partSize && r.partSize !== criteria.partSize) return false;
                    return true;
                });
            };

            const calculateItemPrice = (rule, quantity = 1) => {
                if (!rule) return 0;
                let price = 0;
                if (rule.fixedPrice) {
                    price = rule.fixedPrice;
                } else {
                    price = rule.costPrice * (1 + (rule.marginPercent / 100));
                }
                return price * quantity;
            };

            // 2. Hose Cost (Price per meter)
            // Convention: boreSize is int like -4. rule might store "-4" or just "4"
            // We'll normalize to string for comparison if rule uses string
            const hoseRule = findRule('HOSE', {
                partType: hoseType,
                partSize: boreSize.toString()
            });

            const lengthMeters = lengthMm / 1000;
            if (hoseRule) {
                // If fixedPrice is set, assumes per meter? Yes usually.
                breakdown.hose = calculateItemPrice(hoseRule, lengthMeters);
            } else {
                // Fallback or 0?
                console.warn(`No price rule found for Hose: ${hoseType} ${boreSize}`);
            }

            // 3. Fittings Cost
            const fittingARule = findRule('FITTING', { partType: endAFittingType, partSize: endAFittingSize });
            breakdown.fittingA = calculateItemPrice(fittingARule, 1);

            const fittingBRule = findRule('FITTING', { partType: endBFittingType, partSize: endBFittingSize });
            breakdown.fittingB = calculateItemPrice(fittingBRule, 1);

            // 4. Assembly Cost (Labor)
            // Often based on bore size
            const assemblyRule = findRule('ASSEMBLY', { partSize: boreSize.toString() }) || findRule('ASSEMBLY', {});
            breakdown.assembly = calculateItemPrice(assemblyRule, 1);

            // 5. Sleeve Cost
            if (hasAbrasion) {
                const sleeveRule = findRule('SLEEVE', { partSize: boreSize.toString() });
                breakdown.sleeve = calculateItemPrice(sleeveRule, lengthMeters);
            }

            // 6. Tag Cost
            if (tagOptionId) {
                // In real app, we need to fetch TagOption to know how many tags
                // For now assume 1 tag set
                const tagRule = findRule('TAG', {});
                breakdown.tags = calculateItemPrice(tagRule, 1);
            }

            // Total
            totalPrice = Object.values(breakdown).reduce((a, b) => a + b, 0);

            // Round to 2 decimals
            totalPrice = Math.round(totalPrice * 100) / 100;

            return {
                totalPrice,
                currency: 'USD',
                breakdown
            };

        } catch (error) {
            console.error('Error calculating price:', error);
            throw error;
        }
    }

    async disconnect() {
        await this.prisma.$disconnect();
    }
}

module.exports = PricingService;
