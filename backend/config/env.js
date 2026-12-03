const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '..', '..', '.env'), quiet: true });

const rawPort = process.env.PORT;
const parsedPort = rawPort ? Number.parseInt(rawPort, 10) : 5000;
const port = Number.isInteger(parsedPort) && parsedPort > 0 ? parsedPort : 5000;
const nodeEnv = (process.env.NODE_ENV || 'development').trim();

module.exports = {
  port,
  nodeEnv,
};
