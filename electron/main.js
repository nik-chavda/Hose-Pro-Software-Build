require('dotenv').config();
const { app, BrowserWindow, ipcMain } = require('electron');
const isDev = require('electron-is-dev');
const path = require('path');
const { autoUpdater } = require('electron-updater');
// Import our Node-only services
const { databaseService, appDatabaseService, emailService, pricingService, inventoryService, projectService } = require('./services/index.cjs');
const { registerAppDatabaseHandlers } = require('./ipc-handlers.cjs');

// Use environment variable to control production mode
const isProduction = process.env.NODE_ENV === 'production' || !isDev;

let mainWindow;

// Create default templates
async function createDefaultTemplates() {
  try {
    // Check if templates already exist
    const existingTemplates = await databaseService.getAllHoseTemplates();

    if (existingTemplates.length === 0) {
      // Create default templates
      const defaultTemplates = [
        {
          name: 'Straight–Straight',
          boreSizeMin: -4,
          boreSizeMax: -64,
          hoseType: 'R1AT',
          minWorkingPressure: 150,
          minBendRadius: 100
        },
        {
          name: '90°–Straight',
          boreSizeMin: -4,
          boreSizeMax: -32,
          hoseType: 'R1AT',
          minWorkingPressure: 150,
          minBendRadius: 150
        },
        {
          name: '45°–Straight',
          boreSizeMin: -4,
          boreSizeMax: -32,
          hoseType: 'R1AT',
          minWorkingPressure: 150,
          minBendRadius: 125
        },
        {
          name: '90°–90°',
          boreSizeMin: -4,
          boreSizeMax: -24,
          hoseType: 'R1AT',
          minWorkingPressure: 150,
          minBendRadius: 200
        },
        {
          name: 'T-Junction',
          boreSizeMin: -4,
          boreSizeMax: -24,
          hoseType: 'R1AT',
          minWorkingPressure: 150,
          minBendRadius: 150
        }
      ];

      for (const template of defaultTemplates) {
        await databaseService.createHoseTemplate(template);
      }

      console.log('Created default templates');
    } else {
      console.log('Default templates already exist');
    }
  } catch (error) {
    console.error('Error creating default templates:', error);
    throw error;
  }
}

// IPC handlers for database operations
ipcMain.handle('create-hose-template', async (event, templateData) => {
  try {
    const template = await databaseService.createHoseTemplate(templateData);
    return template;
  } catch (error) {
    console.error('Error creating hose template:', error);
    throw error;
  }
});

ipcMain.handle('get-hose-template-by-id', async (event, id) => {
  try {
    const template = await databaseService.getHoseTemplateById(id);
    return template;
  } catch (error) {
    console.error('Error fetching hose template:', error);
    throw error;
  }
});

ipcMain.handle('get-all-hose-templates', async () => {
  try {
    const templates = await databaseService.getAllHoseTemplates();
    return templates;
  } catch (error) {
    console.error('Error fetching hose templates:', error);
    throw error;
  }
});

ipcMain.handle('update-hose-template', async (event, id, templateData) => {
  try {
    const template = await databaseService.updateHoseTemplate(id, templateData);
    return template;
  } catch (error) {
    console.error('Error updating hose template:', error);
    throw error;
  }
});

ipcMain.handle('delete-hose-template', async (event, id) => {
  try {
    const template = await databaseService.deleteHoseTemplate(id);
    return template;
  } catch (error) {
    console.error('Error deleting hose template:', error);
    throw error;
  }
});

// IPC handlers for drawing operations
ipcMain.handle('create-hose-drawing', async (event, drawingData) => {
  try {
    const drawing = await databaseService.createHoseDrawing(drawingData);
    return drawing;
  } catch (error) {
    console.error('Error creating hose drawing:', error);
    throw error;
  }
});

ipcMain.handle('get-hose-drawing-by-id', async (event, id) => {
  try {
    const drawing = await databaseService.getHoseDrawingById(id);
    return drawing;
  } catch (error) {
    console.error('Error fetching hose drawing:', error);
    throw error;
  }
});

ipcMain.handle('get-all-hose-drawings', async (event, args) => {
  try {
    const drawings = await databaseService.getAllHoseDrawings(args);
    return drawings;
  } catch (error) {
    console.error('Error fetching hose drawings:', error);
    throw error;
  }
});

ipcMain.handle('update-hose-drawing', async (event, id, drawingData) => {
  try {
    const drawing = await databaseService.updateHoseDrawing(id, drawingData);
    return drawing;
  } catch (error) {
    console.error('Error updating hose drawing:', error);
    throw error;
  }
});

