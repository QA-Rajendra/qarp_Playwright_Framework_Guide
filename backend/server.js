const app = require('./app');
const env = require('./config/env');
const { initializeDataStore } = require('./config/database');

function startServer() {
  try {
    initializeDataStore();

    const server = app.listen(env.port, () => {
      console.log(`Server running at http://localhost:${env.port}`);
    });

    server.on('error', (err) => {
      if (err && err.code === 'EADDRINUSE') {
        console.error(`Port ${env.port} is already in use. Update PORT in .env or stop the conflicting process.`);
      } else {
        console.error('Server error:', err && err.message ? err.message : err);
      }
      process.exit(1);
    });
  } catch (error) {
    console.error('Failed to start server:', error && error.message ? error.message : error);
    process.exit(1);
  }
}

startServer();
