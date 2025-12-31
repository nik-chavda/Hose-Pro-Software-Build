// Entry point for Node-only services in Electron main process
const DatabaseService = require('./database.service.cjs');
const AppDatabaseService = require('./app-database.service.cjs');
const PricingService = require('./pricing.service.cjs');
const InventoryService = require('./inventory.service.cjs');
const EmailService = require('./email.service.cjs');
const ProjectService = require('./project.service.cjs');

// Create singleton instances
const databaseService = new DatabaseService();
const appDatabaseService = new AppDatabaseService();
const pricingService = new PricingService();
const inventoryService = new InventoryService();
const emailService = new EmailService(); // Instantiate
const projectService = new ProjectService();

module.exports = {
  databaseService,
  appDatabaseService,
  emailService,
  pricingService,
  inventoryService,
  projectService
};