ipcMain.handle('get-all-sleeve-types', async () => {
  try {
    const sleeveTypes = await databaseService.getAllSleeveTypes();
    return sleeveTypes;
  } catch (error) {
    console.error('Error fetching sleeve types:', error);
    throw error;
  }
});

// ============================================
// PROJECT OPERATIONS
// ============================================

ipcMain.handle('project:create', async (event, projectData) => {
  try {
    const project = await projectService.createProject(projectData);
    return project;
  } catch (error) {
    console.error('Error creating project:', error);
    throw error;
  }
});

ipcMain.handle('project:getById', async (event, id) => {
  try {
    const project = await projectService.getProjectById(id);
    return project;
  } catch (error) {
    console.error('Error fetching project:', error);
    throw error;
  }
});

ipcMain.handle('project:getAllByUser', async (event, userId, includeArchived = false) => {
  try {
    const projects = await projectService.getAllProjectsByUser(userId, includeArchived);
    return projects;
  } catch (error) {
    console.error('Error fetching projects:', error);
    throw error;
  }
});

ipcMain.handle('project:update', async (event, id, projectData) => {
  try {
    const project = await projectService.updateProject(id, projectData);
    return project;
  } catch (error) {
    console.error('Error updating project:', error);
    throw error;
  }
});

ipcMain.handle('project:archive', async (event, id, isArchived) => {
  try {
    const project = await projectService.archiveProject(id, isArchived);
    return project;
  } catch (error) {
    console.error('Error archiving project:', error);
    throw error;
  }
});

ipcMain.handle('project:delete', async (event, id) => {
  try {
    const result = await projectService.deleteProject(id);
    return result;
  } catch (error) {
    console.error('Error deleting project:', error);
    throw error;
  }
});

ipcMain.handle('project:getStats', async (event, id) => {
  try {
    const stats = await projectService.getProjectStats(id);
    return stats;
  } catch (error) {
    console.error('Error fetching project stats:', error);
    throw error;
  }
});

ipcMain.handle('project:assignDrawings', async (event, drawingIds, projectId) => {
  try {
    const result = await projectService.assignDrawingsToProject(drawingIds, projectId);
    return result;
  } catch (error) {
    console.error('Error assigning drawings to project:', error);
    throw error;
  }
});

ipcMain.handle('project:ensureUnassigned', async (event, userId) => {
  try {
    const project = await projectService.ensureUnassignedProject(userId);
    return project;
  } catch (error) {
    console.error('Error ensuring Unassigned project:', error);
    throw error;
  }
});

ipcMain.handle('delete-hose-drawing', async (event, id) => {
  try {
    const drawing = await databaseService.deleteHoseDrawing(id);
    return drawing;
  } catch (error) {
    console.error('Error deleting hose drawing:', error);
    throw error;
  }
});

// IPC handlers for search operations
ipcMain.handle('search-hose-drawings', async (event, criteria) => {
  try {
    const drawings = await databaseService.searchHoseDrawings(criteria);
    return drawings;
  } catch (error) {
    console.error('Error searching hose drawings:', error);
    throw error;
  }
});

// ... rest of the IPC handlers for other operations ...

ipcMain.handle('import-excel-data', async (event, filePath) => {
  try {
    // For now, we'll just return a dummy result since we don't have the model yet
    console.log('Importing Excel data from:', filePath);
    return { success: true, message: 'Excel data imported successfully' };
  } catch (error) {
    console.error('Error importing Excel data:', error);
    throw error;
  }
});

ipcMain.handle('export-to-excel', async (event, data, filePath) => {
  try {
    // For now, we'll just return a dummy result since we don't have the model yet
    console.log('Exporting data to Excel:', data, filePath);
    return { success: true, message: 'Data exported to Excel successfully' };
  } catch (error) {
    console.error('Error exporting to Excel:', error);
    throw error;
  }
});

// IPC handlers for inventory operations
ipcMain.handle('create-inventory-location', async (event, locationData) => {
  try {
    // For now, we'll just return the data as-is since we don't have the model yet
    console.log('Creating inventory location:', locationData);
    return locationData;
  } catch (error) {
    console.error('Error creating inventory location:', error);
    throw error;
  }
});

ipcMain.handle('get-all-inventory-locations', async () => {
  try {
    // For now, we'll just return an empty array since we don't have the model yet
    console.log('Getting all inventory locations');
    return [];
  } catch (error) {
    console.error('Error fetching inventory locations:', error);
    throw error;
  }
});

ipcMain.handle('update-inventory-location', async (event, id, locationData) => {
  try {
    // For now, we'll just return the data as-is since we don't have the model yet
    console.log('Updating inventory location:', id, locationData);
    return locationData;
  } catch (error) {
    console.error('Error updating inventory location:', error);
    throw error;
  }
});

