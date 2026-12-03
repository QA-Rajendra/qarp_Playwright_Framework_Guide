const configApi = require('./config/env');
const pages = require('./pages');
const utils = require('./utils');
const fixtures = require('./fixtures/baseFixture');
const CustomHTMLReporter = require('./reporter/CustomHTMLReporter');
const globalTeardown = require('./teardown/globalTeardown');

module.exports = {
  ...configApi,
  ...pages,
  ...utils,
  createBaseFixtures: fixtures.createBaseFixtures,
  get test() { return fixtures.test; },
  get expect() { return fixtures.expect; },
  CustomHTMLReporter,
  globalTeardown,
};
