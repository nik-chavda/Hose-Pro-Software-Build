/**
 * Notification Service
 * Handles notification storage, retrieval, and cleanup
 */

const NOTIFICATION_RETENTION_DAYS = 30;
const STORAGE_KEY = 'notifications';

class NotificationService {
  /**
   * Add a new notification
   * @param {Object} notification - Notification object
   * @param {number} notification.userId - User ID to notify
   * @param {string} notification.type - Notification type (APPROVAL, REJECTION, etc.)
   * @param {string} notification.message - Notification message
   */
  static addNotification(notification) {
    const notifications = this.getAllNotifications();
    
    const newNotification = {
      id: Date.now(),
      timestamp: new Date().toISOString(),
      read: false,
      ...notification
    };
    
    notifications.push(newNotification);
    
    // Auto-cleanup while adding
    const cleaned = this.cleanupOldNotifications(notifications);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(cleaned));
    
    // Dispatch event for real-time updates
    window.dispatchEvent(new CustomEvent('notificationAdded', { detail: newNotification }));
    
    return newNotification;
  }

  /**
   * Get all notifications from storage
   * @returns {Array} Array of all notifications
   */
  static getAllNotifications() {
    try {
      const notifications = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
      return Array.isArray(notifications) ? notifications : [];
    } catch (error) {
      console.error('Error loading notifications:', error);
      return [];
    }
  }

  /**
   * Get notifications for a specific user
   * @param {number} userId - User ID
   * @returns {Array} Array of user notifications
   */
  static getUserNotifications(userId) {
    const allNotifications = this.getAllNotifications();
    return allNotifications
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  }

  /**
   * Mark notification as read
   * @param {number} notificationId - Notification ID
   */
  static markAsRead(notificationId) {
    const notifications = this.getAllNotifications();
    const updated = notifications.map(n => 
      n.id === notificationId ? { ...n, read: true } : n
    );
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('localStorageChange', { detail: { key: STORAGE_KEY } }));
  }

  /**
   * Mark all notifications as read for a user
   * @param {number} userId - User ID
   */
  static markAllAsRead(userId) {
    const notifications = this.getAllNotifications();
    const updated = notifications.map(n => 
      n.userId === userId ? { ...n, read: true } : n
    );
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('localStorageChange', { detail: { key: STORAGE_KEY } }));
  }

  /**
   * Delete notifications for a specific user
   * @param {number} userId - User ID
   */
  static clearUserNotifications(userId) {
    const notifications = this.getAllNotifications();
    const updated = notifications.filter(n => n.userId !== userId);
    
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    window.dispatchEvent(new CustomEvent('localStorageChange', { detail: { key: STORAGE_KEY } }));
  }

  /**
   * Clean up notifications older than retention period
   * @param {Array} notifications - Optional notification array (uses stored if not provided)
   * @returns {Array} Cleaned notification array
   */
  static cleanupOldNotifications(notifications = null) {
    const allNotifications = notifications || this.getAllNotifications();
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - NOTIFICATION_RETENTION_DAYS);
    
    const filtered = allNotifications.filter(n => {
      const notificationDate = new Date(n.timestamp);
      return notificationDate >= cutoffDate;
    });
    
    const removedCount = allNotifications.length - filtered.length;
    
    if (removedCount > 0 && !notifications) {
      // Only save if we're operating on stored notifications (not passed array)
      localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
      console.log(`Cleaned up ${removedCount} notifications older than ${NOTIFICATION_RETENTION_DAYS} days`);
      window.dispatchEvent(new CustomEvent('localStorageChange', { detail: { key: STORAGE_KEY } }));
    }
    
    return filtered;
  }

  /**
   * Get unread count for a user
   * @param {number} userId - User ID
   * @returns {number} Unread notification count
   */
  static getUnreadCount(userId) {
    const userNotifications = this.getUserNotifications(userId);
    return userNotifications.filter(n => !n.read).length;
  }

  /**
   * Initialize periodic cleanup (call once on app start)
   * Cleans up notifications daily
   */
  static initPeriodicCleanup() {
    // Run cleanup on init
    this.cleanupOldNotifications();
    
    // Run cleanup daily (every 24 hours)
    const CLEANUP_INTERVAL = 24 * 60 * 60 * 1000; // 24 hours in milliseconds
    
    setInterval(() => {
      this.cleanupOldNotifications();
    }, CLEANUP_INTERVAL);
    
    console.log('Notification periodic cleanup initialized (runs daily)');
  }

  /**
   * Get notification statistics
   * @returns {Object} Statistics object
   */
  static getStatistics() {
    const notifications = this.getAllNotifications();
    const now = new Date();
    
    return {
      total: notifications.length,
      unread: notifications.filter(n => !n.read).length,
      today: notifications.filter(n => {
        const notifDate = new Date(n.timestamp);
        return notifDate.toDateString() === now.toDateString();
      }).length,
      thisWeek: notifications.filter(n => {
        const notifDate = new Date(n.timestamp);
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        return notifDate >= weekAgo;
      }).length,
      byType: notifications.reduce((acc, n) => {
        acc[n.type] = (acc[n.type] || 0) + 1;
        return acc;
      }, {})
    };
  }
}

export default NotificationService;
