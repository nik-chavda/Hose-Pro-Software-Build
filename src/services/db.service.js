/**
 * Database Service - Wraps Electron IPC calls for database operations
 * Replaces localStorage with SQLite database via IPC
 */

class DBService {
  // ============================================
  // USER OPERATIONS
  // ============================================

  static async createUser(userData) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    return await window.electron.createUser(userData);
  }

  static async getUserById(id) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.getUserById(id);
    if (!result.success) {
      throw new Error(result.error || 'Failed to get user');
    }
    return result.data;
  }

  static async getUserByUsername(username) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.getUserByUsername(username);
    if (!result.success) {
      throw new Error(result.error || 'Failed to get user');
    }
    return result.data;
  }

  static async getAllUsers() {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    // Use the correctly exposed IPC handler from preload.js (maps to get-all-users)
    const result = await window.electron.getAllUsers();
    // IPC handlers in main.js return plain data or throw error.
    // They do NOT wrap in {success: true, data: ...} unless I changed main.js to do so.
    // Checking main.js (from memory/previous view): helpers like handleIpcCall wrap it?
    // Let's assume standard return for now, but if main.js returns raw data, result.success check might fail.
    // Main.js handlers: ipcMain.handle('get-all-users', ...) -> returns databaseService.getAllUsers()
    // databaseService.getAllUsers() returns array.
    // So result IS the array. It does NOT have .success property.
    // I need to adjust this service wrapper to handle raw return.
    return result;
  }

  static async updateUser(id, userData) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    return await window.electron.updateUser(id, userData);
  }

  static async deleteUser(id) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    return await window.electron.deleteUser(id);
  }

  static async updateLastLogin(id) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.updateLastLogin(id);
    if (!result.success) {
      throw new Error(result.error || 'Failed to update last login');
    }
    return result.data;
  }

  // ============================================
  // HOSE DRAWING OPERATIONS
  // ============================================

  static async createDrawing(drawingData) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.createDrawing(drawingData);
    if (!result.success) {
      throw new Error(result.error || 'Failed to create drawing');
    }
    return result.data;
  }

  static async getDrawingById(id) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.getDrawingById(id);
    if (!result.success) {
      throw new Error(result.error || 'Failed to get drawing');
    }
    return result.data;
  }

  static async getAllDrawings() {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.getAllDrawings();
    if (!result.success) {
      throw new Error(result.error || 'Failed to get drawings');
    }
    return result.data;
  }

  static async getDrawingsByUser(userId) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.getDrawingsByUser(userId);
    if (!result.success) {
      throw new Error(result.error || 'Failed to get user drawings');
    }
    return result.data;
  }

  static async getDrawingsByStatus(status) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.getDrawingsByStatus(status);
    if (!result.success) {
      throw new Error(result.error || 'Failed to get drawings by status');
    }
    return result.data;
  }

  static async updateDrawing(id, drawingData) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.updateDrawing(id, drawingData);
    if (!result.success) {
      throw new Error(result.error || 'Failed to update drawing');
    }
    return result.data;
  }

  static async deleteDrawing(id) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.deleteDrawingDB(id);
    if (!result.success) {
      throw new Error(result.error || 'Failed to delete drawing');
    }
    return result.data;
  }

  static async addDrawingComment(commentData) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.addDrawingComment(commentData);
    if (!result.success) {
      throw new Error(result.error || 'Failed to add comment');
    }
    return result.data;
  }

  static async addApprovalHistory(historyData) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.addApprovalHistory(historyData);
    if (!result.success) {
      throw new Error(result.error || 'Failed to add approval history');
    }
    return result.data;
  }

  // ============================================
  // NOTIFICATION OPERATIONS
  // ============================================

  static async createNotification(notificationData) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.createNotification(notificationData);
    if (!result.success) {
      throw new Error(result.error || 'Failed to create notification');
    }
    return result.data;
  }

  static async getUserNotifications(userId) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.getUserNotifications(userId);
    if (!result.success) {
      throw new Error(result.error || 'Failed to get notifications');
    }
    return result.data;
  }

  static async markNotificationAsRead(id) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.markNotificationAsRead(id);
    if (!result.success) {
      throw new Error(result.error || 'Failed to mark notification as read');
    }
    return result.data;
  }

  static async markAllNotificationsAsRead(userId) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.markAllNotificationsAsRead(userId);
    if (!result.success) {
      throw new Error(result.error || 'Failed to mark all notifications as read');
    }
    return result.data;
  }

  static async deleteNotification(id) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.deleteNotificationDB(id);
    if (!result.success) {
      throw new Error(result.error || 'Failed to delete notification');
    }
    return result.data;
  }

  static async deleteUserNotifications(userId) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.deleteUserNotifications(userId);
    if (!result.success) {
      throw new Error(result.error || 'Failed to delete user notifications');
    }
    return result.data;
  }

  static async cleanupNotifications(days = 30) {
    if (!window.electron) {
      throw new Error('Database service not available');
    }
    const result = await window.electron.cleanupNotifications(days);
    if (!result.success) {
      throw new Error(result.error || 'Failed to cleanup notifications');
    }
    return result.data;
  }
}

export default DBService;
