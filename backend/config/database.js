/**
 * Initializes the static data source for the application.
 * @returns {{mode: string}}
 */
function initializeDataStore() {
  console.log('Running in static data mode.');
  return { mode: 'static' };
}

/**
 * Returns the active data source mode.
 * @returns {{mode: string}}
 */
function getDataStoreStatus() {
  return { mode: 'static' };
}

module.exports = {
  initializeDataStore,
  getDataStoreStatus,
};
