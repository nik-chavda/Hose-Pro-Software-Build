// Node-only database service for Electron main process
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

class DatabaseService {
  constructor() {
    this.prisma = new PrismaClient();
  }

  // ============================================
  // User Authentication & Management
  // ============================================

  async authenticateUser(username, password) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { username },
        include: { rolePermissions: true } // Include permissions
      });

      if (!user) return null;

      // Compare hashed password
      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) return null;

      await this.prisma.user.update({
        where: { id: user.id },
        data: { lastLogin: new Date() }
      });

      return user;
    } catch (error) {
      console.error('Error authenticating user:', error);
      throw error;
    }
  }

  async createUser(userData) {
    try {
      return await this.prisma.user.create({ data: userData });
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async getUserByUsername(username) {
    try {
      return await this.prisma.user.findUnique({ where: { username } });
    } catch (error) {
      console.error('Error fetching user:', error);
      throw error;
    }
  }

  async getAllUsers() {
    try {
      return await this.prisma.user.findMany({
        orderBy: { username: 'asc' },
        select: {
          id: true,
          username: true,
          name: true,
          role: true,
          email: true,
          isActive: true,
          lastLogin: true,
          createdAt: true
        }
      });
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  }

  async updateUser(id, userData) {
    try {
      return await this.prisma.user.update({
        where: { id: parseInt(id) },
        data: userData
      });
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  async deleteUser(id) {
    try {
      return await this.prisma.user.delete({
        where: { id: parseInt(id) }
      });
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }

  // ============================================
  // Hose Template Operations
  // ============================================

  async createHoseTemplate(templateData) {
    try {
      return await this.prisma.hoseTemplate.create({ data: templateData });
    } catch (error) {
      console.error('Error creating hose template:', error);
      throw error;
    }
  }

  async getAllHoseTemplates() {
    try {
      return await this.prisma.hoseTemplate.findMany({
        orderBy: { name: 'asc' }
      });
    } catch (error) {
      console.error('Error fetching hose templates:', error);
      throw error;
    }
  }

  // ============================================
  // Hose Drawing Operations
  // ============================================

  async createHoseDrawing(drawingData) {
    try {
      // Create drawing with nested sleeves if provided
      const { sleeves, ...mainData } = drawingData;

      const drawing = await this.prisma.hoseDrawing.create({
        data: {
          ...mainData,
          sleeves: sleeves ? {
            create: sleeves
          } : undefined
        }
      });
      return drawing;
    } catch (error) {
      console.error('Error creating hose drawing:', error);
      throw error;
    }
  }

  async getHoseDrawingById(id) {
    try {
      return await this.prisma.hoseDrawing.findUnique({
        where: { id: parseInt(id) },
        include: {
          sleeves: true,
          comments: true,
          approvalHistory: true,
          creator: { select: { name: true } }
        }
      });
    } catch (error) {
      console.error('Error fetching hose drawing:', error);
      throw error;
    }
  }

  async getAllHoseDrawings(filter = {}) {
    try {
      const where = {};
      console.log('[DB Service] getAllHoseDrawings called with filter:', filter);

      if (filter.status) {
        where.status = filter.status;
      }
      // If filtering by source (e.g. IMPORTED)
      if (filter.source) {
        where.source = filter.source;
      }

      // Complex filter: Approved OR Imported
      if (filter.approvedOrImported) {
        where.OR = [
          { status: 'APPROVED' },
          { source: 'IMPORTED' }
        ];
      }

      console.log('[DB Service] Final where clause:', JSON.stringify(where, null, 2));

      const results = await this.prisma.hoseDrawing.findMany({
        where,
        orderBy: { updatedAt: 'desc' },
        include: {
          creator: { select: { name: true } },
          physicalHoses: {
            where: { status: 'IN_STOCK' },
            select: { quantity: true }
          }
        }
      });

      console.log('[DB Service] Found', results.length, 'hoses');
      results.forEach(h => console.log(`  - ${h.partNumber}: status=${h.status}, source=${h.source}`));

      return results;
    } catch (error) {
      console.error('Error fetching hose drawings:', error);
      throw error;
    }
  }

  async updateHoseDrawing(id, drawingData) {
    try {
      const { sleeves, ...mainData } = drawingData;

      // If updating sleeves, delete old ones and create new ones (simplest approach)
      if (sleeves) {
        await this.prisma.drawingSleeve.deleteMany({
          where: { drawingId: parseInt(id) }
        });
        // Add new sleeves logic would go here if needed in same transaction
      }

      return await this.prisma.hoseDrawing.update({
        where: { id: parseInt(id) },
        data: mainData
      });
    } catch (error) {
      console.error('Error updating hose drawing:', error);
      throw error;
    }
  }

  async deleteHoseDrawing(id) {
    try {
      return await this.prisma.hoseDrawing.delete({
        where: { id: parseInt(id) }
      });
    } catch (error) {
      console.error('Error deleting hose drawing:', error);
      throw error;
    }
  }

  // ============================================
  // Inventory (Physical Hose) Operations
  // ============================================

  async createPhysicalHose(hoseData) {
    try {
      return await this.prisma.physicalHose.create({ data: hoseData });
    } catch (error) {
      console.error('Error creating physical hose:', error);
      throw error;
    }
  }

  async getAllPhysicalHoses() {
    try {
      return await this.prisma.physicalHose.findMany({
        orderBy: { createdAt: 'desc' },
        include: { hoseDrawing: true }
      });
    } catch (error) {
      console.error('Error fetching inventory:', error);
      throw error;
    }
  }

  // ============================================
  // Pricing Rules Operations
  // ============================================

  async getAllPricingRules() {
    try {
      return await this.prisma.pricingRule.findMany({
        where: { isActive: true },
        include: { supplier: true }
      });
    } catch (error) {
      console.error('Error fetching pricing rules:', error);
      throw error;
    }
  }

  // ============================================
  // Sleeve Types
  // ============================================

  async getAllSleeveTypes() {
    try {
      return await this.prisma.sleeveType.findMany({
        where: { isActive: true },
        orderBy: { displayOrder: 'asc' }
      });
    } catch (error) {
      console.error('Error fetching sleeve types:', error);
      throw error;
    }
  }

  // Close database connection
  async disconnect() {
    try {
      await this.prisma.$disconnect();
    } catch (error) {
      console.error('Error disconnecting from database:', error);
    }
  }
}

module.exports = DatabaseService;