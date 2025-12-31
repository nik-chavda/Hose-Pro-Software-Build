// Enhanced database service for app data (Users, Drawings, Notifications)
const { PrismaClient } = require('@prisma/client');

class AppDatabaseService {
  constructor() {
    this.prisma = new PrismaClient();
  }

  // ============================================
  // USER OPERATIONS
  // ============================================

  async createUser(userData) {
    try {
      const user = await this.prisma.user.create({
        data: userData
      });
      return user;
    } catch (error) {
      console.error('Error creating user:', error);
      throw error;
    }
  }

  async getUserById(id) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { id: parseInt(id) }
      });
      return user;
    } catch (error) {
      console.error('Error fetching user:', error);
      throw error;
    }
  }

  async getUserByUsername(username) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { username }
      });
      return user;
    } catch (error) {
      console.error('Error fetching user by username:', error);
      throw error;
    }
  }

  async getAllUsers() {
    try {
      const users = await this.prisma.user.findMany({
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          username: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          lastLogin: true
          // Don't return password
        }
      });
      return users;
    } catch (error) {
      console.error('Error fetching users:', error);
      throw error;
    }
  }

  async updateUser(id, userData) {
    try {
      const user = await this.prisma.user.update({
        where: { id: parseInt(id) },
        data: userData,
        select: {
          id: true,
          username: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
          createdAt: true,
          updatedAt: true,
          lastLogin: true
        }
      });
      return user;
    } catch (error) {
      console.error('Error updating user:', error);
      throw error;
    }
  }

  async deleteUser(id) {
    try {
      const user = await this.prisma.user.delete({
        where: { id: parseInt(id) }
      });
      return user;
    } catch (error) {
      console.error('Error deleting user:', error);
      throw error;
    }
  }

  async updateLastLogin(id) {
    try {
      const user = await this.prisma.user.update({
        where: { id: parseInt(id) },
        data: { lastLogin: new Date() }
      });
      return user;
    } catch (error) {
      console.error('Error updating last login:', error);
      throw error;
    }
  }

  // ============================================
  // HOSE DRAWING OPERATIONS
  // ============================================

  async createHoseDrawing(drawingData) {
    try {
      const { sleeves, comments, approvalHistory, ...mainData } = drawingData;

      const drawing = await this.prisma.hoseDrawing.create({
        data: {
          ...mainData,
          sleeves: sleeves ? {
            create: sleeves.map(sleeve => ({
              sleeveTypeId: sleeve.sleeveTypeId || 0,
              coverageType: sleeve.coverageType,
              startReference: sleeve.startReference,
              offsetMm: sleeve.offsetMm || 0,
              lengthMm: sleeve.lengthMm || 0,
              displayOrder: sleeve.displayOrder || 0
            }))
          } : undefined
        },
        include: {
          sleeves: true,
          comments: true,
          approvalHistory: true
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
      const drawing = await this.prisma.hoseDrawing.findUnique({
        where: { id: parseInt(id) },
        include: {
          sleeves: true,
          comments: { orderBy: { createdAt: 'asc' } },
          approvalHistory: { orderBy: { createdAt: 'asc' } }
        }
      });
      return drawing;
    } catch (error) {
      console.error('Error fetching hose drawing:', error);
      throw error;
    }
  }

  async getAllHoseDrawings() {
    try {
      const drawings = await this.prisma.hoseDrawing.findMany({
        orderBy: { createdAt: 'desc' },
        include: {
          sleeves: true,
          comments: { orderBy: { createdAt: 'asc' } },
          approvalHistory: { orderBy: { createdAt: 'asc' } }
        }
      });
      return drawings;
    } catch (error) {
      console.error('Error fetching hose drawings:', error);
      throw error;
    }
  }

  async getHoseDrawingsByUser(userId) {
    try {
      const drawings = await this.prisma.hoseDrawing.findMany({
        where: { createdBy: parseInt(userId) },
        orderBy: { createdAt: 'desc' },
        include: {
          sleeves: true,
          comments: { orderBy: { createdAt: 'asc' } },
          approvalHistory: { orderBy: { createdAt: 'asc' } }
        }
      });
      return drawings;
    } catch (error) {
      console.error('Error fetching user drawings:', error);
      throw error;
    }
  }

  async getHoseDrawingsByStatus(status) {
    try {
      const drawings = await this.prisma.hoseDrawing.findMany({
        where: { status },
        orderBy: { createdAt: 'desc' },
        include: {
          sleeves: true,
          comments: { orderBy: { createdAt: 'asc' } },
          approvalHistory: { orderBy: { createdAt: 'asc' } }
        }
      });
      return drawings;
    } catch (error) {
      console.error('Error fetching drawings by status:', error);
      throw error;
    }
  }

  async updateHoseDrawing(id, drawingData) {
    try {
      const { sleeves, comments, approvalHistory, ...mainData } = drawingData;

      // Delete existing sleeves if updating
      if (sleeves !== undefined) {
        await this.prisma.drawingSleeve.deleteMany({
          where: { drawingId: parseInt(id) }
        });
      }

      const drawing = await this.prisma.hoseDrawing.update({
        where: { id: parseInt(id) },
        data: {
          ...mainData,
          sleeves: sleeves ? {
            create: sleeves.map(sleeve => ({
              sleeveTypeId: sleeve.sleeveTypeId || 0,
              coverageType: sleeve.coverageType,
              startReference: sleeve.startReference,
              offsetMm: sleeve.offsetMm || 0,
              lengthMm: sleeve.lengthMm || 0,
              displayOrder: sleeve.displayOrder || 0
            }))
          } : undefined
        },
        include: {
          sleeves: true,
          comments: { orderBy: { createdAt: 'asc' } },
          approvalHistory: { orderBy: { createdAt: 'asc' } }
        }
      });
      return drawing;
    } catch (error) {
      console.error('Error updating hose drawing:', error);
      throw error;
    }
  }

  async deleteHoseDrawing(id) {
    try {
      const drawing = await this.prisma.hoseDrawing.delete({
        where: { id: parseInt(id) }
      });
      return drawing;
    } catch (error) {
      console.error('Error deleting hose drawing:', error);
      throw error;
    }
  }

  // ============================================
  // DRAWING COMMENTS
  // ============================================

  async addDrawingComment(commentData) {
    try {
      const comment = await this.prisma.drawingComment.create({
        data: commentData
      });
      return comment;
    } catch (error) {
      console.error('Error adding drawing comment:', error);
      throw error;
    }
  }

  // ============================================
  // DRAWING APPROVAL HISTORY
  // ============================================

  async addApprovalHistory(historyData) {
    try {
      const history = await this.prisma.drawingApprovalHistory.create({
        data: historyData
      });
      return history;
    } catch (error) {
      console.error('Error adding approval history:', error);
      throw error;
    }
  }

  // ============================================
  // NOTIFICATION OPERATIONS
  // ============================================

  async createNotification(notificationData) {
    try {
      const notification = await this.prisma.notification.create({
        data: notificationData
      });
      return notification;
    } catch (error) {
      console.error('Error creating notification:', error);
      throw error;
    }
  }

  async getUserNotifications(userId) {
    try {
      const notifications = await this.prisma.notification.findMany({
        where: { userId: parseInt(userId) },
        orderBy: { createdAt: 'desc' }
      });
      return notifications;
    } catch (error) {
      console.error('Error fetching user notifications:', error);
      throw error;
    }
  }

  async markNotificationAsRead(id) {
    try {
      const notification = await this.prisma.notification.update({
        where: { id: parseInt(id) },
        data: { read: true }
      });
      return notification;
    } catch (error) {
      console.error('Error marking notification as read:', error);
      throw error;
    }
  }

  async markAllNotificationsAsRead(userId) {
    try {
      const result = await this.prisma.notification.updateMany({
        where: { userId: parseInt(userId) },
        data: { read: true }
      });
      return result;
    } catch (error) {
      console.error('Error marking all notifications as read:', error);
      throw error;
    }
  }

  async deleteNotification(id) {
    try {
      const notification = await this.prisma.notification.delete({
        where: { id: parseInt(id) }
      });
      return notification;
    } catch (error) {
      console.error('Error deleting notification:', error);
      throw error;
    }
  }

  async deleteUserNotifications(userId) {
    try {
      const result = await this.prisma.notification.deleteMany({
        where: { userId: parseInt(userId) }
      });
      return result;
    } catch (error) {
      console.error('Error deleting user notifications:', error);
      throw error;
    }
  }

  async cleanupOldNotifications(days = 30) {
    try {
      const cutoffDate = new Date();
      cutoffDate.setDate(cutoffDate.getDate() - days);

      const result = await this.prisma.notification.deleteMany({
        where: {
          createdAt: {
            lt: cutoffDate
          }
        }
      });
      return result;
    } catch (error) {
      console.error('Error cleaning up old notifications:', error);
      throw error;
    }
  }

  // ============================================
  // UTILITY OPERATIONS
  // ============================================

  async disconnect() {
    try {
      await this.prisma.$disconnect();
    } catch (error) {
      console.error('Error disconnecting from database:', error);
    }
  }
}

module.exports = AppDatabaseService;
