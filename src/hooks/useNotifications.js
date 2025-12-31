import { useState, useEffect, useCallback } from 'react';
import { DBService } from '../services';

/**
 * Custom hook for managing user notifications
 * @param {Object} currentUser - Current logged-in user
 * @returns {Object} - Notifications state and methods
 */
export const useNotifications = (currentUser) => {
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Load notifications for current user from database
  const loadNotifications = useCallback(async () => {
    if (!currentUser?.id) {
      setNotifications([]);
      setUnreadCount(0);
      return;
    }

    try {
      // Load from database
      const userNotifications = await DBService.getUserNotifications(currentUser.id);
      
      // Sort by newest first
      const sorted = userNotifications.sort((a, b) => 
        new Date(b.createdAt) - new Date(a.createdAt)
      );

      setNotifications(sorted);
      setUnreadCount(sorted.filter(n => !n.read).length);
    } catch (error) {
      console.error('Failed to load notifications:', error);
      setNotifications([]);
      setUnreadCount(0);
    }
  }, [currentUser?.id]);

  useEffect(() => {
    loadNotifications();

    // Listen for notification events
    const handleNotificationUpdate = () => loadNotifications();
    window.addEventListener('notificationAdded', handleNotificationUpdate);

    return () => {
      window.removeEventListener('notificationAdded', handleNotificationUpdate);
    };
  }, [loadNotifications]);

  // Mark notification as read
  const markAsRead = useCallback(async (notificationId) => {
    try {
      await DBService.markNotificationAsRead(notificationId);
      loadNotifications();
    } catch (error) {
      console.error('Failed to mark notification as read:', error);
    }
  }, [loadNotifications]);

  // Mark all as read
  const markAllAsRead = useCallback(async () => {
    if (!currentUser?.id) return;

    try {
      await DBService.markAllNotificationsAsRead(currentUser.id);
      loadNotifications();
    } catch (error) {
      console.error('Failed to mark all notifications as read:', error);
    }
  }, [currentUser?.id, loadNotifications]);

  // Clear all notifications
  const clearAll = useCallback(async () => {
    if (!currentUser?.id) return;

    try {
      await DBService.deleteUserNotifications(currentUser.id);
      loadNotifications();
    } catch (error) {
      console.error('Failed to clear notifications:', error);
    }
  }, [currentUser?.id, loadNotifications]);

  // Cleanup old notifications (can be called manually)
  const cleanupOldNotifications = useCallback(async () => {
    try {
      await DBService.cleanupOldNotifications(30); // 30 days
      loadNotifications();
    } catch (error) {
      console.error('Failed to cleanup old notifications:', error);
    }
  }, [loadNotifications]);

  return {
    notifications,
    unreadCount,
    markAsRead,
    markAllAsRead,
    clearAll,
    cleanupOldNotifications,
    reload: loadNotifications
  };
};
