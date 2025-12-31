// IPC Handlers for app database operations
const { ipcMain } = require('electron');

function registerAppDatabaseHandlers(appDatabaseService) {
  // ============================================
  // USER OPERATIONS
  // ============================================

  ipcMain.handle('user:create', async (event, userData) => {
    try {
      const user = await appDatabaseService.createUser(userData);
      return { success: true, data: user };
    } catch (error) {
      console.error('Failed to create user:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('user:getById', async (event, id) => {
    try {
      const user = await appDatabaseService.getUserById(id);
      return { success: true, data: user };
    } catch (error) {
      console.error('Failed to get user:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('user:getByUsername', async (event, username) => {
    try {
      const user = await appDatabaseService.getUserByUsername(username);
      return { success: true, data: user };
    } catch (error) {
      console.error('Failed to get user by username:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('user:getAll', async () => {
    try {
      const users = await appDatabaseService.getAllUsers();
      return { success: true, data: users };
    } catch (error) {
      console.error('Failed to get all users:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('user:update', async (event, id, userData) => {
    try {
      const user = await appDatabaseService.updateUser(id, userData);
      return { success: true, data: user };
    } catch (error) {
      console.error('Failed to update user:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('user:delete', async (event, id) => {
    try {
      const user = await appDatabaseService.deleteUser(id);
      return { success: true, data: user };
    } catch (error) {
      console.error('Failed to delete user:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('user:updateLastLogin', async (event, id) => {
    try {
      const user = await appDatabaseService.updateLastLogin(id);
      return { success: true, data: user };
    } catch (error) {
      console.error('Failed to update last login:', error);
      return { success: false, error: error.message };
    }
  });

  // ============================================
  // HOSE DRAWING OPERATIONS
  // ============================================

  ipcMain.handle('drawing:create', async (event, drawingData) => {
    try {
      const drawing = await appDatabaseService.createHoseDrawing(drawingData);
      return { success: true, data: drawing };
    } catch (error) {
      console.error('Failed to create drawing:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('drawing:getById', async (event, id) => {
    try {
      const drawing = await appDatabaseService.getHoseDrawingById(id);
      return { success: true, data: drawing };
    } catch (error) {
      console.error('Failed to get drawing:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('drawing:getAll', async () => {
    try {
      const drawings = await appDatabaseService.getAllHoseDrawings();
      return { success: true, data: drawings };
    } catch (error) {
      console.error('Failed to get all drawings:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('drawing:getByUser', async (event, userId) => {
    try {
      const drawings = await appDatabaseService.getHoseDrawingsByUser(userId);
      return { success: true, data: drawings };
    } catch (error) {
      console.error('Failed to get user drawings:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('drawing:getByStatus', async (event, status) => {
    try {
      const drawings = await appDatabaseService.getHoseDrawingsByStatus(status);
      return { success: true, data: drawings };
    } catch (error) {
      console.error('Failed to get drawings by status:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('drawing:update', async (event, id, drawingData) => {
    try {
      const drawing = await appDatabaseService.updateHoseDrawing(id, drawingData);
      return { success: true, data: drawing };
    } catch (error) {
      console.error('Failed to update drawing:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('drawing:delete', async (event, id) => {
    try {
      const drawing = await appDatabaseService.deleteHoseDrawing(id);
      return { success: true, data: drawing };
    } catch (error) {
      console.error('Failed to delete drawing:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('drawing:addComment', async (event, commentData) => {
    try {
      const comment = await appDatabaseService.addDrawingComment(commentData);
      return { success: true, data: comment };
    } catch (error) {
      console.error('Failed to add comment:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('drawing:addApprovalHistory', async (event, historyData) => {
    try {
      const history = await appDatabaseService.addApprovalHistory(historyData);
      return { success: true, data: history };
    } catch (error) {
      console.error('Failed to add approval history:', error);
      return { success: false, error: error.message };
    }
  });

  // ============================================
  // NOTIFICATION OPERATIONS
  // ============================================

  ipcMain.handle('notification:create', async (event, notificationData) => {
    try {
      const notification = await appDatabaseService.createNotification(notificationData);
      return { success: true, data: notification };
    } catch (error) {
      console.error('Failed to create notification:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('notification:getUserNotifications', async (event, userId) => {
    try {
      const notifications = await appDatabaseService.getUserNotifications(userId);
      return { success: true, data: notifications };
    } catch (error) {
      console.error('Failed to get user notifications:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('notification:markAsRead', async (event, id) => {
    try {
      const notification = await appDatabaseService.markNotificationAsRead(id);
      return { success: true, data: notification };
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('notification:markAllAsRead', async (event, userId) => {
    try {
      const result = await appDatabaseService.markAllNotificationsAsRead(userId);
      return { success: true, data: result };
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('notification:delete', async (event, id) => {
    try {
      const notification = await appDatabaseService.deleteNotification(id);
      return { success: true, data: notification };
    } catch (error) {
      console.error('Failed to delete notification:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('notification:deleteUserNotifications', async (event, userId) => {
    try {
      const result = await appDatabaseService.deleteUserNotifications(userId);
      return { success: true, data: result };
    } catch (error) {
      console.error('Failed to delete user notifications:', error);
      return { success: false, error: error.message };
    }
  });

  ipcMain.handle('notification:cleanup', async (event, days = 30) => {
    try {
      const result = await appDatabaseService.cleanupOldNotifications(days);
      return { success: true, data: result };
    } catch (error) {
      console.error('Failed to cleanup old notifications:', error);
      return { success: false, error: error.message };
    }
  });
}

module.exports = { registerAppDatabaseHandlers };