ipcMain.handle('delete-inventory-location', async (event, id) => {
  try {
    // For now, we'll just return null since we don't have the model yet
    console.log('Deleting inventory location:', id);
    return null;
  } catch (error) {
    console.error('Error deleting inventory location:', error);
    throw error;
  }
});

ipcMain.handle('create-physical-hose', async (event, hoseData) => {
  try {
    return await inventoryService.addToInventory(hoseData);
  } catch (error) {
    console.error('Error creating physical hose:', error);
    throw error;
  }
});

ipcMain.handle('get-all-physical-hoses', async () => {
  try {
    return await inventoryService.getAllInventory();
  } catch (error) {
    console.error('Error fetching physical hoses:', error);
    throw error;
  }
});

ipcMain.handle('update-physical-hose', async (event, id, hoseData) => {
  try {
    // For now, we'll just return the data as-is since we don't have the model yet
    console.log('Updating physical hose:', id, hoseData);
    return hoseData;
  } catch (error) {
    console.error('Error updating physical hose:', error);
    throw error;
  }
});

ipcMain.handle('delete-physical-hose', async (event, id) => {
  try {
    // For now, we'll just return null since we don't have the model yet
    console.log('Deleting physical hose:', id);
    return null;
  } catch (error) {
    console.error('Error deleting physical hose:', error);
    throw error;
  }
});

ipcMain.handle('update-hose-status', async (event, id, status) => {
  try {
    // For now, we'll just return the data as-is since we don't have the model yet
    console.log('Updating hose status:', id, status);
    return { id, status };
  } catch (error) {
    console.error('Error updating hose status:', error);
    throw error;
  }
});

// IPC handlers for pricing operations
ipcMain.handle('calculate-price', async (event, hoseData) => {
  try {
    const priceData = await pricingService.calculatePrice(hoseData);
    return priceData;
  } catch (error) {
    console.error('Error calculating price:', error);
    // Don't throw error to frontend to avoid crashing calculation UI, just return defaults or error state
    return { totalPrice: 0, currency: 'USD', error: error.message };
  }
});

ipcMain.handle('get-all-price-rules', async () => {
  try {
    // For now, we'll just return an empty array since we don't have the model yet
    console.log('Getting all price rules');
    return [];
  } catch (error) {
    console.error('Error fetching price rules:', error);
    throw error;
  }
});

ipcMain.handle('create-price-rule', async (event, ruleData) => {
  try {
    // For now, we'll just return the data as-is since we don't have the model yet
    console.log('Creating price rule:', ruleData);
    return ruleData;
  } catch (error) {
    console.error('Error creating price rule:', error);
    throw error;
  }
});

ipcMain.handle('update-price-rule', async (event, id, ruleData) => {
  try {
    // For now, we'll just return the data as-is since we don't have the model yet
    console.log('Updating price rule:', id, ruleData);
    return ruleData;
  } catch (error) {
    console.error('Error updating price rule:', error);
    throw error;
  }
});

ipcMain.handle('delete-price-rule', async (event, id) => {
  try {
    // For now, we'll just return null since we don't have the model yet
    console.log('Deleting price rule:', id);
    return null;
  } catch (error) {
    console.error('Error deleting price rule:', error);
    throw error;
  }
});

// IPC handlers for validation operations
ipcMain.handle('validate-hose-drawing', async (event, drawingData) => {
  try {
    // For now, we'll just return a dummy validation result since we don't have the model yet
    console.log('Validating hose drawing:', drawingData);
    return { isValid: true, errors: [] };
  } catch (error) {
    console.error('Error validating hose drawing:', error);
    throw error;
  }
});

// IPC handlers for export operations
ipcMain.handle('export-drawing-to-pdf', async (event, drawingId) => {
  try {
    // For now, we'll just return a dummy result since we don't have the model yet
    console.log('Exporting drawing to PDF:', drawingId);
    return { success: true, message: 'PDF exported successfully' };
  } catch (error) {
    console.error('Error exporting drawing to PDF:', error);
    throw error;
  }
});

ipcMain.handle('export-drawing-to-image', async (event, drawingId) => {
  try {
    // For now, we'll just return a dummy result since we don't have the model yet
    console.log('Exporting drawing to image:', drawingId);
    return { success: true, message: 'Image exported successfully' };
  } catch (error) {
    console.error('Error exporting drawing to image:', error);
    throw error;
  }
});

