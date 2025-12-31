class UserService {
  // Format user data for display - browser-compatible
  formatUserData(user) {
    if (!user) return null;
    
    return {
      ...user,
      createdAtFormatted: user.createdAt ? new Date(user.createdAt).toLocaleDateString() : null,
      lastLoginFormatted: user.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : null
    };
  }

  // Format audit log data for display - browser-compatible
  formatAuditLogData(log) {
    if (!log) return null;
    
    return {
      ...log,
      timestampFormatted: log.timestamp ? new Date(log.timestamp).toLocaleString() : null
    };
  }

  // Filter audit logs by criteria - browser-compatible
  filterAuditLogs(logs, criteria) {
    if (!logs || !Array.isArray(logs)) return [];
    
    let filteredLogs = [...logs];
    
    // Filter by user
    if (criteria.userId) {
      filteredLogs = filteredLogs.filter(log => log.userId === criteria.userId);
    }
    
    // Filter by action
    if (criteria.action) {
      filteredLogs = filteredLogs.filter(log => log.action === criteria.action);
    }
    
    // Filter by date range
    if (criteria.startDate || criteria.endDate) {
      filteredLogs = filteredLogs.filter(log => {
        const logDate = new Date(log.timestamp);
        
        if (criteria.startDate && logDate < new Date(criteria.startDate)) {
          return false;
        }
        
        if (criteria.endDate && logDate > new Date(criteria.endDate)) {
          return false;
        }
        
        return true;
      });
    }
    
    return filteredLogs;
  }

  // Validate user data - browser-compatible
  validateUserData(userData) {
    const errors = [];
    
    if (!userData.name || userData.name.trim() === '') {
      errors.push('User name is required');
    }
    
    if (!userData.role) {
      errors.push('User role is required');
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  // Validate audit log data - browser-compatible
  validateAuditLogData(logData) {
    const errors = [];
    
    if (!logData.action || logData.action.trim() === '') {
      errors.push('Action is required');
    }
    
    if (!logData.description || logData.description.trim() === '') {
      errors.push('Description is required');
    }
    
    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }
}

export default UserService;