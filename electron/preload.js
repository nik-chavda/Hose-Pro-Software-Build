// All of the Node.js APIs are available in the preload process.
// It has the same sandbox as a Chrome extension.
const { contextBridge, ipcRenderer } = require('electron');

// Expose database functionality to the renderer process
contextBridge.exposeInMainWorld('electron', {
  // Hose Template functions
  createHoseTemplate: (templateData) => ipcRenderer.invoke('create-hose-template', templateData),
  getHoseTemplateById: (id) => ipcRenderer.invoke('get-hose-template-by-id', id),
  getAllHoseTemplates: () => ipcRenderer.invoke('get-all-hose-templates'),
  updateHoseTemplate: (id, templateData) => ipcRenderer.invoke('update-hose-template', id, templateData),
  deleteHoseTemplate: (id) => ipcRenderer.invoke('delete-hose-template', id),

  // Drawing functions
  createHoseDrawing: (drawingData) => ipcRenderer.invoke('create-hose-drawing', drawingData),
  getHoseDrawingById: (id) => ipcRenderer.invoke('get-hose-drawing-by-id', id),
  getAllHoseDrawings: (args) => ipcRenderer.invoke('get-all-hose-drawings', args),
  updateHoseDrawing: (id, drawingData) => ipcRenderer.invoke('update-hose-drawing', id, drawingData),
  deleteHoseDrawing: (id) => ipcRenderer.invoke('delete-hose-drawing', id),

  // Sleeve Types
  getAllSleeveTypes: () => ipcRenderer.invoke('get-all-sleeve-types'),

  // Project Operations
  createProject: (projectData) => ipcRenderer.invoke('project:create', projectData),
  getProjectById: (id) => ipcRenderer.invoke('project:getById', id),
  getAllProjectsByUser: (userId, includeArchived) => ipcRenderer.invoke('project:getAllByUser', userId, includeArchived),
  updateProject: (id, projectData) => ipcRenderer.invoke('project:update', id, projectData),
  archiveProject: (id, isArchived) => ipcRenderer.invoke('project:archive', id, isArchived),
  deleteProject: (id) => ipcRenderer.invoke('project:delete', id),
  getProjectStats: (id) => ipcRenderer.invoke('project:getStats', id),
  assignDrawingsToProject: (drawingIds, projectId) => ipcRenderer.invoke('project:assignDrawings', drawingIds, projectId),
  ensureUnassignedProject: (userId) => ipcRenderer.invoke('project:ensureUnassigned', userId),

  // Search functions
  searchHoseDrawings: (criteria) => ipcRenderer.invoke('search-hose-drawings', criteria),

  // Excel functions
  importExcelData: (filePath) => ipcRenderer.invoke('import-excel-data', filePath),
  exportToExcel: (data, filePath) => ipcRenderer.invoke('export-to-excel', data, filePath),

  // Inventory functions
  createInventoryLocation: (locationData) => ipcRenderer.invoke('create-inventory-location', locationData),
  getAllInventoryLocations: () => ipcRenderer.invoke('get-all-inventory-locations'),
  updateInventoryLocation: (id, locationData) => ipcRenderer.invoke('update-inventory-location', id, locationData),
  deleteInventoryLocation: (id) => ipcRenderer.invoke('delete-inventory-location', id),

  createPhysicalHose: (hoseData) => ipcRenderer.invoke('create-physical-hose', hoseData),
  getAllPhysicalHoses: () => ipcRenderer.invoke('get-all-physical-hoses'),
  updatePhysicalHose: (id, hoseData) => ipcRenderer.invoke('update-physical-hose', id, hoseData),
  deletePhysicalHose: (id) => ipcRenderer.invoke('delete-physical-hose', id),
  updateHoseStatus: (id, status) => ipcRenderer.invoke('update-hose-status', id, status),

  // Pricing functions
  calculatePrice: (hoseData) => ipcRenderer.invoke('calculate-price', hoseData),
  getAllPriceRules: () => ipcRenderer.invoke('get-all-price-rules'),
  createPriceRule: (ruleData) => ipcRenderer.invoke('create-price-rule', ruleData),
  updatePriceRule: (id, ruleData) => ipcRenderer.invoke('update-price-rule', id, ruleData),
  deletePriceRule: (id) => ipcRenderer.invoke('delete-price-rule', id),

  // Validation functions
  validateHoseDrawing: (drawingData) => ipcRenderer.invoke('validate-hose-drawing', drawingData),

  // Export functions
  exportDrawingToPdf: (drawingId, outputPath) => ipcRenderer.invoke('export-drawing-to-pdf', drawingId, outputPath),
  exportDrawingToImage: (drawingId, outputPath) => ipcRenderer.invoke('export-drawing-to-image', drawingId, outputPath),

  // User functions
  loginUser: (credentials) => ipcRenderer.invoke('login-user', credentials),
  getAllUsers: () => ipcRenderer.invoke('get-all-users'),
  createUser: (userData) => ipcRenderer.invoke('create-user', userData),
  updateUser: (id, userData) => ipcRenderer.invoke('update-user', id, userData),
  deleteUser: (id) => ipcRenderer.invoke('delete-user', id),

  // Email notification functions
  sendNotificationEmail: (payload) => ipcRenderer.invoke('send-notification-email', payload),
  sendApprovalEmail: (designer, hoseData) => ipcRenderer.invoke('send-approval-email', designer, hoseData),
  sendRejectionEmail: (designer, hoseData) => ipcRenderer.invoke('send-rejection-email', designer, hoseData),

  // User functions (database)
  createUser: (userData) => ipcRenderer.invoke('user:create', userData),
  getUserById: (id) => ipcRenderer.invoke('user:getById', id),
  getUserByUsername: (username) => ipcRenderer.invoke('user:getByUsername', username),
  getAllUsersDB: () => ipcRenderer.invoke('user:getAll'),
  updateUser: (id, userData) => ipcRenderer.invoke('user:update', id, userData),
  deleteUserDB: (id) => ipcRenderer.invoke('user:delete', id),
  updateLastLogin: (id) => ipcRenderer.invoke('user:updateLastLogin', id),

  // Drawing functions (database)
  createDrawing: (drawingData) => ipcRenderer.invoke('drawing:create', drawingData),
  getDrawingById: (id) => ipcRenderer.invoke('drawing:getById', id),
  getAllDrawings: () => ipcRenderer.invoke('drawing:getAll'),
  getDrawingsByUser: (userId) => ipcRenderer.invoke('drawing:getByUser', userId),
  getDrawingsByStatus: (status) => ipcRenderer.invoke('drawing:getByStatus', status),
  updateDrawing: (id, drawingData) => ipcRenderer.invoke('drawing:update', id, drawingData),
  deleteDrawingDB: (id) => ipcRenderer.invoke('drawing:delete', id),
  addDrawingComment: (commentData) => ipcRenderer.invoke('drawing:addComment', commentData),
  addApprovalHistory: (historyData) => ipcRenderer.invoke('drawing:addApprovalHistory', historyData),

  // Notification functions (database)
  createNotification: (notificationData) => ipcRenderer.invoke('notification:create', notificationData),
  getUserNotifications: (userId) => ipcRenderer.invoke('notification:getUserNotifications', userId),
  markNotificationAsRead: (id) => ipcRenderer.invoke('notification:markAsRead', id),
  markAllNotificationsAsRead: (userId) => ipcRenderer.invoke('notification:markAllAsRead', userId),
  deleteNotificationDB: (id) => ipcRenderer.invoke('notification:delete', id),
  deleteUserNotifications: (userId) => ipcRenderer.invoke('notification:deleteUserNotifications', userId),
  cleanupNotifications: (days) => ipcRenderer.invoke('notification:cleanup', days)
});

// Expose update functionality to renderer
contextBridge.exposeInMainWorld('updates', {
  onUpdateAvailable: (callback) => ipcRenderer.on('update-available', (_event, info) => callback(info)),
  onUpdateDownloaded: (callback) => ipcRenderer.on('update-downloaded', (_event, info) => callback(info)),
  onUpdateError: (callback) => ipcRenderer.on('update-error', (_event, error) => callback(error)),
  installUpdate: () => ipcRenderer.send('update-install')
});