// IPC handlers for user operations
ipcMain.handle('login-user', async (event, { username, password }) => {
  try {
    const user = await databaseService.authenticateUser(username, password);
    if (!user) {
      throw new Error('Invalid credentials');
    }
    return user;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
});

ipcMain.handle('get-all-users', async () => {
  try {
    return await databaseService.getAllUsers();
  } catch (error) {
    console.error('Error fetching users:', error);
    throw error;
  }
});

ipcMain.handle('create-user', async (event, userData) => {
  try {
    return await databaseService.createUser(userData);
  } catch (error) {
    console.error('Error creating user:', error);
    throw error;
  }
});

ipcMain.handle('update-user', async (event, id, userData) => {
  try {
    return await databaseService.updateUser(id, userData);
  } catch (error) {
    console.error('Error updating user:', error);
    throw error;
  }
});

ipcMain.handle('delete-user', async (event, id) => {
  try {
    return await databaseService.deleteUser(id);
  } catch (error) {
    console.error('Error deleting user:', error);
    throw error;
  }
});


// IPC handlers for email notifications
ipcMain.handle('send-notification-email', async (event, payload) => {
  try {
    const result = await emailService.sendNotificationEmail(payload);
    return { success: true, ...result };
  } catch (error) {
    console.error('Failed to send notification email:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('send-approval-email', async (event, designer, hoseData) => {
  try {
    const result = await emailService.sendApprovalEmail(designer, hoseData);
    return { success: true, ...result };
  } catch (error) {
    console.error('Failed to send approval email:', error);
    return { success: false, error: error.message };
  }
});

ipcMain.handle('send-rejection-email', async (event, designer, hoseData) => {
  try {
    const result = await emailService.sendRejectionEmail(designer, hoseData);
    return { success: true, ...result };
  } catch (error) {
    console.error('Failed to send rejection email:', error);
    return { success: false, error: error.message };
  }
});

// IPC handler for update installation
ipcMain.on('update-install', () => {
  autoUpdater.quitAndInstall();
});

function createWindow() {
  console.log('isDev value:', isDev);
  console.log('isProduction value:', isProduction);
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    }
  });

  const startURL = isProduction
    ? `file://${path.join(__dirname, '../build/index.html')}`
    : 'http://localhost:3000';

  console.log('Loading URL:', startURL);
  mainWindow.loadURL(startURL);

  if (isDev) {
    mainWindow.webContents.openDevTools({ mode: 'detach' });
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

// Auto-updater setup
function setupAutoUpdater() {
  if (isDev) {
    console.log('Auto-updater disabled in development mode');
    return;
  }

  // Configure auto-updater
  autoUpdater.autoDownload = true;
  autoUpdater.autoInstallOnAppQuit = true;

  // Update available event
  autoUpdater.on('update-available', (info) => {
    console.log('Update available:', info);
    if (mainWindow) {
      mainWindow.webContents.send('update-available', {
        version: info.version,
        releaseDate: info.releaseDate
      });
    }
  });

  // Update downloaded event
  autoUpdater.on('update-downloaded', (info) => {
    console.log('Update downloaded:', info);
    if (mainWindow) {
      mainWindow.webContents.send('update-downloaded', {
        version: info.version
      });
    }
  });

  // Error event
  autoUpdater.on('error', (err) => {
    console.error('Update error:', err);
    if (mainWindow) {
      mainWindow.webContents.send('update-error', {
        message: err.message || 'Unknown error'
      });
    }
  });

  // No update available
  autoUpdater.on('update-not-available', (info) => {
    console.log('No update available:', info);
  });

  // Check for updates on startup (with 3 second delay)
  setTimeout(() => {
    console.log('Checking for updates...');
    autoUpdater.checkForUpdates().catch(err => {
      console.error('Failed to check for updates:', err);
    });
  }, 3000);

  // Check for updates every 4 hours
  setInterval(() => {
    console.log('Periodic update check...');
    autoUpdater.checkForUpdates().catch(err => {
      console.error('Failed to check for updates:', err);
    });
  }, 4 * 60 * 60 * 1000);
}

app.whenReady().then(async () => {
  try {
    // Register app database IPC handlers FIRST
    registerAppDatabaseHandlers(appDatabaseService);
    console.log('App database IPC handlers registered');

    // Initialize database and create default templates
    try {
      await createDefaultTemplates();
      console.log('Database initialized successfully');
    } catch (templateError) {
      console.error('Failed to create default templates:', templateError);
    }
  } catch (error) {
    console.error('Failed to initialize main process:', error);
  }

  createWindow();
  setupAutoUpdater();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Clean up database connection on app quit
app.on('before-quit', async () => {
  await databaseService.disconnect();
});