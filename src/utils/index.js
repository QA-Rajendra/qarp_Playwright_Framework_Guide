const { LogLevel, Logger, logger } = require('./Logger');
const { WaitUtils } = require('./WaitUtils');
const { generateAdmissionData, generateUniqueUser } = require('./dataGenerator');
const { escapeRegExp, getDateButtonLocator, selectCalendarDate } = require('./dateSelect');
const { VerificationUtils } = require('./VerificationUtils');
const { CleanupManager, cleanupManager } = require('./CleanupManager');
const { TAGS, tagUtils, buildTagTitle } = require('./tagUtils');
const { attachNetworkInterceptor } = require('./networkInterceptor');
const testUtils = require('./testUtils');
const authNavigation = require('./authNavigation');

module.exports = {
  LogLevel,
  Logger,
  logger,
  WaitUtils,
  generateAdmissionData,
  generateUniqueUser,
  escapeRegExp,
  getDateButtonLocator,
  selectCalendarDate,
  VerificationUtils,
  CleanupManager,
  cleanupManager,
  TAGS,
  tagUtils,
  buildTagTitle,
  attachNetworkInterceptor,
  ...testUtils,
  ...authNavigation,
};
